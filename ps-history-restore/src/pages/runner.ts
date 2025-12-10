import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");

async function restoreHistorySnapshot(docId: number | undefined, historyStateId: number) {
    return await ps.core.executeAsModal(
        async () => {
            let doc: any;
            if (docId) {
                doc = ps.app.documents.find((d: any) => d.id === docId);
                if (!doc) {
                    throw new Error(`找不到ID为 ${docId} 的文档`);
                }
                ps.app.activeDocument = doc;
            } else {
                doc = ps.app.activeDocument;
                if (!doc) {
                    throw new Error("没有活动文档");
                }
            }

            const historyState = doc.historyStates.find((state: any) => state.id === historyStateId);
            if (!historyState) {
                throw new Error(`找不到ID为 ${historyStateId} 的历史状态`);
            }

            doc.activeHistoryState = historyState;

            return {
                docId: doc.id,
                docName: doc.name,
                historyStateId: historyState.id,
                historyStateName: historyState.name,
                restored: true,
            };
        },
        { commandName: "恢复历史快照" }
    );
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const docMode: string = config.docMode || "active";
    const docId: number = Number(config.docId) || 0;
    const historyStateId: number = Number(config.historyStateId) || 0;
    const docExpression: string = config.docExpression || "";
    const historyExpression: string = config.historyExpression || "";

    try {
        let targetDocId: number | undefined;
        let targetHistoryStateId: number;

        if (docMode === "active") {
            const doc = ps.app.activeDocument;
            if (!doc) {
                throw new Error("没有活动文档");
            }
            targetDocId = doc.id;
            context.log(`[ps.history.restore] 文档来源：激活文档 - ${doc.name} (${targetDocId})`);
        } else if (docMode === "manual") {
            if (!docId || docId <= 0) {
                throw new Error("手动模式需要指定有效的文档ID");
            }
            targetDocId = docId;
            context.log(`[ps.history.restore] 文档来源：手动指定 - ID: ${targetDocId}`);
        } else if (docMode === "expression") {
            if (!docExpression || !docExpression.trim()) {
                throw new Error("表达式模式需要配置文档ID表达式");
            }

            let docIdValue: any;
            try {
                docIdValue = context.resolveValue?.(docExpression);
                context.log(`[ps.history.restore] 文档ID表达式求值:`, docIdValue);
            } catch (error) {
                context.log(`文档ID表达式求值失败: ${docExpression}`, error);
                throw error;
            }

            if (!docIdValue || isNaN(Number(docIdValue))) {
                throw new Error(`文档ID表达式结果无效: ${docIdValue}`);
            }

            targetDocId = Number(docIdValue);
            context.log(`[ps.history.restore] 文档来源：表达式 - ID: ${targetDocId}`);
        } else {
            throw new Error(`未知的文档模式: ${docMode}`);
        }

        const historyInputRaw: string = (historyExpression || "").toString().trim();

        if (!historyInputRaw && (!historyStateId || historyStateId <= 0)) {
            throw new Error("请指定历史快照ID或表达式");
        }

        if (!historyInputRaw && historyStateId > 0) {
            targetHistoryStateId = historyStateId;
            context.log(`[ps.history.restore] 历史快照来源：手动指定(兼容配置) - ID: ${targetHistoryStateId}`);
        } else {
            let historyIdValue: any;

            if (/^\d+$/.test(historyInputRaw)) {
                historyIdValue = Number(historyInputRaw);
                context.log(`[ps.history.restore] 历史快照来源：手动指定 - ID: ${historyIdValue}`);
            } else {
                if (!historyInputRaw) {
                    throw new Error("请指定历史快照ID或表达式");
                }

                try {
                    historyIdValue = context.resolveValue?.(historyInputRaw);
                    context.log(`[ps.history.restore] 历史快照ID表达式求值:`, historyIdValue);
                } catch (error) {
                    context.log(`历史快照ID表达式求值失败: ${historyInputRaw}`, error);
                    throw error;
                }
            }

            if (!historyIdValue || isNaN(Number(historyIdValue))) {
                throw new Error(`历史快照ID无效: ${historyIdValue}`);
            }

            targetHistoryStateId = Number(historyIdValue);
        }

        context.log(`[ps.history.restore] 恢复历史快照 - 文档ID: ${targetDocId}, 快照ID: ${targetHistoryStateId}`);
        const result = await restoreHistorySnapshot(targetDocId, targetHistoryStateId);

        const resultItem: NodeExecutionModel = {
            json: {
                ...result,
                success: true,
                timestamp: new Date().toISOString(),
            },
        };

        context.log(`[ps.history.restore] 恢复完成，输入: ${items.length} 项, 输出: 1 项`);

        return [resultItem];
    } catch (error) {
        context.log("恢复历史快照节点执行失败:", error);
        throw error;
    }
}
