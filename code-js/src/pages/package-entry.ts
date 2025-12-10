import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { CODE_JS_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import CodeJsNodeConfig from "./config.vue";

// 节点包入口：主流程 require 该文件后，自注册节点
registerNodeType(CODE_JS_NODE_ID, nodeType);
registerNodeConfig(CODE_JS_NODE_ID, CodeJsNodeConfig);
registerNodeExecute(CODE_JS_NODE_ID, execute);
