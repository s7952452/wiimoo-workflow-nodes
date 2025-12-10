import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const PS_DOCUMENT_CLOSE_NODE_ID = "ps.document.close";

export const nodeType: NodeType = {
    description: {
        id: PS_DOCUMENT_CLOSE_NODE_ID,
        name: "关闭文档",
        inputs: [{ code: "main", name: "输入", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
