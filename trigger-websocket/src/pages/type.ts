import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const TRIGGER_WEBSOCKET_NODE_ID = "trigger.websocket";

export const nodeType: NodeType = {
    description: {
        id: TRIGGER_WEBSOCKET_NODE_ID,
        name: "WebSocket 触发",
        inputs: [],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
