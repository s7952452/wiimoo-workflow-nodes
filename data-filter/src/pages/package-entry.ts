import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { DATA_FILTER_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import DataFilterNodeConfig from "./config.vue";

registerNodeType(DATA_FILTER_NODE_ID, nodeType);
registerNodeConfig(DATA_FILTER_NODE_ID, DataFilterNodeConfig);
registerNodeExecute(DATA_FILTER_NODE_ID, execute);
