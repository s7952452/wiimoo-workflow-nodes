import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_DOCUMENT_SELECT_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsDocumentSelectNodeConfig from "./config.vue";

registerNodeType(PS_DOCUMENT_SELECT_NODE_ID, nodeType);
registerNodeConfig(PS_DOCUMENT_SELECT_NODE_ID, PsDocumentSelectNodeConfig);
registerNodeExecute(PS_DOCUMENT_SELECT_NODE_ID, execute);
