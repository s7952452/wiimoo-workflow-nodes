<template>
    <div style="padding: 2px">
        <!-- 独立 UXP 插件调试时：使用同一个配置组件，但传入 mock config -->
        <Config :config="config" @update:config="onUpdateConfig" />
    </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import Config from "@/pages/config.vue";

// 获取 RunMode，支持独立运行模式
function getRunMode() {
    // 优先从全局变量获取（独立运行模式或工作流环境）
    if (typeof globalThis !== "undefined" && (globalThis as any).WorkflowNodeSdk && (globalThis as any).WorkflowNodeSdk.RunMode) {
        return (globalThis as any).WorkflowNodeSdk.RunMode;
    }
    // Fallback for standalone mode
    return {
        All: { label: "全部", value: "all" },
        Each: { label: "逐个", value: "each" },
    };
}

const RunMode = getRunMode();

const config = ref<Record<string, any>>({
    code: "// 在这里编写 JavaScript 代码\nreturn $json;",
    runMode: RunMode.All.value,
});

function onUpdateConfig(newConfig: Record<string, any>) {
    config.value = newConfig;
    console.log("[code-js][standalone] config updated:", newConfig);
}
</script>
