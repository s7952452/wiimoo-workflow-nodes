import {
    registerNodeType,
    registerNodeConfig,
    registerNodeExecute
} from "wiimoo-workflow-node-sdk";
import { PS_DOCUMENT_EXPORT_NODE_ID, nodeType } from "./type";
import { execute } from "./runner";
import PsDocumentExportNodeConfig from "./config.vue";

registerNodeType(PS_DOCUMENT_EXPORT_NODE_ID, nodeType);
registerNodeConfig(PS_DOCUMENT_EXPORT_NODE_ID, PsDocumentExportNodeConfig);
registerNodeExecute(PS_DOCUMENT_EXPORT_NODE_ID, execute);
