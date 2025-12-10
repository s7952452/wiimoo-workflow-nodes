import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const TRIGGER_MANUAL_NODE_ID = "trigger.manual";

export const nodeType: NodeType = {
    description: {
        id: TRIGGER_MANUAL_NODE_ID,
        name: "手动触发",
        inputs: [],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
