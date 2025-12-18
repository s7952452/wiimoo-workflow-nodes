import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";
import * as XLSX from "xlsx";

/**
 * 读取 Excel 文件并转换为标准工作流数据格式
 */
export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][]> {
    // 立即输出日志，确认函数被调用
    console.log("[Read Excel Runner] execute 函数被调用");
    context.log("[Read Excel Runner] execute 函数被调用");

    const inputItems = context.getInputData();
    const node = context.getNode() as { config?: Record<string, any> };
    const config = node.config || {};

    console.log("[Read Excel Runner] 节点对象:", node);
    console.log("[Read Excel Runner] 原始配置:", config);
    context.log("[Read Excel Runner] 节点对象:", JSON.stringify(node, null, 2));
    context.log("[Read Excel Runner] 原始配置:", JSON.stringify(config, null, 2));

    // 从配置中获取参数
    const fileMode = config.fileMode || "select"; // select: 选择文件, input: 输入路径
    const selectedFilePath = config.selectedFilePath || "";
    const filePathTemplate = config.filePath || "";
    const sheetMode = config.sheetMode || "all"; // all: 全部工作表, selected: 指定工作表
    const sheetNamesStr = config.sheetNames || ""; // 多个工作表名称用逗号分隔
    const headerRow = config.headerRow !== undefined && config.headerRow !== null ? parseInt(config.headerRow, 10) : 1; // 表头行号，从1开始，0表示没有表头
    const outputFormat = config.outputFormat || "rows"; // rows: 按行输出, columns: 按列输出

    console.log("[Read Excel Runner] 开始读取 Excel 文件");
    console.log("[Read Excel Runner] 完整配置:", JSON.stringify(config, null, 2));
    console.log("[Read Excel Runner] 解析后的参数:", { fileMode, selectedFilePath, filePathTemplate, sheetMode, sheetNamesStr, headerRow, outputFormat });

    context.log("[Read Excel] 开始读取 Excel 文件");
    context.log("[Read Excel] 完整配置:", JSON.stringify(config, null, 2));
    context.log("[Read Excel] 解析后的参数:", { fileMode, selectedFilePath, filePathTemplate, sheetMode, sheetNamesStr, headerRow, outputFormat });

    // 获取文件路径
    let filePath: string = "";

    if (fileMode === "select") {
        // 选择文件模式：优先使用选择的文件路径
        filePath = selectedFilePath;

        // 如果选择的文件路径为空，尝试从输入数据中获取（兼容上游节点传入的文件路径）
        if (!filePath && inputItems.length > 0 && inputItems[0].json) {
            const firstItem = inputItems[0];
            // 尝试常见的文件路径字段
            filePath = firstItem.json.filePath || firstItem.json.file || firstItem.json.path || "";
            context.log("[Read Excel] 从输入数据获取文件路径:", filePath);
        }
    } else {
        // 输入路径模式：从配置或输入数据中获取
        if (inputItems.length > 0) {
            // 从输入数据中解析文件路径（支持表达式，如 {{$json.filePath}}）
            filePath = context.resolveValue<string>(filePathTemplate, 0) || "";

            // 如果配置中没有文件路径，尝试从输入数据中获取
            if (!filePath && inputItems[0].json) {
                const firstItem = inputItems[0];
                // 尝试常见的文件路径字段
                filePath = firstItem.json.filePath || firstItem.json.file || firstItem.json.path || "";
            }
        } else {
            // 没有输入数据时，直接解析配置中的文件路径
            filePath = context.resolveValue<string>(filePathTemplate, 0) || "";
        }
    }

    if (!filePath) {
        context.log("[Read Excel] 错误: 未指定文件路径");
        context.log("[Read Excel] 当前配置:", JSON.stringify(config, null, 2));
        throw new Error("未指定 Excel 文件路径。请选择文件或配置 filePath 参数。");
    }

    context.log("[Read Excel] 读取文件:", filePath);

    try {
        // 在 UXP 环境中，使用 UXP 文件系统 API 读取文件
        // 参考 FileUtil.ts 和 DocumentUtil.ts：使用 getEntryWithUrl 通过路径获取 Entry
        const uxpapi = require("uxp");
        const localFileSystem = uxpapi.storage.localFileSystem;

        context.log("[Read Excel] 使用 UXP 文件系统 API 读取文件");

        let workbook: XLSX.WorkBook;
        let fileBuffer: Buffer;

        try {
            // 尝试使用 XLSX.readFile（可能在 Node.js 环境中工作）
            context.log("[Read Excel] 尝试使用 XLSX.readFile");
            workbook = XLSX.readFile(filePath, {
                cellDates: false,
                cellNF: false,
                cellText: false,
            });
            context.log("[Read Excel] 使用 XLSX.readFile 成功");
        } catch (readFileError: any) {
            context.log("[Read Excel] XLSX.readFile 失败，使用 UXP API 读取文件:", readFileError.message);

            // 在 UXP 环境中，通过 getEntryWithUrl 获取文件 Entry，然后读取文件内容
            // 参考 FileUtil.ts 和 DocumentUtil.ts 的实现方式
            try {
                // 规范化文件路径（参考 FileUtil.ts 使用 Path.normalize）
                // 注意：在节点环境中可能没有 Path 模块，直接使用路径
                const normalizedPath = filePath.replace(/\\/g, "/");

                context.log("[Read Excel] 通过路径获取文件 Entry:", normalizedPath);

                // 通过文件路径获取文件 Entry（参考 FileUtil.ts:98 和 DocumentUtil.ts:20）
                const fileEntry = await localFileSystem.getEntryWithUrl(normalizedPath);

                if (!fileEntry || !fileEntry.isFile) {
                    throw new Error(`文件不存在或不是文件: ${filePath}`);
                }

                context.log("[Read Excel] 文件 Entry 获取成功，开始读取文件内容");

                // 读取文件内容（参考 nodeInstaller.ts:139-141，使用 binary 格式读取二进制文件）
                const fileData = await fileEntry.read({
                    format: uxpapi.storage.formats.binary,
                });

                context.log("[Read Excel] 文件数据读取成功，类型:", typeof fileData, "constructor:", fileData?.constructor?.name);

                // 在 UXP 环境中没有 Buffer，直接使用 ArrayBuffer 或 Uint8Array
                // XLSX.read 支持 ArrayBuffer 和 Uint8Array
                let dataForXlsx: ArrayBuffer | Uint8Array;

                if (fileData instanceof ArrayBuffer) {
                    dataForXlsx = fileData;
                    context.log("[Read Excel] 文件数据是 ArrayBuffer，大小:", dataForXlsx.byteLength, "bytes");
                } else if (fileData instanceof Uint8Array) {
                    dataForXlsx = fileData;
                    context.log("[Read Excel] 文件数据是 Uint8Array，大小:", dataForXlsx.length, "bytes");
                } else if (typeof fileData === "string") {
                    // 如果是字符串，需要转换为二进制数据
                    // UXP 环境中没有 TextEncoder，使用手动转换
                    // 将字符串的每个字符转换为字节
                    const uint8Array = new Uint8Array(fileData.length);
                    for (let i = 0; i < fileData.length; i++) {
                        uint8Array[i] = fileData.charCodeAt(i) & 0xff; // 只取低8位
                    }
                    dataForXlsx = uint8Array;
                    context.log("[Read Excel] 文件数据是字符串，转换为 Uint8Array，大小:", dataForXlsx.length, "bytes");
                } else {
                    // 尝试转换为 ArrayBuffer
                    if (fileData && typeof (fileData as any).buffer === "object") {
                        dataForXlsx = (fileData as any).buffer;
                    } else {
                        throw new Error(`无法处理文件数据类型: ${typeof fileData}`);
                    }
                }

                // 使用 XLSX.read 解析数据
                // XLSX.read 支持 ArrayBuffer 和 Uint8Array
                // 对于 ArrayBuffer，使用 type: "array"
                // 对于 Uint8Array，也使用 type: "array"（XLSX 会自动处理）
                workbook = XLSX.read(dataForXlsx, {
                    type: "array",
                    cellDates: false,
                    cellNF: false,
                    cellText: false,
                });

                context.log("[Read Excel] 使用 UXP API 成功读取并解析文件");
            } catch (uxpError: any) {
                context.log("[Read Excel] UXP API 读取失败:", uxpError.message);
                context.log("[Read Excel] 错误堆栈:", uxpError.stack);
                throw new Error(`在 UXP 环境中读取文件失败: ${uxpError.message}。文件路径: ${filePath}`);
            }
        }

        // 确定要读取的工作表
        let sheetsToRead: string[] = [];

        if (sheetMode === "all") {
            // 读取全部工作表
            sheetsToRead = workbook.SheetNames;
            context.log("[Read Excel] 读取全部工作表:", sheetsToRead.join(", "));
        } else {
            // 读取指定的工作表
            if (sheetNamesStr) {
                sheetsToRead = sheetNamesStr
                    .split(",")
                    .map((name) => name.trim())
                    .filter((name) => name);
            }

            // 如果未指定或为空，读取第一个工作表
            if (sheetsToRead.length === 0) {
                sheetsToRead = [workbook.SheetNames[0]];
                context.log("[Read Excel] 未指定工作表，使用第一个:", sheetsToRead[0]);
            } else {
                // 验证工作表是否存在
                const invalidSheets = sheetsToRead.filter((name) => !workbook.SheetNames.includes(name));
                if (invalidSheets.length > 0) {
                    throw new Error(`工作表不存在: ${invalidSheets.join(", ")}。可用工作表: ${workbook.SheetNames.join(", ")}`);
                }
                context.log("[Read Excel] 读取指定工作表:", sheetsToRead.join(", "));
            }
        }

        // 处理所有工作表的数据
        const allProcessedData: any[] = [];
        const sheetDataMap: Record<string, any[]> = {};

        for (const sheetName of sheetsToRead) {
            const worksheet = workbook.Sheets[sheetName];
            if (!worksheet) {
                context.log("[Read Excel] 警告: 工作表不存在，跳过:", sheetName);
                continue;
            }

            context.log("[Read Excel] 处理工作表:", sheetName);

            // 读取工作表数据
            let jsonData: any[];

            if (headerRow > 0) {
                // 有表头行：读取为数组格式，然后提取表头
                // 先读取整个工作表为数组格式
                const allData = XLSX.utils.sheet_to_json(worksheet, {
                    header: 1, // 返回数组格式
                    defval: "",
                    raw: false,
                    dateNF: "yyyy-mm-dd",
                }) as any[][];

                if (allData.length === 0) {
                    jsonData = [];
                } else {
                    // 提取表头（headerRow 从1开始，数组索引从0开始）
                    const headerRowIndex = headerRow - 1;
                    if (headerRowIndex >= allData.length) {
                        context.log("[Read Excel] 警告: 表头行号超出范围，使用第一行作为表头");
                        jsonData = [];
                    } else {
                        const headers = (allData[headerRowIndex] || []).map((h: any) => (h || "").toString().trim());

                        // 提取数据行（从表头行之后开始）
                        const dataRows = allData.slice(headerRowIndex + 1);

                        // 将数组格式转换为对象格式
                        jsonData = dataRows.map((row: any[], index: number) => {
                            const rowObj: any = {
                                _sheetName: sheetName,
                                _rowIndex: index + headerRow + 1, // Excel 行号从1开始
                            };
                            headers.forEach((header, colIndex) => {
                                const cleanHeader = header || `列${colIndex + 1}`;
                                rowObj[cleanHeader] = row[colIndex] !== undefined && row[colIndex] !== null ? row[colIndex] : "";
                            });
                            return rowObj;
                        });
                    }
                }
            } else {
                // 没有表头，直接使用对象格式（xlsx 会自动生成列名如 A, B, C...）
                jsonData = XLSX.utils.sheet_to_json(worksheet, {
                    defval: "",
                    raw: false,
                    dateNF: "yyyy-mm-dd",
                }) as any[];

                jsonData = jsonData.map((row: any, index: number) => {
                    return { ...row, _sheetName: sheetName, _rowIndex: index + 1 };
                });
            }

            context.log("[Read Excel] 工作表", sheetName, "读取到", jsonData.length, "行数据");

            if (jsonData.length === 0) {
                context.log("[Read Excel] 警告: 工作表", sheetName, "为空");
                sheetDataMap[sheetName] = [];
                continue;
            }

            sheetDataMap[sheetName] = jsonData;

            allProcessedData.push(...jsonData);
        }

        context.log("[Read Excel] 总共处理", allProcessedData.length, "行数据");

        // 根据输出格式返回数据
        if (outputFormat === "columns") {
            // 按列输出：每列数据作为一个独立的数据项
            return processColumnsOutput(filePath, sheetDataMap, context);
        } else if (outputFormat === "single") {
            // 整体输出：所有数据作为一个数据项
            const result: NodeExecutionModel = {
                json: {
                    filePath,
                    _totalRows: allProcessedData.length,
                    _totalSheets: Object.keys(sheetDataMap).length,
                    _sheetNames: Object.keys(sheetDataMap),
                    data: allProcessedData, // 所有行数据
                    sheets: sheetDataMap, // 按工作表分组的数据
                },
            };

            context.log("[Read Excel] 输出 1 条数据项（整体输出），包含", allProcessedData.length, "行数据");
            return [[result]];
        } else {
            // 按行输出：每行数据作为一个独立的数据项
            const results: NodeExecutionModel[] = allProcessedData.map((rowData) => ({
                json: {
                    filePath,
                    ...rowData, // 展开行数据
                },
            }));

            context.log("[Read Excel] 输出", results.length, "条数据项（按行）");
            return [results];
        }
    } catch (error: any) {
        context.log("[Read Excel] 读取失败:", error.message);
        context.log("[Read Excel] 错误堆栈:", error.stack);
        throw new Error(`读取 Excel 文件失败: ${error.message}`);
    }
}

