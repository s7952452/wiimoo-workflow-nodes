<template>
    <div style="padding: 2px">
        <Config :config="config" @update:config="onUpdateConfig" />
    </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import Config from "@/pages/config.vue";

const config = ref<Record<string, any>>({
    exportPath: "",
    fileName: "untitled",
    fileNameMode: "manual",
    fileNameExpression: "",
    format: "PNG",
    useActiveDocument: true,
    docId: "",
    jpgQuality: 8,
    pngCompression: 6,
});

function onUpdateConfig(newConfig: Record<string, any>) {
    config.value = newConfig;
    console.log("[ps-document-export][standalone] config updated:", newConfig);
}
</script>
