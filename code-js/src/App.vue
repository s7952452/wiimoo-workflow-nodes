<template>
    <div style="padding: 2px">
        <!-- 独立 UXP 插件调试时：使用同一个配置组件，但传入 mock config -->
        <Config :config="config" @update:config="onUpdateConfig" />
    </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import Config from "@/pages/config.vue";
import { RunMode } from "wiimoo-workflow-node-sdk";

const config = ref<Record<string, any>>({
    code: "// 在这里编写 JavaScript 代码\nreturn $json;",
    runMode: RunMode.All.value,
});

function onUpdateConfig(newConfig: Record<string, any>) {
    config.value = newConfig;
    console.log("[code-js][standalone] config updated:", newConfig);
}
</script>
