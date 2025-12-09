import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";
import { ConditionType, Connector } from "./constants";

// 检查是否为表达式（包含 {{ }}）
function isExpression(value: any): boolean {
  if (typeof value !== "string") return false;
  return value.includes("{{") && value.includes("}}");
}

// If 判断节点执行函数
export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][]> {
  try {
    const node = context.getNode() as { config?: Record<string, any> };
    const config = node.config || {};
    const inputItems = context.getInputData();

    // 如果没有输入，返回空数组
    if (!inputItems || inputItems.length === 0) {
      context.log("[If Node] 无输入数据，返回空数组");
      return [[], []];
    }

    // 生成简单比较的表达式模板
    // 简单模式：将用户输入的 param1、operator、param2 组合成表达式模板
    // 例如：param1="{{$json.a}}", operator="===", param2="\"a1\""
    // 生成：{{$json.a}} === "a1"
    const buildExpressionTemplate = () => {
      if (config.conditionType !== ConditionType.simple.value) return "";

      const buildOne = (param1: any, operator: string, param2: any, param2Type?: string): string => {
        // param1 和 param2 可能包含 {{ }}（用户输入）或直接是字面量
        // param1：如果包含 {{ }}，保持不变；如果不包含，视为表达式变量（保持原样）
        let processedParam1 = param1;

        // param2：根据 param2Type 处理不同类型
        let processedParam2 = param2;

        // 如果 param2 包含 {{ }}，视为表达式，直接使用（不处理类型）
        if (isExpression(param2)) {
          processedParam2 = param2;
        } else {
          // 不包含 {{ }}，根据类型处理
          const type = param2Type || "string";

          if (type === "expression") {
            // 表达式类型：直接使用，不做任何处理
            processedParam2 = param2;
          } else if (type === "string") {
            // 字符串类型：自动加引号
            const trimmed = param2.trim();
            // 检查是否已经是带引号的字符串（以 " 或 ' 开头和结尾）
            if (!(trimmed.startsWith('"') && trimmed.endsWith('"')) && !(trimmed.startsWith("'") && trimmed.endsWith("'"))) {
              // 使用 JSON.stringify 确保正确转义
              processedParam2 = JSON.stringify(param2);
            }
          } else if (type === "number") {
            // 数字类型：尝试转换为数字，如果失败则使用原始值（可能是表达式变量）
            const numValue = Number(param2);
            if (!isNaN(numValue) && isFinite(numValue)) {
              processedParam2 = String(numValue);
            } else {
              // 转换失败，可能是变量名或其他，保持原样
              processedParam2 = param2;
            }
          } else if (type === "date") {
            // 日期类型：转换为 new Date() 调用
            // 如果 param2 是日期字符串或时间戳，包装为 new Date(...)
            // 这里假设 param2 是日期字符串，需要根据实际情况调整
            processedParam2 = `new Date(${JSON.stringify(param2)})`;
          } else {
            // 默认：保持原样
            processedParam2 = param2;
          }
        }

        // 处理特殊操作符（需要调用方法）
        if (operator === "include") {
          return `${processedParam1}.includes(${processedParam2})`;
        } else if (operator === "startWith") {
          return `${processedParam1}.startsWith(${processedParam2})`;
        } else if (operator === "endWith") {
          return `${processedParam1}.endsWith(${processedParam2})`;
        }

        // 将 == 转换为 ===，!= 转换为 !==（推荐使用严格相等）
        let processedOperator = operator;
        if (operator === "==") {
          processedOperator = "===";
        } else if (operator === "!=") {
          processedOperator = "!==";
        }

        return `${processedParam1} ${processedOperator} ${processedParam2}`;
      };

      const parts = config.simpleConditions
        .filter((c: any) => c.param1 && c.operator && c.param2 !== undefined)
        .map((c: any) => buildOne(c.param1, c.operator, c.param2, c.param2Type))
        .filter(Boolean);

      if (parts.length === 0) return "";
      if (parts.length === 1) return parts[0];
      return parts.join(
        config.simpleConditions[config.simpleConditions.length - 1].lastConditionConnector === Connector.AND.value
          ? Connector.AND.value
          : Connector.OR.value
      );
    };

    let expressionTemplate: string;
    if (config.conditionType === ConditionType.simple.value) {
      // 简单模式：组合表达式模板（包含 {{ }} 变量）
      expressionTemplate = buildExpressionTemplate();
    } else {
      // 表达式模式：用户直接输入的表达式（可能包含 {{ }}）
      expressionTemplate = config.expression || "";
    }

    // 统一的条件判断函数
    const conditionFunction = (item: NodeExecutionModel, itemIndex: number) => {
      if (!expressionTemplate || expressionTemplate.trim() === "") {
        context.log("[If Node] 无表达式，返回 false");
        return false;
      }

      context.log("[If Node] 表达式模板 =", expressionTemplate);

      // 使用主流程提供的统一 API，自动处理两种表达式格式
      if (!context.evaluateCondition) {
        context.log("[If Node] evaluateCondition 方法不可用，返回 false");
        return false;
      }

      const result = context.evaluateCondition(expressionTemplate, itemIndex);

      context.log("[If Node] 表达式结果 =", result);
      return result;
    };

    let trueData: NodeExecutionModel[] = [];
    let falseData: NodeExecutionModel[] = [];

    for (let i = 0; i < inputItems.length; i++) {
      const item = inputItems[i];
      const conditionResult = conditionFunction(item, i);
      if (conditionResult) {
        trueData.push(item);
      } else {
        falseData.push(item);
      }
    }

    // 返回多端口输出：True 端口和 False 端口
    return [trueData, falseData];
  } catch (e) {
    context.log("[If Node] 执行出错:", e);
    throw e;
  }
}

