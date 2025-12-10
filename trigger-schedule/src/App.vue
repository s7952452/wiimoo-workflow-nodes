<template>
    <div style="padding: 2px">
        <Config :config="config" @update:config="onUpdateConfig" />
    </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import Config from "@/pages/config.vue";

const config = ref<Record<string, any>>({
    intervalType: "minutes",
    secondsInterval: 30,
    minutesInterval: 5,
    hoursInterval: 1,
    daysInterval: 1,
    cronExpression: "",
});

function onUpdateConfig(newConfig: Record<string, any>) {
    config.value = newConfig;
    console.log("[trigger-schedule][standalone] config updated:", newConfig);
}
</script>
