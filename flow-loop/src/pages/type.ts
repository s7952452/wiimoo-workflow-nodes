import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const FLOW_LOOP_NODE_ID = "flow.loop";

const LOOP_STATUS = {
    INITIAL: "initial",
    LOOPING: "looping",
    COMPLETED: "completed",
} as const;

type LoopStatus = (typeof LOOP_STATUS)[keyof typeof LOOP_STATUS];

function resolveStatus(state: any): LoopStatus {
    return (state?.status as LoopStatus) ?? LOOP_STATUS.INITIAL;
}

// 注册循环节点类型
export const nodeType: NodeType = {
    description: {
        id: FLOW_LOOP_NODE_ID,
        name: "循环",
        inputs: [{ code: "main", name: "主输入", type: NodeConnectionTypes.main }],
        outputPorts: [
            { code: "loop", name: "Loop", type: NodeConnectionTypes.main },
            { code: "done", name: "Done", type: NodeConnectionTypes.main },
        ],
    },
    // execute 方法由 runner.ts 中的 registerNodeExecute 注册
    // 节点的显示和调度完全基于执行历史数据结构，不需要额外的元数据约定

    // 循环节点的特殊逻辑：
    // 1. 只有首次执行（状态为空或初始）时才记录输入数据
    // 2. 仅在循环完成时记录输出数据
    shouldRecordInput(context) {
        const node = context.getNode();
        const nodeState = context.getNodeState?.();
        const status = resolveStatus(nodeState);

        return status === LOOP_STATUS.INITIAL;
    },

    shouldRecordOutput(context) {
        const node = context.getNode();
        const nodeState = context.getNodeState?.();
        const status = resolveStatus(nodeState);

        if (status === LOOP_STATUS.COMPLETED) {
            context.deleteNodeState?.();
            return true;
        }
        if (status === LOOP_STATUS.LOOPING) {
            return true;
        }
        return false;
    },
};

