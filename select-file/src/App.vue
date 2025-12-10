<template>
    <div style="padding: 2px">
        <!-- 独立 UXP 插件调试时：使用同一个配置组件，但传入 mock config -->
        <Config :config="config" @update:config="onUpdateConfig" />
    </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import Config from "@/pages/config.vue";

const config = ref<Record<string, any>>({
    mode: "file",
    outputFormat: "paths",
    selectedFiles: [],
    folderPath: "",
});

function onUpdateConfig(newConfig: Record<string, any>) {
    config.value = newConfig;
    console.log("[select-file][standalone] config updated:", newConfig);
}
</script>
