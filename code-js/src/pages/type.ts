import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const CODE_JS_NODE_ID = "code.js";

// 注册 JS 代码节点类型
export const nodeType: NodeType = {
    description: {
        id: CODE_JS_NODE_ID,
        name: "JS 代码",
        inputs: [{ code: "main", name: "主输入", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
