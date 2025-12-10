import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

// 常量定义
const LOOP_MODE = {
    BATCH: "batch",
    FIXED: "fixed",
} as const;

const STATE_MODE = {
    BATCH: "batch",
    FIXED: "fixed",
} as const;

const DEFAULT_BATCH_SIZE = 1;
const DEFAULT_FIXED_COUNT = 1;
const MIN_COUNT_VALUE = 1;
const LOOP_PORT_INDEX = 0;
const DONE_PORT_INDEX = 1;
const FIRST_ITEM_INDEX = 0;
const EMPTY_ITEM = { json: {} }; // 用于空输入时的占位数据

const LOOP_STATUS = {
    INITIAL: "initial",
    LOOPING: "looping",
    COMPLETED: "completed",
} as const;

type LoopStatus = (typeof LOOP_STATUS)[keyof typeof LOOP_STATUS];

type FixedLoopState = {
    status: LoopStatus;
    mode: typeof STATE_MODE.FIXED;
    currentIndex: number;
    totalCount: number;
    allData: NodeExecutionModel[];
    doneData: NodeExecutionModel[];
    isEmpty: boolean;
};

type BatchLoopState = {
    status: LoopStatus;
    mode: typeof STATE_MODE.BATCH;
    batches: NodeExecutionModel[][];
    currentIndex: number;
    totalBatches: number;
    doneData: NodeExecutionModel[];
};

type LoopState = FixedLoopState | BatchLoopState | { status: LoopStatus };

function resolveStatus(state: LoopState | undefined): LoopStatus {
    return (state?.status as LoopStatus) ?? LOOP_STATUS.INITIAL;
}

