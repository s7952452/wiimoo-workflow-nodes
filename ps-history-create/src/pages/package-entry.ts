import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_HISTORY_CREATE_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsHistoryCreateNodeConfig from "./config.vue";

registerNodeType(PS_HISTORY_CREATE_NODE_ID, nodeType);
registerNodeConfig(PS_HISTORY_CREATE_NODE_ID, PsHistoryCreateNodeConfig);
registerNodeExecute(PS_HISTORY_CREATE_NODE_ID, execute);
