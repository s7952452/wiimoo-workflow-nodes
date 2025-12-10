import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_DOCUMENT_SAVE_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsDocumentSaveNodeConfig from "./config.vue";

registerNodeType(PS_DOCUMENT_SAVE_NODE_ID, nodeType);
registerNodeConfig(PS_DOCUMENT_SAVE_NODE_ID, PsDocumentSaveNodeConfig);
registerNodeExecute(PS_DOCUMENT_SAVE_NODE_ID, execute);
