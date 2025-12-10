import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const TRIGGER_SCHEDULE_NODE_ID = "trigger.schedule";

export const nodeType: NodeType = {
    description: {
        id: TRIGGER_SCHEDULE_NODE_ID,
        name: "定时触发",
        inputs: [],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
