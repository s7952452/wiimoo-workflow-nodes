<template>
    <div class="flex flex-col space-y-3 p-2">
        <div class="flex items-center space-x-2">
            <sp-label class="shrink-0">运行模式</sp-label>
            <sp-dropdown :value="runMode" @change="onRunModeChange" style="width: 200px">
                <sp-menu slot="options">
                    <sp-menu-item
                        v-for="mode in runModeOptions"
                        :key="mode.value"
                        :value="mode.value"
                        v-bind="runMode === mode.value ? { selected: true } : {}"
                    >
                        {{ mode.label }}
                    </sp-menu-item>
                </sp-menu>
            </sp-dropdown>
        </div>
        <sp-textarea :value="code" @change="onChange" class="code-textarea" />
        <sp-label class="text-xs">保存后点击"运行选中节点"将在受控环境中执行以上代码。</sp-label>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { RunMode } from "wiimoo-workflow-node-sdk";

const props = defineProps<{
    nodeId?: string;
    node?: { id: string } | null;
    config: Record<string, any>;
}>();

const emit = defineEmits<{
    (e: "update:config", config: Record<string, any>): void;
}>();

const runModeOptions = [
    { label: RunMode.All.label, value: RunMode.All.value },
    { label: RunMode.Each.label, value: RunMode.Each.value },
];

const code = computed(() => props.config?.code ?? "");
const runMode = ref(props.config?.runMode ?? RunMode.All.value);

// 同步外部配置到本地状态
watch(
    () => props.config,
    (newConfig) => {
        if (newConfig) {
            runMode.value = newConfig.runMode ?? RunMode.All.value;
        }
    },
    { immediate: true, deep: true }
);

function onChange(e: Event) {
    const target = e.target as HTMLElement;
    const val = (target.getAttribute("value") || "").toString();
    emit("update:config", { code: val, runMode: runMode.value });
}

function onRunModeChange(e: Event) {
    const target = e.target as HTMLElement;
    const val = target.getAttribute("value") || RunMode.All.value;
    runMode.value = val;
    emit("update:config", { code: code.value, runMode: val });
}
</script>

<style scoped>
.code-textarea {
    height: 300px;
    width: 100%;
    min-height: 200px;
    resize: vertical;
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    font-size: 13px;
}
</style>
