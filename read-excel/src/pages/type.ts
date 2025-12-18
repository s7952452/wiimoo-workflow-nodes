import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const READ_EXCEL_NODE_ID = "read.excel";

export const nodeType: NodeType = {
  description: {
    id: READ_EXCEL_NODE_ID,
    name: "读取 Excel",
    inputs: [{ code: "main", name: "主输入", type: NodeConnectionTypes.main }],
    outputPorts: [{ code: "main", name: "主输出", type: NodeConnectionTypes.main }]
  }
};

