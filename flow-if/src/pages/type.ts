import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";
// 重新导出常量（从 constants.ts 导入，避免 config.vue 依赖 SDK）
export * from "./constants";

export const FLOW_IF_NODE_ID = "flow.if";

export const nodeType: NodeType = {
  description: {
    id: FLOW_IF_NODE_ID,
    name: "If 判断",
    inputs: [{ code: "main", name: "主输入", type: NodeConnectionTypes.main }],
    outputPorts: [
      { code: "true", name: "True", type: NodeConnectionTypes.main },
      { code: "false", name: "False", type: NodeConnectionTypes.main },
    ],
  }
};

