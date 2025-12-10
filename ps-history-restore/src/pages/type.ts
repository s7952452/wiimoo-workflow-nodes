import type { NodeType } from "wiimoo-workflow-node-sdk";
import { NodeConnectionTypes } from "wiimoo-workflow-node-sdk";

export const PS_HISTORY_RESTORE_NODE_ID = "ps.history.restore";

export const nodeType: NodeType = {
    description: {
        id: PS_HISTORY_RESTORE_NODE_ID,
        name: "恢复历史快照",
        inputs: [{ code: "main", name: "输入", type: NodeConnectionTypes.main }],
        outputPorts: [{ code: "main", name: "输出", type: NodeConnectionTypes.main }],
    },
};
