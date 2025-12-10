import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");

async function closeDocumentInternal(mode: string, targetDocId?: number) {
    return await ps.core.executeAsModal(
        async () => {
            let doc: any;

            if (targetDocId) {
                doc = ps.app.documents.find((d: any) => d.id === targetDocId);
                if (!doc) {
                    throw new Error(`找不到ID为 ${targetDocId} 的文档`);
                }
                ps.app.activeDocument = doc;
            } else {
                doc = ps.app.activeDocument;
                if (!doc) {
                    throw new Error("没有活动文档");
                }
            }

            const docId = doc.id;
            const docName = doc.name;

            if (mode === "closeWithoutSaving") {
                // 关闭且不保存文档
                try {
                    const saveOptions = (ps as any)?.constants?.SaveOptions;
                    if (saveOptions && saveOptions.DONOTSAVECHANGES) {
                        await doc.close(saveOptions.DONOTSAVECHANGES);
                    } else if (typeof doc.closeWithoutSaving === "function") {
                        await doc.closeWithoutSaving();
                    } else {
                        await doc.close();
                    }
                } catch (error) {
                    throw error;
                }
            } else {
                // 关闭文档（默认行为）
                await doc.close();
            }

            return {
                docId,
                docName,
                closed: true,
                mode,
            };
        },
        { commandName: mode === "closeWithoutSaving" ? "关闭文档(不保存)" : "关闭文档" }
    );
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const mode: string = config.mode || "close";
    const useActiveDocument: boolean = config.useActiveDocument ?? true;
    const docId: number = Number(config.docId) || 0;

    try {
        let targetDocId: number | undefined;

        if (useActiveDocument) {
            const doc = ps.app.activeDocument;
            if (!doc) {
                throw new Error("没有活动文档");
            }
            targetDocId = doc.id;
            context.log(`[ps.document.close] 目标文档：当前激活文档 - ${doc.name} (${targetDocId})`);
        } else {
            if (!docId || docId <= 0) {
                throw new Error("请指定有效的文档ID");
            }
            targetDocId = docId;
            context.log(`[ps.document.close] 目标文档：指定文档ID - ${targetDocId}`);
        }

        const result = await closeDocumentInternal(mode, targetDocId);

        const resultItem: NodeExecutionModel = {
            json: {
                ...result,
                timestamp: new Date().toISOString(),
            },
        };

        context.log(
            `[ps.document.close] 关闭完成，模式: ${mode}, 文档ID: ${result.docId}, 名称: ${result.docName}，输入: ${items.length} 项, 输出: 1 项`
        );

        return [resultItem];
    } catch (error) {
        context.log("关闭文档节点执行失败:", error);
        throw error;
    }
}
