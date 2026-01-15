# workflow-sdk 依赖切换说明

## 当前状态

所有节点现在使用 npm 包 `wiimoo-workflow-node-sdk`（版本 `^0.0.1`）。

## 切换到本地引用（用于调试）

如果需要切换到本地 `workflow-sdk` 进行调试，请按以下步骤操作：

### 方法 1：修改单个节点的 package.json

1. 打开对应节点的 `package.json` 文件
2. 找到 `dependencies` 中的 `wiimoo-workflow-node-sdk` 项
3. 将：
    ```json
    "wiimoo-workflow-node-sdk": "^0.0.1"
    ```
    改为：
    ```json
    "wiimoo-workflow-node-sdk": "file:../../workflow-sdk"
    ```
4. 运行 `yarn install` 或 `npm install` 重新安装依赖

### 方法 2：批量切换所有节点

使用以下命令批量替换所有节点的 package.json：

**Windows (PowerShell):**

```powershell
Get-ChildItem -Path . -Filter package.json -Recurse | ForEach-Object {
    (Get-Content $_.FullName) -replace '"wiimoo-workflow-node-sdk": "\^0\.0\.1"', '"wiimoo-workflow-node-sdk": "file:../../workflow-sdk"' | Set-Content $_.FullName
}
```

**Linux/Mac:**

```bash
find . -name "package.json" -type f -exec sed -i 's/"wiimoo-workflow-node-sdk": "\^0\.0\.1"/"wiimoo-workflow-node-sdk": "file:..\/..\/workflow-sdk"/g' {} \;
```

### 切换回 npm 包

将本地引用改回 npm 包：

**Windows (PowerShell):**

```powershell
Get-ChildItem -Path . -Filter package.json -Recurse | ForEach-Object {
    (Get-Content $_.FullName) -replace '"wiimoo-workflow-node-sdk": "file:../../workflow-sdk"', '"wiimoo-workflow-node-sdk": "^0.0.1"' | Set-Content $_.FullName
}
```

**Linux/Mac:**

```bash
find . -name "package.json" -type f -exec sed -i 's/"wiimoo-workflow-node-sdk": "file:..\/..\/workflow-sdk"/"wiimoo-workflow-node-sdk": "\^0\.0\.1"/g' {} \;
```

## 注意事项

-   切换后需要运行 `yarn install` 或 `npm install` 重新安装依赖
-   本地引用时，修改 `workflow-sdk` 的代码会立即生效（无需重新发布）
-   npm 包引用时，需要先发布新版本到 npm，然后更新版本号
