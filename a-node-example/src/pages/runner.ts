import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

// 示例节点：
// - 从节点配置中读取 message（可为普通字符串或表达式，如 {{$json.foo}} ）
// - 对每个输入 item 解析表达式，并把解析结果与原始输入一起返回
export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][]> {
    const inputItems = context.getInputData();
    const node = context.getNode() as { config?: Record<string, any> };
    const config = node.config || {};
    const messageTemplate = config.message ?? "";

    context.log("[Example Node] 输入数据条数:", inputItems.length);
    context.log("[Example Node] message 模板:", messageTemplate);

    // 如果没有输入，也返回一条基于模板的记录，方便单独测试表达式
    if (!inputItems.length) {
        const resolved = context.resolveValue<string>(messageTemplate, 0);
        const item: NodeExecutionModel = {
            json: {
                input: null,
                message: resolved,
            },
        };
        return [[item]];
    }

    const output: NodeExecutionModel[] = inputItems.map((item, index) => {
        const resolved = context.resolveValue<string>(messageTemplate, index);

        return {
            json: {
                input: item.json,
                message: resolved,
            },
        };
    });

    return [output];
}
