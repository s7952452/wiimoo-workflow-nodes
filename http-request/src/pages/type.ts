import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const HTTP_REQUEST_NODE_ID = "http.request";

export const nodeType: NodeType = {
  description: {
    id: HTTP_REQUEST_NODE_ID,
    name: "HTTP 请求",
    inputs: [{ code: "main", name: "主输入", type: NodeConnectionTypes.main }],
    outputPorts: [{ code: "main", name: "主输出", type: NodeConnectionTypes.main }]
  }
};
