<template>
    <div style="padding: 2px">
        <Config :config="config" @update:config="onUpdateConfig" />
    </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import Config from "@/pages/config.vue";

const config = ref<Record<string, any>>({
    mode: "simple",
    conditions: "",
    expression: "",
});

function onUpdateConfig(newConfig: Record<string, any>) {
    config.value = newConfig;
    console.log("[data-filter][standalone] config updated:", newConfig);
}
</script>
