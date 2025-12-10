import {
    registerNodeType,
    registerNodeConfig,
    registerNodeTrigger
} from "wiimoo-workflow-node-sdk";
import { TRIGGER_SCHEDULE_NODE_ID, nodeType } from "./type";
import { trigger } from "./runner";
import TriggerScheduleNodeConfig from "./config.vue";

registerNodeType(TRIGGER_SCHEDULE_NODE_ID, nodeType);
registerNodeConfig(TRIGGER_SCHEDULE_NODE_ID, TriggerScheduleNodeConfig);
registerNodeTrigger(TRIGGER_SCHEDULE_NODE_ID, trigger);
