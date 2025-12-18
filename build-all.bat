@echo off
setlocal enabledelayedexpansion

echo ========================================
echo 开始编译所有节点项目
echo ========================================
echo.

set BUILD_ENV=%1
if "%BUILD_ENV%"=="" set BUILD_ENV=dev

echo 构建环境: %BUILD_ENV%
echo.

set NODE_DIRS=a-node-example flow-if flow-loop code-js form-input ps-layer-edit-smart-object select-file ps-layer-import ps-layer-select ps-layer-delete ps-layer-query ps-history-create ps-history-restore ps-document-export ps-document-save ps-document-close ps-document-select ps-document-open data-filter trigger-manual trigger-schedule trigger-websocket

set SUCCESS_COUNT=0
set FAIL_COUNT=0
set FAILED_NODES=

for %%d in (%NODE_DIRS%) do (
    echo.
    echo [处理] %%d
    echo ----------------------------------------
    if exist "%%d\package.json" (
        cd %%d
        
        echo [安装依赖] %%d
        call yarn install
        if errorlevel 1 (
            echo [失败] %%d 依赖安装失败
            set /a FAIL_COUNT+=1
            set FAILED_NODES=!FAILED_NODES! %%d
        ) else (
            echo [编译] %%d
            if "%BUILD_ENV%"=="dev" (
                call yarn build:dev
            ) else if "%BUILD_ENV%"=="uat" (
                call yarn build:uat
            ) else if "%BUILD_ENV%"=="prod" (
                call yarn build:prod
            ) else (
                call yarn build:dev
            )
            if errorlevel 1 (
                echo [失败] %%d 编译失败
                set /a FAIL_COUNT+=1
                set FAILED_NODES=!FAILED_NODES! %%d
            ) else (
                echo [成功] %%d 编译成功
                set /a SUCCESS_COUNT+=1
            )
        )
        cd ..
    ) else (
        echo [跳过] %%d 不存在 package.json
    )
)

echo.
echo ========================================
echo 编译完成
echo ========================================
echo 成功: !SUCCESS_COUNT!
echo 失败: !FAIL_COUNT!
if not "!FAILED_NODES!"=="" (
    echo 失败的节点: !FAILED_NODES!
)
echo.

pause