/**
 * 处理按列输出
 */
function processColumnsOutput(filePath: string, sheetDataMap: Record<string, any[]>, context: ExecuteFunctions): NodeExecutionModel[][] {
    const results: NodeExecutionModel[] = [];

    // 遍历每个工作表
    for (const [sheetName, rows] of Object.entries(sheetDataMap)) {
        if (rows.length === 0) {
            continue;
        }

        // 获取所有列名（排除内部字段）
        const allColumns = new Set<string>();
        rows.forEach((row) => {
            Object.keys(row).forEach((key) => {
                if (key !== "_sheetName" && key !== "_rowIndex") {
                    allColumns.add(key);
                }
            });
        });

        const columns = Array.from(allColumns);
        context.log("[Read Excel] 工作表", sheetName, "有", columns.length, "列");

        // 为每一列创建一个数据项
        columns.forEach((columnName) => {
            const columnData = rows.map((row) => row[columnName]);

            results.push({
                json: {
                    filePath,
                    _sheetName: sheetName,
                    _columnName: columnName,
                    _columnIndex: columns.indexOf(columnName) + 1,
                    _rowCount: columnData.length,
                    data: columnData,
                },
            });
        });
    }

    context.log("[Read Excel] 输出", results.length, "条数据项（按列）");
    return [results];
}
