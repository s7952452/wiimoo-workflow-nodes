import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const DATA_FILTER_NODE_ID = "data.filter";

export const nodeType: NodeType = {
    description: {
        id: DATA_FILTER_NODE_ID,
        name: "过滤数据",
        inputs: [{ code: "main", name: "主输入", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
