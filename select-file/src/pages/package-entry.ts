import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { SELECT_FILE_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import SelectFileNodeConfig from "./config.vue";

// 节点包入口：主流程 require 该文件后，自注册节点
registerNodeType(SELECT_FILE_NODE_ID, nodeType);
registerNodeConfig(SELECT_FILE_NODE_ID, SelectFileNodeConfig);
registerNodeExecute(SELECT_FILE_NODE_ID, execute);
