import {
  registerNodeType,
  registerNodeConfig,
  registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { HTTP_REQUEST_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import HttpRequestNodeConfig from "./config.vue";

// 节点包入口：主流程 require 该文件后，自注册节点
registerNodeType(HTTP_REQUEST_NODE_ID, nodeType);
registerNodeConfig(HTTP_REQUEST_NODE_ID, HttpRequestNodeConfig);
registerNodeExecute(HTTP_REQUEST_NODE_ID, execute);
