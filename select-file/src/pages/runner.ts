import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};
    const mode: string = config.mode || "file";
    const outputFormat: string = config.outputFormat || "paths";
    const selectedFiles: string[] = config.selectedFiles || [];
    const folderPath: string = config.folderPath || "";

    // 如果没有选择文件，返回空数组
    if (selectedFiles.length === 0) {
        context.log("[select.file] 未选择任何文件，返回空数组");
        return [];
    }

    // 如果输出格式是 "expanded"，按文件展开输出
    if (outputFormat === "expanded") {
        // 每个文件输出一个独立的数据项，便于循环节点处理
        const resultItems: NodeExecutionModel[] = selectedFiles.map((filePath, index) => {
            const fileName = filePath.split(/[/\\]/).pop() || "";
            const extension = filePath.split(".").pop() || "";

            return {
                json: {
                    file: filePath,
                    filePath: filePath,
                    path: filePath,
                    name: fileName,
                    extension: extension,
                    index: index,
                    mode: mode,
                    folderPath: folderPath,
                    totalCount: selectedFiles.length,
                },
            };
        });

        context.log(`[select.file] 按文件展开输出，共 ${resultItems.length} 个文件`);
        return resultItems;
    }

    // 准备新选择的文件数据
    let newItem: NodeExecutionModel;

    if (outputFormat === "paths") {
        // 输出文件路径数组
        newItem = {
            json: {
                files: selectedFiles,
                mode: mode,
                folderPath: folderPath,
                count: selectedFiles.length,
            },
        };
    } else {
        // 输出文件对象数组
        const fileObjects = selectedFiles.map((filePath, index) => ({
            path: filePath,
            filePath: filePath,
            name: filePath.split(/[/\\]/).pop() || "",
            extension: filePath.split(".").pop() || "",
            index: index,
        }));

        newItem = {
            json: {
                files: fileObjects,
                mode: mode,
                folderPath: folderPath,
                count: selectedFiles.length,
            },
        };
    }

    // 返回：只返回新选择的数据
    return [newItem];
}
