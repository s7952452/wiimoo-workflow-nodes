<template>
    <div class="space-y-3 p-2">
        <div>
            <sp-label class="text-xs">文档来源</sp-label>
            <sp-radio-group :value="docMode" style="display: flex; flex-direction: column">
                <sp-radio
                    value="active"
                    v-bind="docMode === 'active' ? { checked: true } : {}"
                    @click="() => onDocModeChange('active')"
                >
                    激活文档
                </sp-radio>
                <sp-radio
                    value="manual"
                    v-bind="docMode === 'manual' ? { checked: true } : {}"
                    @click="() => onDocModeChange('manual')"
                >
                    手动指定
                </sp-radio>
                <sp-radio
                    value="expression"
                    v-bind="docMode === 'expression' ? { checked: true } : {}"
                    @click="() => onDocModeChange('expression')"
                >
                    表达式
                </sp-radio>
            </sp-radio-group>
        </div>

        <div v-if="docMode === 'manual'">
            <sp-label class="text-xs">文档ID (docId)</sp-label>
            <sp-textfield :value="docId" @change="onDocIdChange">
                <sp-label slot="label">目标文档ID</sp-label>
            </sp-textfield>
        </div>

        <div v-if="docMode === 'expression'">
            <sp-label class="text-xs">文档ID表达式</sp-label>
            <sp-textfield :value="docExpression" @change="onDocExpressionChange">
                <sp-label slot="label">示例: $node('节点ID').json.docId</sp-label>
            </sp-textfield>
        </div>

        <div>
            <sp-label class="text-xs">历史快照ID / 表达式</sp-label>
            <sp-textfield :value="historyExpression" @change="onHistoryExpressionChange">
                <sp-label slot="label">示例: 123 或 $node('节点ID').json.historyStateId</sp-label>
            </sp-textfield>
        </div>

        <div class="mt-2 text-xs text-gray-600">
            <sp-label>提示：</sp-label>
            <div>• 文档和历史快照可以独立选择来源</div>
            <div>• 可从"创建历史快照"节点获取快照ID</div>
            <div>• 恢复后文档会回到快照时的状态</div>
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

const docMode = computed(() => localConfig.value?.docMode ?? "active");
const docId = computed(() => String(localConfig.value?.docId ?? ""));
const historyStateId = computed(() => String(localConfig.value?.historyStateId ?? ""));
const docExpression = computed(() => localConfig.value?.docExpression ?? "");
const historyExpression = computed(() => localConfig.value?.historyExpression ?? "");

function onDocModeChange(val: string) {
    localConfig.value = { ...localConfig.value, docMode: val };
    emit("update:config", localConfig.value);
}

function onDocIdChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "0";
    localConfig.value = { ...localConfig.value, docId: val ? Number(val) : undefined };
    emit("update:config", localConfig.value);
}

function onDocExpressionChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, docExpression: val };
    emit("update:config", localConfig.value);
}

function onHistoryExpressionChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, historyExpression: val };
    emit("update:config", localConfig.value);
}
</script>
