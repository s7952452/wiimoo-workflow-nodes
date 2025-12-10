import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const PS_DOCUMENT_OPEN_NODE_ID = "ps.document.open";

export const nodeType: NodeType = {
    description: {
        id: PS_DOCUMENT_OPEN_NODE_ID,
        name: "打开文档",
        inputs: [{ code: "main", name: "文件路径", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
