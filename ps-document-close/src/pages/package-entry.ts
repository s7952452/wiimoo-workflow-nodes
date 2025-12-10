import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_DOCUMENT_CLOSE_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsDocumentCloseNodeConfig from "./config.vue";

registerNodeType(PS_DOCUMENT_CLOSE_NODE_ID, nodeType);
registerNodeConfig(PS_DOCUMENT_CLOSE_NODE_ID, PsDocumentCloseNodeConfig);
registerNodeExecute(PS_DOCUMENT_CLOSE_NODE_ID, execute);
