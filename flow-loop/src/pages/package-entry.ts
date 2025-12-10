import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { FLOW_LOOP_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import FlowLoopNodeConfig from "./config.vue";

// 节点包入口：主流程 require 该文件后，自注册节点
registerNodeType(FLOW_LOOP_NODE_ID, nodeType);
registerNodeConfig(FLOW_LOOP_NODE_ID, FlowLoopNodeConfig);
registerNodeExecute(FLOW_LOOP_NODE_ID, execute);

