import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_LAYER_SELECT_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsLayerSelectNodeConfig from "./config.vue";

registerNodeType(PS_LAYER_SELECT_NODE_ID, nodeType);
registerNodeConfig(PS_LAYER_SELECT_NODE_ID, PsLayerSelectNodeConfig);
registerNodeExecute(PS_LAYER_SELECT_NODE_ID, execute);
