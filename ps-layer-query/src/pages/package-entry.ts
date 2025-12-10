import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_LAYER_QUERY_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsLayerQueryNodeConfig from "./config.vue";

registerNodeType(PS_LAYER_QUERY_NODE_ID, nodeType);
registerNodeConfig(PS_LAYER_QUERY_NODE_ID, PsLayerQueryNodeConfig);
registerNodeExecute(PS_LAYER_QUERY_NODE_ID, execute);
