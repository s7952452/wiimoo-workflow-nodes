import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");
const uxpapi = require("uxp");

/**
 * 导入文件为图层
 * @param filePath 文件路径
 * @param docId 目标文档ID（可选，不指定则为当前活动文档）
 */
async function importAsLayer(filePath: string, docId?: number) {
    return await ps.core.executeAsModal(
        async () => {
            let targetDoc;
            if (docId) {
                targetDoc = ps.app.documents.find((d: any) => d.id === docId);
                if (!targetDoc) {
                    throw new Error(`找不到ID为 ${docId} 的文档`);
                }
                ps.app.activeDocument = targetDoc;
            } else {
                targetDoc = ps.app.activeDocument;
                if (!targetDoc) {
                    throw new Error("没有活动文档");
                }
            }

            // 1. 通过文件路径获取 entry
            const entry = await uxpapi.storage.localFileSystem.getEntryWithUrl(filePath);
            if (!entry || !entry.isFile) {
                throw new Error(`文件不存在: ${filePath}`);
            }

            // 2. 通过 entry 获取 token
            const token = await uxpapi.storage.localFileSystem.createSessionToken(entry);

            // 3. 使用 token 在 batchPlay 中操作文件
            const command = {
                _obj: "placeEvent",
                freeTransformCenterState: { _enum: "quadCenterState", _value: "QCSAverage" },
                null: { _kind: "local", _path: token },
                offset: {
                    _obj: "offset",
                    horizontal: { _unit: "distanceUnit", _value: 0.0 },
                    vertical: { _unit: "distanceUnit", _value: 0.0 },
                },
            };

            await ps.action.batchPlay([command], {});

            return { success: true, filePath, docId: targetDoc.id };
        },
        { commandName: "导入图层" }
    );
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const mode: string = config.mode || "input";
    const inputExpression: string = config.inputExpression || "";
    const filePath: string = config.filePath || "";
    const useActiveDocument: boolean = config.useActiveDocument ?? true;
    const docId: number = Number(config.docId) || 0;

    const results: NodeExecutionModel[] = [];

    try {
        if (mode === "manual") {
            if (!filePath) {
                throw new Error("手动模式需要指定文件路径");
            }
            context.log("导入图层（手动模式）:", filePath);
            const result = await importAsLayer(filePath, useActiveDocument ? undefined : docId);
            results.push({
                json: { filePath: filePath, success: true, result: result },
            });
        } else if (mode === "input") {
            if (!inputExpression || !inputExpression.trim()) {
                throw new Error("输入模式需要配置文件路径表达式，例如: $node('节点ID').json.files");
            }

            let pathValue: any;

            try {
                context.log(`[ps.layer.import] 开始解析表达式: ${inputExpression}`);
                pathValue = context.resolveValue?.(inputExpression);
                context.log(`[ps.layer.import] 表达式求值结果:`, pathValue);
                context.log(`[ps.layer.import] 结果类型:`, typeof pathValue);

                // 检查结果是否仍然是表达式字符串（说明解析失败）
                if (typeof pathValue === "string" && pathValue.trim().startsWith("{{") && pathValue.trim().endsWith("}}")) {
                    context.log(`[ps.layer.import] 表达式未被解析，返回了原始字符串: ${pathValue}`);
                    throw new Error(`表达式解析失败，请检查表达式语法是否正确: ${inputExpression}`);
                }
            } catch (error) {
                context.log(`[ps.layer.import] 表达式求值失败: ${inputExpression}`, error);
                throw error;
            }

            if (!pathValue) {
                context.log(`[ps.layer.import] 表达式 ${inputExpression} 的结果为空`);
                return results;
            }

            let filePaths: string[] = [];
            if (Array.isArray(pathValue)) {
                filePaths = pathValue
                    .map((file: any) => {
                        if (typeof file === "string") return file;
                        if (file?.json?.path) return file.json.path;
                        if (file?.json?.filePath) return file.json.filePath;
                        if (file?.path) return file.path;
                        if (file?.filePath) return file.filePath;
                        return null;
                    })
                    .filter((p) => p) as string[];
            } else if (typeof pathValue === "string") {
                filePaths = [pathValue];
            } else if (pathValue?.path) {
                filePaths = [pathValue.path];
            } else if (pathValue?.filePath) {
                filePaths = [pathValue.filePath];
            }

            if (filePaths.length === 0) {
                context.log(`无法从表达式结果提取文件路径:`, pathValue);
                return results;
            }

            for (const itemFilePath of filePaths) {
                context.log("导入图层（输入模式）:", itemFilePath);
                try {
                    const result = await importAsLayer(itemFilePath, useActiveDocument ? undefined : docId);
                    results.push({
                        json: { filePath: itemFilePath, success: true, result: result },
                    });
                } catch (error) {
                    context.log("导入图层失败:", itemFilePath, error);
                    results.push({
                        json: { filePath: itemFilePath, success: false, error: (error as Error).message },
                    });
                }
            }
        }
        context.log(`导入图层完成，成功 ${results.filter((r) => r.json.success).length} 个`);
        return results;
    } catch (error) {
        context.log("导入图层节点执行失败:", error);
        throw error;
    }
}
