import {
  registerNodeType,
  registerNodeConfig,
  registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { EXAMPLE_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import ExampleNodeConfig from "./config.vue";

// 节点包入口：主流程 require 该文件后，自注册节点
registerNodeType(EXAMPLE_NODE_ID, nodeType);
registerNodeConfig(EXAMPLE_NODE_ID, ExampleNodeConfig);
registerNodeExecute(EXAMPLE_NODE_ID, execute);


