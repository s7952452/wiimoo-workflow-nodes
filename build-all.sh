#!/bin/bash

# 批量编译所有节点项目
# 使用方法: ./build-all.sh [dev|uat|prod]
# 默认: dev

BUILD_ENV=${1:-dev}

echo "========================================"
echo "开始编译所有节点项目"
echo "========================================"
echo "构建环境: $BUILD_ENV"
echo ""

NODE_DIRS=(
    "a-node-example"
    "flow-if"
    "flow-loop"
    "code-js"
    "ps-layer-edit-smart-object"
    "select-file"
    "ps-layer-import"
    "ps-layer-select"
    "ps-layer-delete"
    "ps-layer-query"
    "ps-history-create"
    "ps-history-restore"
    "ps-document-export"
    "ps-document-save"
    "ps-document-close"
    "ps-document-select"
    "ps-document-open"
    "data-filter"
    "trigger-manual"
    "trigger-schedule"
    "trigger-websocket"
)

SUCCESS_COUNT=0
FAIL_COUNT=0
FAILED_NODES=()

for node_dir in "${NODE_DIRS[@]}"; do
    if [ -f "$node_dir/package.json" ]; then
        echo ""
        echo "[处理] $node_dir"
        echo "----------------------------------------"
        
        cd "$node_dir" || continue
        
        # 先安装依赖
        echo "[安装依赖] $node_dir"
        yarn install
        
        if [ $? -ne 0 ]; then
            echo "[失败] $node_dir 依赖安装失败"
            ((FAIL_COUNT++))
            FAILED_NODES+=("$node_dir")
            cd ..
            continue
        fi
        
        # 再编译
        echo "[编译] $node_dir"
        case $BUILD_ENV in
            uat)
                yarn build:uat
                ;;
            prod)
                yarn build:prod
                ;;
            *)
                yarn build:dev
                ;;
        esac
        
        if [ $? -eq 0 ]; then
            echo "[成功] $node_dir 编译成功"
            ((SUCCESS_COUNT++))
        else
            echo "[失败] $node_dir 编译失败"
            ((FAIL_COUNT++))
            FAILED_NODES+=("$node_dir")
        fi
        
        cd ..
    else
        echo "[跳过] $node_dir 不存在 package.json"
    fi
done

echo ""
echo "========================================"
echo "编译完成"
echo "========================================"
echo "成功: $SUCCESS_COUNT"
echo "失败: $FAIL_COUNT"

if [ ${#FAILED_NODES[@]} -gt 0 ]; then
    echo "失败的节点: ${FAILED_NODES[*]}"
fi

echo ""

