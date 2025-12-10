import type { TriggerFunctions, TriggerResponse, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

export async function trigger(context: TriggerFunctions): Promise<TriggerResponse> {
    context.log("[trigger.manual] 注册手动触发器");

    const manualTriggerFunction = async (): Promise<NodeExecutionModel[][]> => {
        const item: NodeExecutionModel = {
            json: {
                timestamp: new Date().toISOString(),
                triggerType: "manual",
                message: "手动触发工作流",
            },
        };

        context.log("[trigger.manual] manualTriggerFunction fired", item.json);

        return [[item]];
    };

    return {
        manualTriggerFunction,
    };
}
