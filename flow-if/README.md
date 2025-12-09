# If 判断节点

## 功能说明

If 判断节点是一个条件分支节点，可以根据输入数据执行条件判断，并根据判断结果路由到不同的输出端口。

## 配置选项

### 1. 条件类型

-   **表达式模式**: 支持复杂的 JavaScript 表达式
-   **简单比较模式**: 提供图形化界面进行简单的字段比较

### 2. 表达式模式

在表达式文本框中输入 JavaScript 表达式，使用 `{{ $input.field }}` 语法访问输入数据。

示例：

```javascript
{
    {
        $input.value > 10;
    }
}
{
    {
        $input.name === "test";
    }
}
{
    {
        $input.user.age >= 18 && $input.user.active;
    }
}
{
    {
        $input.items.length > 0;
    }
}
```

### 3. 简单比较模式

支持多个条件的组合判断，每个条件包含：

-   **比较字段**: 要比较的数据字段路径（支持点号分隔，如 `user.name`）
-   **比较操作**:
    -   `==` 等于
    -   `!=` 不等于
    -   `>` 大于
    -   `>=` 大于等于
    -   `<` 小于
    -   `<=` 小于等于
    -   `includes` 包含
    -   `startsWith` 以...开始
    -   `endsWith` 以...结束
-   **比较值**: 要比较的目标值

**多条件支持**:

-   可以添加多个条件
-   支持 AND (且) 和 OR (或) 连接符
-   可以动态添加和删除条件

## 输出端口

-   **是 (yes)**: 条件为真时执行
-   **否 (no)**: 条件为假时执行

## 数据传递

节点遵循与 n8n 一致的 items 结构：

```
items: Array<{
  json: any,
  binary?: Record<string, any>
}>
```

节点会保留输入 items，并在输出数据中追加本节点的判断结果：

```javascript
{
  result: true/false,            // 最终判断结果（各模式定义见下）
  items,                         // 原样传递的输入 items
  perItem?: boolean[],           // each/all 模式下每个 item 的判断结果
  condition: "...",              // 使用的条件（描述或表达式）
  outputPort: "yes"/"no"         // 选择的输出端口
}
```

## 运行模式（与 n8n 语义一致）

-   run once for each item（each）：对 `items` 中的每个 `item.json` 单独计算。`result` 取最后一个 item 的结果（可按需扩展策略），`perItem` 给出每个 item 的布尔数组。
-   run once for all items（all）：对所有 items 进行一次整体判断：
    -   简单条件模式：先逐 item 计算单个结果，再按连接符 AND/OR 聚合为 `result`。
    -   表达式模式：为每个 item 计算表达式，`result` 取最后一个（可扩展）。

## 上下文取值约定

-   仅当字段或比较值形如 `$.input.xxx` 时，从当前 item 的 `json` 中按 `xxx` 路径取值。
-   其他情况均视为字面量（原样字符串/数值）。

## 使用示例

### 示例 1: 数值比较

-   条件: `{{ $input.value > 10 }}`
-   当输入数据的 `value` 字段大于 10 时，执行"是"分支

### 示例 2: 字符串比较

-   条件: `{{ $input.status === 'active' }}`
-   当输入数据的 `status` 字段等于 'active' 时，执行"是"分支

### 示例 3: 复杂条件

-   条件: `{{ $input.user.age >= 18 && $input.user.verified }}`
-   当用户年龄大于等于 18 且已验证时，执行"是"分支

### 示例 4: 多条件组合

使用简单比较模式：

-   条件 1: `value > 10`
-   条件 2: `name === 'test'`
-   连接符: AND
-   当 value 大于 10 且 name 等于 'test' 时，执行"是"分支

### 示例 5: OR 条件

使用简单比较模式：

-   条件 1: `status === 'active'`
-   条件 2: `status === 'pending'`
-   连接符: OR
-   当 status 为 'active' 或 'pending' 时，执行"是"分支

## 注意事项

1. 表达式中的变量引用必须使用 `{{ $input.field }}` 格式
2. 支持嵌套对象访问，如 `{{ $input.user.profile.name }}`
3. 支持数组索引访问，如 `{{ $input.items[0].value }}`
4. 表达式执行在安全环境中进行，无法访问全局变量
5. 如果表达式执行出错，节点会抛出错误并停止工作流执行

