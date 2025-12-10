import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

function simpleMatch(conditions: Record<string, any>, item: any): boolean {
    for (const [key, value] of Object.entries(conditions)) {
        const itemValue = item.json?.[key];
        if (itemValue != value) {
            return false;
        }
    }
    return true;
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const mode: string = config.mode || "simple";
    const conditions: string = config.conditions || "";
    const expression: string = config.expression || "";

    if (!conditions && !expression) {
        context.log("[data.filter] 未配置过滤条件，返回所有数据");
        return items;
    }

    try {
        let results: NodeExecutionModel[] = [];

        if (mode === "simple" && conditions) {
            const parsedConditions: Record<string, any> = {};
            conditions.split(",").forEach((pair) => {
                const [key, value] = pair.split("=").map((s) => s.trim());
                if (key && value) {
                    if (value === "true") {
                        parsedConditions[key] = true;
                    } else if (value === "false") {
                        parsedConditions[key] = false;
                    } else if (!isNaN(Number(value))) {
                        parsedConditions[key] = Number(value);
                    } else {
                        parsedConditions[key] = value;
                    }
                }
            });

            context.log("[data.filter] 简单匹配模式 - 条件:", parsedConditions);

            results = items.filter((item, index) => {
                const matched = simpleMatch(parsedConditions, item);
                if (!matched) {
                    context.log("[data.filter] 跳过数据项（条件不匹配）");
                }
                return matched;
            });
        } else if (mode === "expression" && expression) {
            context.log("[data.filter] 表达式模式 - 表达式:", expression);

            results = items.filter((item, index) => {
                try {
                    const matched = context.evaluateCondition?.(expression, index) ?? false;
                    if (!matched) {
                        context.log("[data.filter] 跳过数据项（表达式不满足）");
                    }
                    return matched;
                } catch (error: any) {
                    context.log(`[data.filter] 表达式求值失败: ${expression}`, error);
                    return false;
                }
            });
        }

        context.log(`[data.filter] 输入: ${items.length} 项, 输出: ${results.length} 项`);
        return results;
    } catch (error) {
        context.log("[data.filter] 过滤失败:", error);
        throw error;
    }
}
