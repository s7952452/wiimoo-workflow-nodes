import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";
import { NodeExecutionHelpers, RunMode } from "wiimoo-workflow-node-sdk";

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    try {
        const node = context.getNode();
        const config = (node as any).config || {};
        const raw: string = config.code || "";
        const normalized = raw.replace(/\uFEFF/g, "").replace(/\r\n?/g, "\n");
        const runMode = config.runMode || RunMode.All.value;

        const items = context.getInputData();
        const util = (context as any).util;
        const helpers = NodeExecutionHelpers;

        // 根据运行模式处理数据
        const result = await helpers.processByMode(
            items,
            runMode,
            // 逐项处理函数：对每个 item 单独执行用户代码
            async (item, index) => {
                // 替换代码中的所有 {{ }} 表达式
                const processedCode = context.replaceExpressions?.(normalized, index) || normalized;

                // 获取执行上下文（主流程创建，包含 $json, $item, $node 等变量）
                const dataContext = context.getDataContext?.(index) || {};

                // 将主流程创建的变量和工具函数合并到执行上下文
                const fn = new Function(...Object.keys(dataContext), "ctx", "RunMode", "util", "helpers", `"use strict";\n${processedCode}\n`);

                const ret = await fn(...Object.values(dataContext), context, RunMode, util, helpers);

                // 如果用户代码没有返回值，返回原始数据
                if (ret === undefined || ret === null) {
                    return item.json;
                }

                return ret;
            },
            // 整体处理函数：将所有 items 一起传给用户代码
            async (items) => {
                // 替换代码中的所有 {{ }} 表达式（使用第一项的数据）
                const processedCode = context.replaceExpressions?.(normalized, 0) || normalized;

                // 获取执行上下文（主流程创建，包含 $json, $item, $node 等变量）
                const dataContext = context.getDataContext?.(0) || {};

                // 将主流程创建的变量和工具函数合并到执行上下文
                const fn = new Function(...Object.keys(dataContext), "ctx", "RunMode", "util", "helpers", `"use strict";\n${processedCode}\n`);

                const ret = await fn(...Object.values(dataContext), context, RunMode, util, helpers);

                // 如果用户代码没有返回值，透传输入数据
                if (ret === undefined || ret === null) {
                    // 将 $items 的每个 item 的 json 属性赋值给 ret
                    return (dataContext.$items || []).map((item: any) => item.json);
                }

                return ret;
            }
        );

        // 确保返回正确格式的数据
        return [helpers.createItems(Array.isArray(result) ? result : [result])];
    } catch (e) {
        context.log(`[code.js] 执行失败:`, e);
        throw e;
    }
}
