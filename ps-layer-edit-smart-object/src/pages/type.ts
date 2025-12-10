import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const PS_LAYER_EDIT_SMART_OBJECT_NODE_ID = "ps.layer.editSmartObject";

// 注册 PS 编辑智能对象节点类型
export const nodeType: NodeType = {
    description: {
        id: PS_LAYER_EDIT_SMART_OBJECT_NODE_ID,
        name: "编辑智能对象内容",
        inputs: [{ code: "main", name: "主输入", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
