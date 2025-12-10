import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const PS_LAYER_SELECT_NODE_ID = "ps.layer.select";

export const nodeType: NodeType = {
    description: {
        id: PS_LAYER_SELECT_NODE_ID,
        name: "选择图层",
        inputs: [{ code: "main", name: "图层ID", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
