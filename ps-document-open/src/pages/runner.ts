import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");
const uxpapi = require("uxp");

function normalizePath(filePath: string): string {
    // 简单的路径规范化（如果需要更复杂的处理，可以扩展）
    return filePath.replace(/\\/g, "/");
}

async function importFileByPath(filePath: string) {
    let fileEntry = normalizePath(filePath);
    return ps.core.executeAsModal(
        async () => {
            try {
                let entry = await uxpapi.storage.localFileSystem.getEntryWithUrl(fileEntry);
                if (!entry.isEntry) {
                    throw new Error("无效的文件路径");
                }
                if (entry.isFile) {
                    return await ps.app.open(entry);
                } else {
                    throw new Error("文件夹不支持导入，请选择文件");
                }
            } catch (error) {
                throw error;
            }
        },
        { commandName: "importAsDocument" }
    );
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const mode: string = config.mode || "input";

    const results: NodeExecutionModel[] = [];

    try {
        if (mode === "manual") {
            const filePath = context.resolveValue?.(config.filePath) as string;

            if (!filePath) {
                throw new Error("手动模式需要指定文件路径");
            }

            context.log(`打开文档（手动模式）: ${filePath}`);
            const doc = await importFileByPath(filePath);
            results.push({
                json: {
                    filePath: filePath,
                    success: true,
                    document: {
                        id: doc?.id,
                        name: doc?.name,
                    },
                },
            });
        } else if (mode === "input") {
            const inputExpression = config.inputExpression || "";

            if (!inputExpression || !inputExpression.trim()) {
                throw new Error("输入模式需要配置文件路径表达式，例如: {{ $json.path }} 或 {{ $json.files }}");
            }

            let pathValue: any;

            try {
                pathValue = context.resolveValue?.(inputExpression);
                context.log(`[ps.document.open] 表达式解析结果:`, pathValue);
            } catch (error) {
                context.log(`表达式解析失败: ${inputExpression}`, error);
                throw error;
            }

            if (!pathValue) {
                context.log(`表达式 ${inputExpression} 的结果为空`);
                return [];
            }

            let filePaths: string[] = [];

            if (Array.isArray(pathValue)) {
                filePaths = pathValue
                    .map((file: any) => {
                        if (typeof file === "string") return file;
                        if (file?.json?.path) return file.json.path;
                        if (file?.json?.filePath) return file.json.filePath;
                        if (file?.json?.files) {
                            return file.json.files;
                        }
                        if (file?.path) return file.path;
                        if (file?.filePath) return file.filePath;
                        return null;
                    })
                    .flat()
                    .filter((p: any) => p) as string[];
            } else if (typeof pathValue === "string") {
                filePaths = [pathValue];
            } else if (pathValue?.json?.files) {
                filePaths = Array.isArray(pathValue.json.files) ? pathValue.json.files : [pathValue.json.files];
            } else if (pathValue?.json?.path) {
                filePaths = [pathValue.json.path];
            } else if (pathValue?.json?.filePath) {
                filePaths = [pathValue.json.filePath];
            } else if (pathValue?.path) {
                filePaths = [pathValue.path];
            } else if (pathValue?.filePath) {
                filePaths = [pathValue.filePath];
            }

            if (filePaths.length === 0) {
                context.log(`无法从表达式结果提取文件路径:`, pathValue);
                return [];
            }

            context.log(`找到 ${filePaths.length} 个文件路径，开始批量打开`);

            for (const itemFilePath of filePaths) {
                context.log(`打开文档（输入模式）: ${itemFilePath}`);
                try {
                    const doc = await importFileByPath(itemFilePath);
                    results.push({
                        json: {
                            filePath: itemFilePath,
                            success: true,
                            document: {
                                id: doc?.id,
                                name: doc?.name,
                            },
                        },
                    });
                } catch (error) {
                    context.log(`打开文档失败: ${itemFilePath}`, error);
                    results.push({
                        json: {
                            filePath: itemFilePath,
                            success: false,
                            error: (error as Error).message,
                        },
                    });
                }
            }
        }

        const successCount = results.filter((r) => r.json.success).length;
        context.log(`打开文档完成，成功 ${successCount}/${results.length} 个，输入数据: ${items.length} 项`);

        return results;
    } catch (error) {
        context.log("打开文档节点执行失败:", error);
        throw error;
    }
}
