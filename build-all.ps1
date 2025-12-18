# 批量编译所有节点项目
# 使用方法: .\build-all.ps1 [dev|uat|prod]
# 默认: dev

param(
    [string]$BuildEnv = "dev"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "开始编译所有节点项目" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "构建环境: $BuildEnv" -ForegroundColor Yellow
Write-Host ""

$nodeDirs = @(
    "a-node-example",
    "flow-if",
    "flow-loop",
    "code-js",
    "form-input",
    "ps-layer-edit-smart-object",
    "select-file",
    "ps-layer-import",
    "ps-layer-select",
    "ps-layer-delete",
    "ps-layer-query",
    "ps-history-create",
    "ps-history-restore",
    "ps-document-export",
    "ps-document-save",
    "ps-document-close",
    "ps-document-select",
    "ps-document-open",
    "data-filter",
    "trigger-manual",
    "trigger-schedule",
    "trigger-websocket"
)

$successCount = 0
$failCount = 0
$failedNodes = @()

foreach ($nodeDir in $nodeDirs) {
    $packageJsonPath = Join-Path $nodeDir "package.json"
    
    if (Test-Path $packageJsonPath) {
        Write-Host ""
        Write-Host "[编译] $nodeDir" -ForegroundColor Green
        Write-Host "----------------------------------------" -ForegroundColor Gray
        
        Push-Location $nodeDir
        
        try {
            # 先安装依赖
            Write-Host "[安装依赖] $nodeDir" -ForegroundColor Cyan
            $installResult = Invoke-Expression "yarn install"
            
            if ($LASTEXITCODE -ne 0) {
                Write-Host "[失败] $nodeDir 依赖安装失败" -ForegroundColor Red
                $failCount++
                $failedNodes += $nodeDir
                Pop-Location
                continue
            }
            
            # 再编译
            Write-Host "[编译] $nodeDir" -ForegroundColor Cyan
            $buildCommand = switch ($BuildEnv) {
                "uat" { "yarn build:uat" }
                "prod" { "yarn build:prod" }
                default { "yarn build:dev" }
            }
            
            $result = Invoke-Expression $buildCommand
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "[成功] $nodeDir 编译成功" -ForegroundColor Green
                $successCount++
            } else {
                Write-Host "[失败] $nodeDir 编译失败" -ForegroundColor Red
                $failCount++
                $failedNodes += $nodeDir
            }
        } catch {
            Write-Host "[失败] $nodeDir 处理出错: $_" -ForegroundColor Red
            $failCount++
            $failedNodes += $nodeDir
        } finally {
            Pop-Location
        }
    } else {
        Write-Host "[跳过] $nodeDir 不存在 package.json" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "编译完成" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "成功: $successCount" -ForegroundColor Green
Write-Host "失败: $failCount" -ForegroundColor $(if ($failCount -gt 0) { "Red" } else { "Green" })

if ($failedNodes.Count -gt 0) {
    Write-Host "失败的节点: $($failedNodes -join ', ')" -ForegroundColor Red
}

Write-Host ""

