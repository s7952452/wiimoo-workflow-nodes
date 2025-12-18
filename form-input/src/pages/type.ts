import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const FORM_INPUT_NODE_ID = "form.input";

export const nodeType: NodeType = {
  description: {
    id: FORM_INPUT_NODE_ID,
    name: "表单输入",
    inputs: [],
    outputPorts: [{ code: "main", name: "表单数据", type: NodeConnectionTypes.main }]
  }
};

