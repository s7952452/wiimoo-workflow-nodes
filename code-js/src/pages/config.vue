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
        <sp-textarea :value="code" @change="onChange" style="height: 200px; width: 100%; min-height: 100px" />
        <sp-label class="text-xs">保存后点击"运行选中节点"将在受控环境中执行以上代码。</sp-label>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";

// 获取 RunMode，支持独立运行模式
// 在工作流环境中，webpack 会将 import 转换为全局变量 WorkflowNodeSdk
// 在独立运行时，从全局变量获取（main.js 中已设置）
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

// 使用本地 ref 存储编辑中的值，避免 props 更新导致的闪烁
const code = ref(props.config?.code ?? "");
const runMode = ref(props.config?.runMode ?? RunMode.All.value);

// 同步外部配置到本地状态（只在外部配置真正变化时更新，避免覆盖用户正在编辑的内容）
watch(
    () => props.config,
    (newConfig) => {
        if (newConfig) {
            // 只有当外部配置的 code 与当前编辑的值不同时才更新（避免覆盖用户正在编辑的内容）
            const newCode = newConfig.code ?? "";
            if (newCode !== code.value) {
                code.value = newCode;
            }
            runMode.value = newConfig.runMode ?? RunMode.All.value;
        }
    },
    { immediate: true, deep: true }
);

function onChange(e: Event) {
    const target = e.target as HTMLElement;
    const val = (target.getAttribute("value") || "").toString();
    // 立即更新本地值
    code.value = val;
    // 然后 emit 更新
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
    height: 400px !important;
    width: 100% !important;
    min-height: 300px !important;
    resize: vertical;
    font-family: "Consolas", "Monaco", "Courier New", monospace;
    font-size: 13px;
}

/* 使用深度选择器确保样式应用到 Web Component 内部 */
.code-textarea::part(textarea) {
    height: 400px !important;
    min-height: 300px !important;
    font-family: "Consolas", "Monaco", "Courier New", monospace;
    font-size: 13px;
}
</style>
