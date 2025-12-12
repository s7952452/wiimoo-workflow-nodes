import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");
const uxpapi = require("uxp");

async function saveDocument(targetDocId?: number) {
    return await ps.core.executeAsModal(
        async () => {
            // 如果需要指定文档，先设置活动文档（必须在 modal scope 内）
            if (targetDocId) {
                const doc = ps.app.documents.find((d: any) => d.id === targetDocId);
                if (doc) {
                    ps.app.activeDocument = doc;
                } else {
                    throw new Error(`找不到文档ID: ${targetDocId}`);
                }
            }

            const doc = ps.app.activeDocument;
            if (!doc) {
                throw new Error("没有活动文档");
            }

            await doc.save();

            return {
                success: true,
                docId: doc.id,
                docName: doc.name,
            };
        },
        { commandName: "保存文档" }
    );
}

async function saveDocumentAs(savePath: string, fileName: string, format: string = "psd", targetDocId?: number) {
    return await ps.core.executeAsModal(
        async () => {
            // 如果需要指定文档，先设置活动文档（必须在 modal scope 内）
            if (targetDocId) {
                const doc = ps.app.documents.find((d: any) => d.id === targetDocId);
                if (doc) {
                    ps.app.activeDocument = doc;
                } else {
                    throw new Error(`找不到文档ID: ${targetDocId}`);
                }
            }

            const doc = ps.app.activeDocument;
            if (!doc) {
                throw new Error("没有活动文档");
            }

            const savePathEntry = await uxpapi.storage.localFileSystem.getEntryWithUrl(savePath);
            const extension = format.toLowerCase();
            const fileEntry = await savePathEntry.createEntry(`${fileName}.${extension}`, { overwrite: true });

            if (format.toLowerCase() === "psb") {
                await doc.saveAs.psb(fileEntry);
            } else {
                await doc.saveAs.psd(fileEntry);
            }

            return {
                success: true,
                docId: doc.id,
                docName: doc.name,
                path: `${savePath}/${fileName}.${extension}`,
            };
        },
        { commandName: "另存为文档" }
    );
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const mode: string = config.mode || "save";
    const savePath: string = config.savePath || "";
    const fileName: string = config.fileName || "untitled";
    const format: string = config.format || "psd";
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
            context.log(`[ps.document.save] 目标文档：当前激活文档 - ${doc.name} (${targetDocId})`);
        } else {
            if (!docId || docId <= 0) {
                throw new Error("请指定有效的文档ID");
            }
            targetDocId = docId;
            context.log(`[ps.document.save] 目标文档：指定文档ID - ${targetDocId}`);
        }

        if (mode === "save") {
            context.log("保存文档（save 模式）");
            const result = await saveDocument(targetDocId);

            const resultItem: NodeExecutionModel = {
                json: {
                    mode: "save",
                    ...result,
                    timestamp: new Date().toISOString(),
                },
            };

            return [[resultItem]];
        } else if (mode === "saveAs") {
            if (!savePath) {
                throw new Error("另存为模式需要指定保存路径");
            }

            context.log(`另存为文档: ${fileName}.${format}`);
            const result = await saveDocumentAs(savePath, fileName, format, targetDocId);

            const resultItem: NodeExecutionModel = {
                json: {
                    mode: "saveAs",
                    ...result,
                    fileName: fileName,
                    format: format,
                    timestamp: new Date().toISOString(),
                },
            };

            return [[resultItem]];
        }

        throw new Error("未知的保存模式: " + mode);
    } catch (error) {
        context.log("保存文档节点执行失败:", error);
        throw error;
    }
}
