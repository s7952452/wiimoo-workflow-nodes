import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");
const uxpapi = require("uxp");

// 内联 ImageFormat 常量
const ImageFormat = {
    PNG: { value: "PNG" },
    JPG: { value: "JPG" },
    PSD: { value: "PSD" },
};

async function exportDoc(exportPath: string, fileName: string, format: string, saveOption: any = {}) {
    return await ps.core.executeAsModal(
        async () => {
            const doc = ps.app.activeDocument;
            if (!doc) {
                throw new Error("没有活动文档");
            }

            const exportPathEntry = await uxpapi.storage.localFileSystem.getEntryWithUrl(exportPath);

            switch (format) {
                case ImageFormat.PNG.value:
                    const pngEntry = await exportPathEntry.createEntry(fileName + ".png", { overwrite: true });
                    return await doc.saveAs.png(pngEntry, saveOption);
                case ImageFormat.JPG.value:
                    const jpgEntry = await exportPathEntry.createEntry(fileName + ".jpg", { overwrite: true });
                    return await doc.saveAs.jpg(jpgEntry, saveOption);
                case ImageFormat.PSD.value:
                    const psdEntry = await exportPathEntry.createEntry(fileName + ".psd", { overwrite: true });
                    return await doc.saveAs.psd(psdEntry, saveOption);
                default:
                    throw new Error("不支持的格式: " + format);
            }
        },
        { commandName: "导出文档" }
    );
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const exportPath: string = config.exportPath || "";
    const fileName: string = config.fileName || "untitled";
    const format: string = config.format || ImageFormat.PNG.value;
    const useActiveDocument: boolean = config.useActiveDocument ?? true;
    const fileNameMode: string = config.fileNameMode || "manual";
    const fileNameExpression: string = config.fileNameExpression || "";

    const saveOptions: any = {};

    if (format === ImageFormat.JPG.value) {
        saveOptions.quality = config.jpgQuality || 8;
    }

    if (format === ImageFormat.PNG.value) {
        saveOptions.compression = config.pngCompression || 6;
    }

    if (!exportPath) {
        throw new Error("请指定导出路径");
    }

    try {
        let finalFileName: string = fileName || "untitled";

        if (fileNameMode === "expression") {
            if (!fileNameExpression || !fileNameExpression.trim()) {
                throw new Error("表达式模式需要配置文件名表达式");
            }

            let nameValue: any;
            try {
                nameValue = context.resolveValue?.(fileNameExpression);
                context.log("[ps.document.export] 文件名表达式结果:", nameValue);
            } catch (error) {
                context.log(`文件名表达式解析失败: ${fileNameExpression}`, error);
                throw error;
            }

            if (nameValue === undefined || nameValue === null || String(nameValue).trim() === "") {
                throw new Error(`文件名表达式结果无效: ${nameValue}`);
            }

            finalFileName = String(nameValue).trim();
        }

        context.log(`导出文档: ${finalFileName}.${format.toLowerCase()}`);
        await exportDoc(exportPath, finalFileName, format, saveOptions);

        return [
            {
                json: {
                    exportPath: exportPath,
                    fileName: finalFileName,
                    format: format,
                    fullPath: `${exportPath}/${finalFileName}.${format.toLowerCase()}`,
                    success: true,
                },
            },
        ];
    } catch (error) {
        context.log("导出文档节点执行失败:", error);
        throw error;
    }
}
