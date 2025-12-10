import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const PS_LAYER_IMPORT_NODE_ID = "ps.layer.import";

// 注册导入图层节点类型
export const nodeType: NodeType = {
    description: {
        id: PS_LAYER_IMPORT_NODE_ID,
        name: "导入文件为图层",
        inputs: [{ code: "main", name: "文件路径", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
