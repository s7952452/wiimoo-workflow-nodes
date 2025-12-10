import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const PS_DOCUMENT_EXPORT_NODE_ID = "ps.document.export";

export const nodeType: NodeType = {
    description: {
        id: PS_DOCUMENT_EXPORT_NODE_ID,
        name: "导出文档",
        inputs: [{ code: "main", name: "主输入", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
