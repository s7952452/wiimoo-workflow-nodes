import {
  registerNodeType,
  registerNodeConfig,
  registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { FORM_INPUT_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import FormInputNodeConfig from "./config.vue";

// 节点包入口：主流程 require 该文件后，自注册节点
registerNodeType(FORM_INPUT_NODE_ID, nodeType);
registerNodeConfig(FORM_INPUT_NODE_ID, FormInputNodeConfig);
registerNodeExecute(FORM_INPUT_NODE_ID, execute);

