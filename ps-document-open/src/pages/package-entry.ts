import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_DOCUMENT_OPEN_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsDocumentOpenNodeConfig from "./config.vue";

registerNodeType(PS_DOCUMENT_OPEN_NODE_ID, nodeType);
registerNodeConfig(PS_DOCUMENT_OPEN_NODE_ID, PsDocumentOpenNodeConfig);
registerNodeExecute(PS_DOCUMENT_OPEN_NODE_ID, execute);