// n8n-like Loop: 循环处理数组数据，支持数据分割处理和固定次数循环
// 节点自己管理内部状态
// Config supported:
// - loopMode: 'batch' | 'fixed' (循环模式：数据分割 | 固定次数)
// - batchSize: number | string (每组数据量，支持变量表达式)
// - fixedCount: number | string (固定循环次数，支持变量表达式)

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const node = context.getNode();
    const config = (node as any).config || {};
    const loopMode = config.loopMode || LOOP_MODE.BATCH;

    // 获取输入数据
    const items = context.getInputData() || [];

    // 从节点状态中读取循环状态（由节点自己管理）
    const loopState = (context.getNodeState?.() as LoopState | undefined);
    const currentStatus = resolveStatus(loopState);
    const isFirstExecution = !loopState || currentStatus === LOOP_STATUS.INITIAL || !("mode" in loopState);

    // 如果没有状态，说明是第一次执行，初始化循环状态
    if (isFirstExecution) {
        // 解析配置值（支持变量表达式）
        const resolvedBatchSize = resolveConfigValue(config.batchSize || DEFAULT_BATCH_SIZE, items, context);
        const resolvedFixedCount = resolveConfigValue(config.fixedCount || DEFAULT_FIXED_COUNT, items, context);

        if (loopMode === LOOP_MODE.FIXED) {
            // 固定次数循环模式
            const fixedCount = Math.max(MIN_COUNT_VALUE, Math.floor(resolvedFixedCount));

            // 如果输入为空，使用占位数据以确保下游节点能被触发
            const loopData = items.length > 0 ? items : [EMPTY_ITEM];
            const isEmpty = items.length === 0;

            context.log(`Loop ${node.id}: 固定次数循环，循环 ${fixedCount} 次，每次传递 ${items.length} 条数据${isEmpty ? "（输入为空，使用占位数据）" : ""}`);

            // 初始化状态
            const state = {
                mode: STATE_MODE.FIXED,
                currentIndex: FIRST_ITEM_INDEX,
                totalCount: fixedCount,
                allData: loopData, // 保存循环使用的数据
                doneData: items, // 保存原始输入数据用于done端口
                isEmpty: isEmpty, // 标记是否为空输入
                status: LOOP_STATUS.LOOPING,
            } satisfies FixedLoopState;

            context.setNodeState?.(state);

            return [
                loopData, // loop端口输出数据（空输入时为占位数据）
                [], // done端口为空
            ];
        } else {
            // 数据分割循环模式
            const batchSize = Math.max(MIN_COUNT_VALUE, Math.floor(resolvedBatchSize));

            context.log(`Loop ${node.id}: 数据分割循环，输入 ${items.length} 条数据，每组 ${batchSize} 条`);

            // 如果数据分割模式下没有输入数据，直接返回done
            if (items.length === 0) {
                context.log(`Loop ${node.id}: 数据分割模式下无输入数据，直接返回done`);
                const completedState = {
                    mode: STATE_MODE.BATCH,
                    batches: [],
                    currentIndex: FIRST_ITEM_INDEX,
                    totalBatches: 0,
                    doneData: items,
                    status: LOOP_STATUS.COMPLETED,
                } satisfies BatchLoopState;
                context.setNodeState?.(completedState);
                return [[], []]; // loop端口为空，done端口为空
            }

            // 将数据按照batchSize分组
            const batches: NodeExecutionModel[][] = [];
            for (let i = 0; i < items.length; i += batchSize) {
                batches.push(items.slice(i, i + batchSize));
            }

            context.log(`Loop ${node.id}: 数据分成 ${batches.length} 组`);

            // 初始化状态并输出第一组数据到loop端口
            const firstBatch = batches[FIRST_ITEM_INDEX];
            const state = {
                mode: STATE_MODE.BATCH,
                batches: batches,
                currentIndex: FIRST_ITEM_INDEX,
                totalBatches: batches.length,
                doneData: items, // 保存原始输入数据用于done端口
                status: LOOP_STATUS.LOOPING,
            } satisfies BatchLoopState;

            context.setNodeState?.(state);

            return [
                firstBatch, // loop端口输出第一组数据
                [], // done端口为空
            ];
        }
    }

    // 有状态，说明是从loop链返回的，继续循环
    const state = loopState as FixedLoopState | BatchLoopState;
    const currentIndex = state.currentIndex + 1;

    if (state.mode === STATE_MODE.FIXED) {
        // 固定次数循环模式
        context.log(`Loop ${node.id}: 固定次数循环继续，当前第 ${currentIndex + 1} 次，总共 ${state.totalCount} 次`);

        // 如果还有剩余次数，继续循环
        if (currentIndex < state.totalCount) {
            context.log(`Loop ${node.id}: 还需循环 ${state.totalCount - currentIndex} 次`);

            // 更新状态
            const updatedState = {
                ...state,
                currentIndex: currentIndex,
                status: LOOP_STATUS.LOOPING,
            } satisfies FixedLoopState;
            context.setNodeState?.(updatedState);

            return [
                state.allData, // loop端口输出全部数据
                [], // done端口为空
            ];
        }

        // 所有次数都已完成，输出done端口
        context.log(`Loop ${node.id}: 固定次数循环完成（共${state.totalCount}次），输出done端口`);

        const completedState = {
            ...state,
            currentIndex: state.totalCount,
            status: LOOP_STATUS.COMPLETED,
        } satisfies FixedLoopState;
        context.setNodeState?.(completedState);

        // Done端口输出原始数据，如果原始输入为空但要触发done端口的下游节点，也需要占位数据
        const doneOutput = state.doneData.length > 0 ? state.doneData : state.isEmpty ? [EMPTY_ITEM] : state.doneData;

        return [
            [], // loop端口为空
            doneOutput, // done端口输出数据（空输入时为占位数据）
        ];
    } else {
        // 数据分割循环模式
        context.log(`Loop ${node.id}: 数据分割循环继续，当前索引 ${currentIndex}，总共 ${state.totalBatches} 组`);

        // 如果还有剩余分组，输出下一组数据到loop端口
        if (currentIndex < state.totalBatches) {
            context.log(`Loop ${node.id}: 还有 ${state.totalBatches - currentIndex} 组待处理`);
            const nextBatch = state.batches[currentIndex];

            // 更新状态
            const updatedState = {
                ...state,
                currentIndex: currentIndex,
                status: LOOP_STATUS.LOOPING,
            } satisfies BatchLoopState;
            context.setNodeState?.(updatedState);

            return [
                nextBatch, // loop端口输出下一组数据
                [], // done端口为空
            ];
        }

        // 所有分组都已完成，输出done端口
        context.log(`Loop ${node.id}: 数据分割循环完成（共${state.totalBatches}组），输出done端口`);

        const completedState = {
            ...state,
            currentIndex: state.totalBatches,
            status: LOOP_STATUS.COMPLETED,
        } satisfies BatchLoopState;
        context.setNodeState?.(completedState);

        return [
            [], // loop端口为空
            state.doneData, // done端口输出数据
        ];
    }
}

/**
 * 解析配置值，支持固定数字和变量表达式
 */
function resolveConfigValue(value: any, items: NodeExecutionModel[], ctx: ExecuteFunctions): number {
    // 如果是数字，直接返回
    if (typeof value === "number") {
        return value;
    }

    // 如果是字符串，尝试解析
    if (typeof value === "string") {
        const trimmed = value.trim();

        // 尝试解析为数字
        const num = parseFloat(trimmed);
        if (!isNaN(num)) {
            return num;
        }

        // 尝试作为变量表达式解析
        try {
            // 处理模板变量
            let expression = trimmed;

            // 如果包含$变量但没有被{{}}包裹，自动包裹
            if (expression.includes("$") && !expression.includes("{{")) {
                expression = `{{ ${expression} }}`;
            }

            // 使用新的 API 解析表达式
            const result = ctx.resolveValue?.(expression, FIRST_ITEM_INDEX);

            ctx.log(`Loop: 变量解析 "${trimmed}" -> ${result}`);

            if (typeof result === "number") {
                return result;
            }
        } catch (error: any) {
            ctx.log(`Loop: 变量解析失败 "${trimmed}": ${error.message}`);
        }
    }

    // 默认返回最小值
    return DEFAULT_BATCH_SIZE;
}

