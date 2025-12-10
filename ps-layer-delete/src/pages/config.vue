<template>
    <div class="space-y-3 p-2">
        <sp-label class="block text-sm font-medium">删除图层</sp-label>

        <div>
            <sp-label class="text-xs">数据源</sp-label>
            <sp-radio-group :value="mode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="input"
                    v-bind="mode === 'input' ? { checked: true } : {}"
                    @click="() => onModeChange('input')"
                    style="margin-right: 8px"
                >
                    从输入获取
                </sp-radio>
                <sp-radio
                    value="manual"
                    v-bind="mode === 'manual' ? { checked: true } : {}"
                    @click="() => onModeChange('manual')"
                >
                    手动指定
                </sp-radio>
            </sp-radio-group>
        </div>

        <div v-if="mode === 'input'">
            <sp-label class="text-xs">图层ID表达式</sp-label>
            <sp-textfield :value="inputExpression" @change="onInputExpressionChange">
                <sp-label slot="label">示例: $node('节点ID').json.layerIds</sp-label>
            </sp-textfield>
        </div>

        <div v-if="mode === 'manual'">
            <sp-label class="text-xs">图层ID列表</sp-label>
            <sp-textfield :value="layerIds" @change="onLayerIdsChange">
                <sp-label slot="label">多个ID用逗号分隔，如: 123,456,789</sp-label>
            </sp-textfield>
        </div>

        <div>
            <sp-label class="text-xs">目标文档</sp-label>
            <sp-radio-group :value="useActiveDocument ? 'active' : 'specific'" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="active"
                    v-bind="(useActiveDocument ? 'active' : 'specific') === 'active' ? { checked: true } : {}"
                    @click="() => onDocumentModeChange('active')"
                    style="margin-right: 8px"
                >
                    当前激活文档
                </sp-radio>
                <sp-radio
                    value="specific"
                    v-bind="(useActiveDocument ? 'active' : 'specific') === 'specific' ? { checked: true } : {}"
                    @click="() => onDocumentModeChange('specific')"
                >
                    指定文档ID
                </sp-radio>
            </sp-radio-group>
        </div>

        <div v-if="!useActiveDocument">
            <sp-label class="text-xs">文档ID (docId)</sp-label>
            <sp-textfield :value="docId" @change="onDocIdChange" />
        </div>

        <div class="mt-2 p-2 bg-gray-50 rounded text-xs">
            <sp-label class="font-medium">说明：</sp-label>
            <div class="mt-1 text-gray-600">
                <div v-if="mode === 'input'">• 从输入获取：从指定字段路径获取图层ID</div>
                <div v-if="mode === 'input'">• 字段路径示例：$json.layerIds（数组）或 $json.layerId（单个ID）</div>
                <div v-if="mode === 'manual'">• 手动指定：手动输入图层ID（逗号分隔）</div>
                <div>• 可以同时删除多个图层</div>
                <div>• 删除操作不可撤销，请谨慎使用</div>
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

const mode = computed(() => localConfig.value?.mode ?? "input");
const layerIds = computed(() => localConfig.value?.layerIds ?? "");
const inputExpression = computed(() => localConfig.value?.inputExpression ?? "");
const useActiveDocument = computed(() => localConfig.value?.useActiveDocument ?? true);
const docId = computed(() => String(localConfig.value?.docId ?? ""));

function onModeChange(val: string) {
    localConfig.value = { ...localConfig.value, mode: val };
    emit("update:config", localConfig.value);
}

function onDocumentModeChange(val: string) {
    localConfig.value = { ...localConfig.value, useActiveDocument: val === "active" };
    emit("update:config", localConfig.value);
}

function onInputExpressionChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, inputExpression: val };
    emit("update:config", localConfig.value);
}

function onLayerIdsChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, layerIds: val };
    emit("update:config", localConfig.value);
}

function onDocIdChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, docId: val ? Number(val) : undefined };
    emit("update:config", localConfig.value);
}
</script>
