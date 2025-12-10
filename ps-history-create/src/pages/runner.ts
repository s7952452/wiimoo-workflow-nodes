import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");

async function createHistorySnapshot(docId?: number) {
    return await ps.core.executeAsModal(
        async () => {
            if (docId) {
                const doc = ps.app.documents.find((d: any) => d.id === docId);
                if (!doc) {
                    throw new Error(`找不到ID为 ${docId} 的文档`);
                }
                ps.app.activeDocument = doc;
            }

            const doc = ps.app.activeDocument;
            if (!doc) {
                throw new Error("没有活动文档");
            }

            const command = {
                _obj: "make",
                _target: [{ _ref: "snapshotClass" }],
                from: {
                    _property: "currentHistoryState",
                    _ref: "historyState",
                },
            };

            await ps.action.batchPlay([command], {});

            const historyState = doc.activeHistoryState;

            return {
                docId: doc.id,
                docName: doc.name,
                historyStateId: historyState.id,
                historyStateName: historyState.name,
                historyStateSnapshot: historyState.snapshot,
            };
        },
        { commandName: "创建历史快照" }
    );
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const mode: string = config.mode || "active";
    const docId: number = Number(config.docId) || 0;
    const docExpression: string = config.docExpression || "";

    try {
        let targetDocId: number | undefined;

        if (mode === "active") {
            const doc = ps.app.activeDocument;
            if (!doc) {
                throw new Error("没有活动文档");
            }
            targetDocId = doc.id;
            context.log(`[ps.history.create] 使用激活文档: ${doc.name} (${targetDocId})`);
        } else if (mode === "manual") {
            if (!docId || docId <= 0) {
                throw new Error("手动模式需要指定有效的文档ID");
            }
            targetDocId = docId;
            context.log(`[ps.history.create] 手动模式 - 文档ID: ${targetDocId}`);
        } else if (mode === "expression") {
            if (!docExpression || !docExpression.trim()) {
                throw new Error("表达式模式需要配置文档ID表达式");
            }

            let docIdValue: any;
            try {
                docIdValue = context.resolveValue?.(docExpression);
                context.log(`[ps.history.create] 文档ID表达式求值:`, docIdValue);
            } catch (error) {
                context.log(`文档ID表达式求值失败: ${docExpression}`, error);
                throw error;
            }

            if (!docIdValue || isNaN(Number(docIdValue))) {
                throw new Error(`文档ID表达式结果无效: ${docIdValue}`);
            }

            targetDocId = Number(docIdValue);
            context.log(`[ps.history.create] 表达式模式 - 文档ID: ${targetDocId}`);
        }

        context.log(`[ps.history.create] 创建历史快照 - 文档ID: ${targetDocId}`);
        const result = await createHistorySnapshot(targetDocId);

        const resultItem: NodeExecutionModel = {
            json: {
                ...result,
                success: true,
                timestamp: new Date().toISOString(),
            },
        };

        context.log(`[ps.history.create] 快照创建完成，输入: ${items.length} 项, 输出: 1 项`);

        return [resultItem];
    } catch (error) {
        context.log("创建历史快照节点执行失败:", error);
        throw error;
    }
}
