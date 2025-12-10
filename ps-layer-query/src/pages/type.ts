import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const PS_LAYER_QUERY_NODE_ID = "ps.layer.query";

export const nodeType: NodeType = {
    description: {
        id: PS_LAYER_QUERY_NODE_ID,
        name: "查询图层",
        inputs: [{ code: "main", name: "输入", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
