<template>
    <div class="space-y-3 p-2">
        <sp-label class="block text-sm font-medium">保存文档</sp-label>

        <div>
            <sp-label class="text-xs">保存模式</sp-label>
            <sp-radio-group :value="mode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="save"
                    v-bind="mode === 'save' ? { checked: true } : {}"
                    @click="() => onModeChange('save')"
                    style="margin-right: 8px"
                >
                    保存
                </sp-radio>
                <sp-radio
                    value="saveAs"
                    v-bind="mode === 'saveAs' ? { checked: true } : {}"
                    @click="() => onModeChange('saveAs')"
                >
                    另存为
                </sp-radio>
            </sp-radio-group>
        </div>

        <template v-if="mode === 'saveAs'">
            <div>
                <sp-label class="text-xs">保存路径</sp-label>
                <sp-button size="s" variant="primary" @click="selectSavePath">选择文件夹</sp-button>
                <div v-if="savePath" class="mt-2">
                    <sp-label class="text-xs">已选择：</sp-label>
                    <div class="text-xs text-gray-600 truncate">{{ savePath }}</div>
                </div>
            </div>

            <div>
                <sp-label class="text-xs">文件名（不含扩展名）</sp-label>
                <sp-textfield :value="fileName" @change="onFileNameChange">
                    <sp-label slot="label">请输入文件名</sp-label>
                </sp-textfield>
            </div>

            <div>
                <sp-label class="text-xs">保存格式</sp-label>
                <sp-dropdown>
                    <sp-menu-item
                        v-for="option in formatOptions"
                        :key="option.value"
                        :value="option.value"
                        v-bind="format === option.value ? { selected: true } : {}"
                        @click="() => onFormatChange(option.value)"
                    >
                        {{ option.label }}
                    </sp-menu-item>
                </sp-dropdown>
            </div>
        </template>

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
                <div>• 保存：保存当前文档到原位置</div>
                <div>• 另存为：保存文档到指定路径和文件名</div>
                <div>• 默认使用当前激活的文档</div>
                <div>• 支持 PSD 和 PSB 格式</div>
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

const localConfig = ref<Record<string, any>>({});
const savePath = ref<string>("");

watch(
    () => props.config,
    (c) => {
        if (c) {
            localConfig.value = { ...c };
            savePath.value = c.savePath || "";
        }
    },
    { immediate: true, deep: true }
);

const mode = computed(() => localConfig.value?.mode ?? "save");
const fileName = computed(() => localConfig.value?.fileName ?? "untitled");
const format = computed(() => localConfig.value?.format ?? "psd");
const useActiveDocument = computed(() => localConfig.value?.useActiveDocument ?? true);
const docId = computed(() => String(localConfig.value?.docId ?? ""));

const formatOptions = [
    { label: "PSD", value: "psd" },
    { label: "PSB", value: "psb" },
];

function onModeChange(val: string) {
    localConfig.value = { ...localConfig.value, mode: val };
    emit("update:config", localConfig.value);
}

function onFileNameChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "untitled";
    localConfig.value = { ...localConfig.value, fileName: val };
    emit("update:config", localConfig.value);
}

function onFormatChange(val: string) {
    localConfig.value = { ...localConfig.value, format: val };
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

function selectSavePath() {
    ps.core.executeAsModal(
        () => {
            uxpapi.storage.localFileSystem.getFolder().then((folder: any) => {
                savePath.value = folder.nativePath;
                localConfig.value = {
                    ...localConfig.value,
                    savePath: folder.nativePath,
                };
                emit("update:config", localConfig.value);
            });
        },
        { commandName: "selectSavePath" }
    );
}
</script>
