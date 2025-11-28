import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const EXAMPLE_NODE_ID = "example.node";

export const nodeType: NodeType = {
  description: {
    id: EXAMPLE_NODE_ID,
    name: "示例节点",
    inputs: [{ code: "main", name: "主输入", type: NodeConnectionTypes.main }],
    outputPorts: [{ code: "main", name: "主输出", type: NodeConnectionTypes.main }]
  }
};


