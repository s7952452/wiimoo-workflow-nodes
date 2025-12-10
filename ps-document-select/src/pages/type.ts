import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const PS_DOCUMENT_SELECT_NODE_ID = "ps.document.select";

export const nodeType: NodeType = {
    description: {
        id: PS_DOCUMENT_SELECT_NODE_ID,
        name: "切换文档",
        inputs: [{ code: "main", name: "文档ID", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
