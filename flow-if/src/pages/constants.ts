// 常量定义（不依赖 SDK，可在独立调试时使用）

export const ConditionType = {
  simple: { label: "简单模式", value: "value" },
  expression: { label: "表达式", value: "expression" },
};

export type ConditionType = (typeof ConditionType)[keyof typeof ConditionType];

// 操作符选项
export const Operator = {
  equal: { label: "is equal to", value: "==" },
  notEqual: { label: "is not equal to", value: "!=" },
  gt: { label: "is greater than", value: ">" },
  ngt: { label: "is greater than or equal to", value: ">=" },
  lt: { label: "is less than", value: "<" },
  nlt: { label: "is less than or equal to", value: "<=" },
  include: { label: "include", value: "include" },
  startWith: { label: "start with", value: "startWith" },
  endWith: { label: "end with", value: "endWith" },
};

export type Operator = (typeof Operator)[keyof typeof Operator];

// 连接符选项
export const Connector = {
  AND: { label: "AND", value: " && " },
  OR: { label: "OR", value: " || " },
};
export type Connector = (typeof Connector)[keyof typeof Connector];

// param2 类型选项
export const Param2Type = {
  string: { label: "字符串", value: "string" },
  number: { label: "数字", value: "number" },
  date: { label: "日期", value: "date" },
  expression: { label: "表达式", value: "expression" }, // 保留用于内部处理，但不显示在UI中
};
export type Param2Type = (typeof Param2Type)[keyof typeof Param2Type];

// param2 格式选项（用于UI显示，不包含表达式）
export const Param2FormatType = {
  string: { label: "字符串", value: "string" },
  number: { label: "数字", value: "number" },
  date: { label: "日期", value: "date" },
};
export type Param2FormatType = (typeof Param2FormatType)[keyof typeof Param2FormatType];

