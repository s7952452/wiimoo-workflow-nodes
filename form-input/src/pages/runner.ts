import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

// 表单输入节点：返回用户填写的表单数据
export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][]> {
    const node = context.getNode() as { config?: Record<string, any> };
    const config = node.config || {};
    const formData = config.formData || {};

    context.log("[Form Input Node] 表单数据:", formData);

    // 返回表单数据作为输出
    const item: NodeExecutionModel = {
        json: {
            ...formData,
        },
    };

    return [[item]];
}

