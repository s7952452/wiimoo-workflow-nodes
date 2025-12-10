import {
    registerNodeType,
    registerNodeConfig,
    registerNodeTrigger
} from "wiimoo-workflow-node-sdk";
import { TRIGGER_WEBSOCKET_NODE_ID, nodeType } from "./type";
import { trigger } from "./runner";
import TriggerWebsocketNodeConfig from "./config.vue";

registerNodeType(TRIGGER_WEBSOCKET_NODE_ID, nodeType);
registerNodeConfig(TRIGGER_WEBSOCKET_NODE_ID, TriggerWebsocketNodeConfig);
registerNodeTrigger(TRIGGER_WEBSOCKET_NODE_ID, trigger);
