import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_LAYER_DELETE_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsLayerDeleteNodeConfig from "./config.vue";

registerNodeType(PS_LAYER_DELETE_NODE_ID, nodeType);
registerNodeConfig(PS_LAYER_DELETE_NODE_ID, PsLayerDeleteNodeConfig);
registerNodeExecute(PS_LAYER_DELETE_NODE_ID, execute);
