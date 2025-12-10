import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_LAYER_EDIT_SMART_OBJECT_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsLayerEditSmartObjectNodeConfig from "./config.vue";

// 节点包入口：主流程 require 该文件后，自注册节点
registerNodeType(PS_LAYER_EDIT_SMART_OBJECT_NODE_ID, nodeType);
registerNodeConfig(PS_LAYER_EDIT_SMART_OBJECT_NODE_ID, PsLayerEditSmartObjectNodeConfig);
registerNodeExecute(PS_LAYER_EDIT_SMART_OBJECT_NODE_ID, execute);
