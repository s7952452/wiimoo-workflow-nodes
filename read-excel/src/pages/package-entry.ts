import {
  registerNodeType,
  registerNodeConfig,
  registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { READ_EXCEL_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import ReadExcelNodeConfig from "./config.vue";

// 节点包入口：主流程 require 该文件后，自注册节点
registerNodeType(READ_EXCEL_NODE_ID, nodeType);
registerNodeConfig(READ_EXCEL_NODE_ID, ReadExcelNodeConfig);
registerNodeExecute(READ_EXCEL_NODE_ID, execute);

