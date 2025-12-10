import {
    registerNodeType,
    registerNodeConfig,
    registerNodeTrigger
} from "wiimoo-workflow-node-sdk";
import { TRIGGER_MANUAL_NODE_ID, nodeType } from "./type";
import { trigger } from "./runner";
import TriggerManualNodeConfig from "./config.vue";

registerNodeType(TRIGGER_MANUAL_NODE_ID, nodeType);
registerNodeConfig(TRIGGER_MANUAL_NODE_ID, TriggerManualNodeConfig);
registerNodeTrigger(TRIGGER_MANUAL_NODE_ID, trigger);
