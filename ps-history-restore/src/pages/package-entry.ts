import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_HISTORY_RESTORE_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsHistoryRestoreNodeConfig from "./config.vue";

registerNodeType(PS_HISTORY_RESTORE_NODE_ID, nodeType);
registerNodeConfig(PS_HISTORY_RESTORE_NODE_ID, PsHistoryRestoreNodeConfig);
registerNodeExecute(PS_HISTORY_RESTORE_NODE_ID, execute);
