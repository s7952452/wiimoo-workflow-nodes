import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const SELECT_FILE_NODE_ID = "select.file";

// 注册选择文件节点类型
export const nodeType: NodeType = {
    description: {
        id: SELECT_FILE_NODE_ID,
        name: "选择文件/文件夹",
        inputs: [],
        outputPorts: [{ code: "main", name: "文件列表", type: NodeConnectionTypes.main }],
    },
};
