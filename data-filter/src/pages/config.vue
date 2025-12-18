<template>
    <div class="space-y-3 p-2">
        <sp-label class="block text-sm font-medium">过滤数据</sp-label>

        <div>
            <sp-label class="text-xs">过滤模式</sp-label>
            <sp-radio-group :value="mode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="simple"
                    v-bind="mode === 'simple' ? { checked: true } : {}"
                    @click="() => onModeChange('simple')"
                    style="margin-right: 8px"
                >
                    简单匹配
                </sp-radio>
                <sp-radio
                    value="expression"
                    v-bind="mode === 'expression' ? { checked: true } : {}"
                    @click="() => onModeChange('expression')"
                >
                    表达式
                </sp-radio>
            </sp-radio-group>
        </div>

        <div v-if="mode === 'simple'">
            <sp-label class="text-xs">匹配条件</sp-label>
            <sp-textfield :value="conditions" @change="onConditionsChange">
                <sp-label slot="label">键值对格式，如: fileType=template,priority=high</sp-label>
            </sp-textfield>
            <div v-if="conditions" class="mt-1 text-xs text-gray-600">
                <sp-label>条件预览：{{ parsedConditions }}</sp-label>
            </div>
        </div>

        <div v-if="mode === 'expression'">
            <sp-label class="text-xs">过滤表达式</sp-label>
            <sp-textfield :value="expression" @change="onExpressionChange">
                <sp-label slot="label">如: {{ "$json.fileType" }} === "template"</sp-label>
            </sp-textfield>
        </div>

        <div class="mt-2 p-2 bg-gray-50 rounded text-xs">
            <sp-label class="font-medium">说明：</sp-label>
            <div class="mt-1 text-gray-600">
                <div v-if="mode === 'simple'">• 简单匹配：使用键值对匹配（AND逻辑）</div>
                <div v-if="mode === 'simple'">• 示例：fileType=template,priority=high</div>
                <div v-if="mode === 'expression'">• 表达式：支持 JavaScript 表达式，使用 {{ }} 包裹变量</div>
                <div v-if="mode === 'expression'">• 示例：{{ "$json.fileType" }} === "template"</div>
                <div>• 只有满足条件的数据项会被输出</div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";

const props = defineProps<{
    nodeId?: string;
    node?: { id: string } | null;
    config: Record<string, any>;
}>();

const emit = defineEmits<{
    (e: "update:config", config: Record<string, any>): void;
}>();

const localConfig = ref<Record<string, any>>({});

watch(
    () => props.config,
    (c) => {
        if (c) {
            localConfig.value = { ...c };
        }
    },
    { immediate: true, deep: true }
);

const mode = computed(() => localConfig.value?.mode ?? "simple");
const conditions = computed(() => localConfig.value?.conditions ?? "");
const expression = computed(() => localConfig.value?.expression ?? "");

const parsedConditions = computed(() => {
    if (!conditions.value) return "";
    try {
        const result: Record<string, any> = {};
        conditions.value.split(",").forEach((pair) => {
            const [key, value] = pair.split("=").map((s) => s.trim());
            if (key && value) {
                if (value === "true") {
                    result[key] = true;
                } else if (value === "false") {
                    result[key] = false;
                } else if (!isNaN(Number(value))) {
                    result[key] = Number(value);
                } else {
                    result[key] = value;
                }
            }
        });
        return JSON.stringify(result);
    } catch {
        return "格式错误";
    }
});

function onModeChange(val: string) {
    localConfig.value = { ...localConfig.value, mode: val };
    emit("update:config", localConfig.value);
}

function onConditionsChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, conditions: val };
    emit("update:config", localConfig.value);
}

function onExpressionChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, expression: val };
    emit("update:config", localConfig.value);
}
</script>
