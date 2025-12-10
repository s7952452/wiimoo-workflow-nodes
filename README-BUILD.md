# 批量编译所有节点

## 使用方法

### Windows (批处理脚本)
```bash
# 开发环境编译（默认）
build-all.bat

# 或指定环境
build-all.bat dev
build-all.bat uat
build-all.bat prod
```

### Windows (PowerShell)
```powershell
# 开发环境编译（默认）
.\build-all.ps1

# 或指定环境
.\build-all.ps1 dev
.\build-all.ps1 uat
.\build-all.ps1 prod
```

### Linux/Mac (Bash)
```bash
# 添加执行权限（首次使用）
chmod +x build-all.sh

# 开发环境编译（默认）
./build-all.sh

# 或指定环境
./build-all.sh dev
./build-all.sh uat
./build-all.sh prod
```

## 编译的节点列表

脚本会自动编译以下所有节点：

1. a-node-example
2. flow-if
3. flow-loop
4. code-js
5. ps-layer-edit-smart-object
6. select-file
7. ps-layer-import
8. ps-layer-select
9. ps-layer-delete
10. ps-layer-query
11. ps-history-create
12. ps-history-restore
13. ps-document-export
14. ps-document-save
15. ps-document-close
16. ps-document-select
17. ps-document-open
18. data-filter
19. trigger-manual
20. trigger-schedule
21. trigger-websocket

## 注意事项

- 确保已安装 yarn
- 脚本会自动在每个节点目录执行 `yarn install` 安装依赖
- 确保 workflow-sdk 已构建（如果节点依赖它）
- 编译结果会显示成功和失败的节点数量
- 如果某个节点依赖安装或编译失败，会在最后列出失败的节点名称

## 执行流程

对于每个节点，脚本会：
1. 检查是否存在 `package.json`
2. 执行 `yarn install` 安装依赖
3. 执行 `yarn build:dev/uat/prod` 编译项目
4. 记录成功或失败状态

