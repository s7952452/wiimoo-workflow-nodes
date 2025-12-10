<template>
    <div class="space-y-3 p-2">
        <sp-label class="block text-sm font-medium">关闭文档</sp-label>

        <div>
            <sp-label class="text-xs">操作模式</sp-label>
            <sp-radio-group :value="mode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="close"
                    v-bind="mode === 'close' ? { checked: true } : {}"
                    @click="() => onModeChange('close')"
                    style="margin-right: 8px"
                >
                    关闭（按 Photoshop 默认行为）
                </sp-radio>
                <sp-radio
                    value="closeWithoutSaving"
                    v-bind="mode === 'closeWithoutSaving' ? { checked: true } : {}"
                    @click="() => onModeChange('closeWithoutSaving')"
                >
                    关闭且不保存
                </sp-radio>
            </sp-radio-group>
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
            <sp-textfield :value="docId" @change="onDocIdChange">
                <sp-label slot="label">请输入文档ID</sp-label>
            </sp-textfield>
        </div>

        <div class="mt-2 p-2 bg-gray-50 rounded text-xs">
            <sp-label class="font-medium">说明：</sp-label>
            <div class="mt-1 text-gray-600">
                <div>• 关闭：按照 Photoshop 默认行为关闭文档（可能弹出是否保存对话框）</div>
                <div>• 关闭且不保存：直接关闭文档，不触发保存（适合临时文档或已备份场景）</div>
                <div>• 可以选择当前激活文档或通过文档ID指定目标文档</div>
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

const mode = computed(() => localConfig.value?.mode ?? "close");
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

function onDocIdChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, docId: val ? Number(val) : undefined };
    emit("update:config", localConfig.value);
}
</script>
