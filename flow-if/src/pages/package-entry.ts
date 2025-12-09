import {
  registerNodeType,
  registerNodeConfig,
  registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { FLOW_IF_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import FlowIfNodeConfig from "./config.vue";

// 节点包入口：主流程 require 该文件后，自注册节点
registerNodeType(FLOW_IF_NODE_ID, nodeType);
registerNodeConfig(FLOW_IF_NODE_ID, FlowIfNodeConfig);
registerNodeExecute(FLOW_IF_NODE_ID, execute);

