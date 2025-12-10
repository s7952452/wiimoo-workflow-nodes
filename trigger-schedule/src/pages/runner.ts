import type { TriggerFunctions, TriggerResponse, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

// 定时器存储：用于管理定时触发器
const scheduleTimers = new Map<string, number | NodeJS.Timeout>();

/**
 * 清理指定节点的定时器（用于节点级别的清理）
 */
export function cleanupScheduleTimer(nodeId: string): void {
    const timer = scheduleTimers.get(nodeId);
    if (timer) {
        try {
            if (typeof timer === "number") {
                clearInterval(timer);
            } else {
                clearTimeout(timer);
            }
            scheduleTimers.delete(nodeId);
        } catch (error) {
            console.error(`[trigger.schedule] 清理定时器失败: ${nodeId}`, error);
        }
    }
}

export async function trigger(context: TriggerFunctions): Promise<TriggerResponse> {
    const node = context.getNode();
    const config = (node as any).config || {};
    const intervalType = config.intervalType || "minutes";
    const cronExpression = config.cronExpression || "";

    // 清理旧的定时器
    const oldTimer = scheduleTimers.get(node.id);
    if (oldTimer) {
        if (typeof oldTimer === "number") {
            clearInterval(oldTimer);
        } else {
            clearTimeout(oldTimer);
        }
        scheduleTimers.delete(node.id);
    }

    // 计算下次触发时间的函数
    const calculateNextTrigger = (): number => {
        if (intervalType === "cron" && cronExpression) {
            // 简单的 cron 解析（仅支持基本格式）
            // 这里简化处理，实际应该使用 cron 库
            return 60000; // 默认1分钟
        }

        const intervals: Record<string, number> = {
            seconds: (config.secondsInterval || 30) * 1000,
            minutes: (config.minutesInterval || 5) * 60 * 1000,
            hours: (config.hoursInterval || 1) * 60 * 60 * 1000,
            days: (config.daysInterval || 1) * 24 * 60 * 60 * 1000,
        };

        return intervals[intervalType] || 60000;
    };

    // 触发函数
    const triggerExecution = () => {
        const triggerData: NodeExecutionModel = {
            json: {
                timestamp: new Date().toISOString(),
                triggerType: "schedule",
                intervalType: intervalType,
                message: `定时触发: ${intervalType}`,
            },
        };
        // 通过 emit 触发工作流执行
        if (context.emit) {
            context.emit([[triggerData]]);
        }
    };

    // 手动触发函数（用于测试）
    const manualTriggerFunction = async () => {
        triggerExecution();
        return [[
            {
                json: {
                    timestamp: new Date().toISOString(),
                    triggerType: "schedule",
                    intervalType: intervalType,
                    message: `定时触发（手动测试）: ${intervalType}`,
                },
            } as NodeExecutionModel,
        ]];
    };

    // 如果是手动模式，只返回手动触发函数
    const mode = context.mode || "automatic";

    if (mode === "manual") {
        return {
            manualTriggerFunction,
        };
    }

    // 自动模式：设置定时器
    const interval = calculateNextTrigger();
    const timer = setInterval(() => {
        triggerExecution();
    }, interval);

    scheduleTimers.set(node.id, timer);

    // 返回清理函数
    return {
        closeFunction: async () => {
            const timer = scheduleTimers.get(node.id);
            if (timer) {
                try {
                    if (typeof timer === "number") {
                        clearInterval(timer);
                    } else {
                        clearTimeout(timer);
                    }
            scheduleTimers.delete(node.id);
        } catch (error) {
            context.log(`[trigger.schedule] 清理定时器失败: ${node.id}`, error);
        }
    }
},
        manualTriggerFunction,
    };
}
