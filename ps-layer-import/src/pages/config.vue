<template>
    <div class="space-y-3 p-2">
        <sp-label class="block text-sm font-medium">导入文件为图层</sp-label>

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
            <sp-label class="text-xs">文件路径表达式</sp-label>
            <sp-textfield :value="inputExpression" @change="onInputExpressionChange" />
        </div>

        <div v-if="mode === 'manual'">
            <sp-label class="text-xs">文件路径</sp-label>
            <sp-button size="s" variant="primary" @click="selectFile">选择文件</sp-button>
            <div v-if="filePath" class="mt-2">
                <sp-label class="text-xs">已选择：</sp-label>
                <div class="text-xs text-gray-600 truncate">{{ filePath }}</div>
            </div>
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
                <div v-if="mode === 'input'">• 从输入获取：从指定字段路径获取文件路径</div>
                <div v-if="mode === 'input'">• 单文件格式（推荐用于循环）：$json.filePath 或 $json.path 或 $json.file</div>
                <div v-if="mode === 'input'">• 文件数组格式：$json.files（自动遍历数组中的每个文件）</div>
                <div v-if="mode === 'manual'">• 手动指定：手动选择单个文件</div>
                <div>• 当前激活文档：导入到当前打开的文档</div>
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

const ps = require("photoshop");
const uxpapi = require("uxp");

// 本地状态
const localConfig = ref<Record<string, any>>({});
const filePath = ref<string>("");

watch(
    () => props.config,
    (c) => {
        if (c) {
            localConfig.value = { ...c };
            filePath.value = c.filePath || "";
        }
    },
    { immediate: true, deep: true }
);

const mode = computed(() => localConfig.value?.mode ?? "input");
const useActiveDocument = computed(() => localConfig.value?.useActiveDocument ?? true);
const docId = computed(() => String(localConfig.value?.docId ?? ""));
const inputExpression = computed(() => localConfig.value?.inputExpression ?? "");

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
    localConfig.value = {
        ...localConfig.value,
        inputExpression: val,
    };
    emit("update:config", localConfig.value);
}

function onDocIdChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, docId: val ? Number(val) : undefined };
    emit("update:config", localConfig.value);
}

function selectFile() {
    ps.core.executeAsModal(
        () => {
            uxpapi.storage.localFileSystem.getFileForOpening({ allowMultiple: false }).then((files: any) => {
                if (files && files.length > 0) {
                    const file = Array.isArray(files) ? files[0] : files;
                    filePath.value = file.nativePath;
                    localConfig.value = {
                        ...localConfig.value,
                        filePath: file.nativePath,
                    };
                    emit("update:config", localConfig.value);
                }
            });
        },
        { commandName: "selectFile" }
    );
}
</script>
