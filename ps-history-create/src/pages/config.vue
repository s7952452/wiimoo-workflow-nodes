<template>
    <div class="space-y-3 p-2">
        <div>
            <sp-label class="text-xs">文档来源</sp-label>
            <sp-radio-group :value="mode" style="display: flex; flex-direction: column">
                <sp-radio
                    value="active"
                    v-bind="mode === 'active' ? { checked: true } : {}"
                    @click="() => onModeChange('active')"
                >
                    激活文档
                </sp-radio>
                <sp-radio
                    value="manual"
                    v-bind="mode === 'manual' ? { checked: true } : {}"
                    @click="() => onModeChange('manual')"
                >
                    手动指定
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

        <div v-if="mode === 'active'" class="text-xs text-gray-600">
            <sp-label>说明：</sp-label>
            <div>• 为当前激活的文档创建历史快照</div>
            <div>• 快照保存当前文档状态</div>
        </div>

        <div v-if="mode === 'manual'">
            <sp-label class="text-xs">文档ID (docId)</sp-label>
            <sp-textfield :value="docId" @change="onDocIdChange">
                <sp-label slot="label">目标文档ID</sp-label>
            </sp-textfield>
        </div>

        <div v-if="mode === 'expression'">
            <sp-label class="text-xs">文档ID表达式</sp-label>
            <sp-textfield :value="docExpression" @change="onDocExpressionChange">
                <sp-label slot="label">示例: $node('节点ID').json.document.id</sp-label>
            </sp-textfield>
        </div>

        <div class="mt-2 text-xs text-gray-600">
            <sp-label>用途：</sp-label>
            <div>• 在批量操作前创建快照，便于回退</div>
            <div>• 记录关键处理节点的状态</div>
            <div>• 配合错误处理，失败时可恢复</div>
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

const mode = computed(() => localConfig.value?.mode ?? "active");
const docId = computed(() => String(localConfig.value?.docId ?? ""));
const docExpression = computed(() => localConfig.value?.docExpression ?? "");

function onModeChange(val: string) {
    localConfig.value = { ...localConfig.value, mode: val };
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
</script>
