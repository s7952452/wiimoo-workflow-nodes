<template>
    <div class="space-y-3 p-2">
        <div>
            <sp-label class="text-xs">选择模式</sp-label>
            <sp-radio-group :value="mode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="file"
                    v-bind="mode === 'file' ? { checked: true } : {}"
                    @click="() => onModeChange('file')"
                    style="margin-right: 8px"
                >
                    选择文件
                </sp-radio>
                <sp-radio
                    value="folder"
                    v-bind="mode === 'folder' ? { checked: true } : {}"
                    @click="() => onModeChange('folder')"
                >
                    选择文件夹
                </sp-radio>
            </sp-radio-group>
        </div>

        <div v-if="mode === 'file'">
            <sp-label class="text-xs">文件选择</sp-label>
            <sp-button size="s" variant="primary" @click="selectFile">选择文件</sp-button>
            <div v-if="selectedFiles.length > 0" class="mt-2">
                <sp-label class="text-xs">已选择的文件：</sp-label>
                <div class="text-xs text-gray-600 max-h-20 overflow-y-auto">
                    <div v-for="(file, index) in selectedFiles" :key="index" class="truncate">
                        {{ file }}
                    </div>
                </div>
            </div>
        </div>

        <div v-if="mode === 'folder'">
            <sp-label class="text-xs">文件夹选择</sp-label>
            <sp-button size="s" variant="primary" @click="selectFolder">选择文件夹</sp-button>
            <div v-if="folderPath" class="mt-2">
                <sp-label class="text-xs">已选择的文件夹：</sp-label>
                <div class="text-xs text-gray-600 truncate">{{ folderPath }}</div>
                <div v-if="selectedFiles.length > 0" class="mt-1">
                    <sp-label class="text-xs">文件夹中的文件数量：{{ selectedFiles.length }}</sp-label>
                </div>
            </div>
        </div>

        <div>
            <sp-label class="text-xs">输出格式</sp-label>
            <sp-radio-group :value="outputFormat" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="paths"
                    v-bind="outputFormat === 'paths' ? { checked: true } : {}"
                    @click="() => onOutputFormatChange('paths')"
                    style="margin-right: 8px"
                >
                    一项
                </sp-radio>
                <sp-radio
                    value="expanded"
                    v-bind="outputFormat === 'expanded' ? { checked: true } : {}"
                    @click="() => onOutputFormatChange('expanded')"
                >
                    多项
                </sp-radio>
            </sp-radio-group>
        </div>

        <div class="mt-2 p-2 bg-blue-50 rounded text-xs">
            <sp-label class="font-medium text-blue-700">提示：</sp-label>
            <div class="mt-1 text-blue-600">
                <div>• 一项：所有文件路径作为数组输出</div>
                <div>• 多项：每个文件输出为一个独立的数据项</div>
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
const selectedFiles = ref<string[]>([]);
const folderPath = ref<string>("");

watch(
    () => props.config,
    (c) => {
        if (c) {
            localConfig.value = { ...c };
            selectedFiles.value = c.selectedFiles || [];
            folderPath.value = c.folderPath || "";
        }
    },
    { immediate: true, deep: true }
);

const mode = computed(() => localConfig.value?.mode ?? "file");
const outputFormat = computed(() => localConfig.value?.outputFormat ?? "paths");

function onModeChange(val: string) {
    localConfig.value = { ...localConfig.value, mode: val };
    selectedFiles.value = [];
    folderPath.value = "";
    emit("update:config", localConfig.value);
}

function onOutputFormatChange(val: string) {
    localConfig.value = { ...localConfig.value, outputFormat: val };
    emit("update:config", localConfig.value);
}

function selectFile() {
    ps.core.executeAsModal(
        () => {
            uxpapi.storage.localFileSystem.getFileForOpening({ allowMultiple: true }).then((files) => {
                const filePaths = files.map((file: any) => file.nativePath);
                selectedFiles.value = filePaths;
                localConfig.value = {
                    ...localConfig.value,
                    selectedFiles: filePaths,
                    mode: "file",
                };
                emit("update:config", localConfig.value);
            });
        },
        { commandName: "selectFile" }
    );
}

function selectFolder() {
    ps.core.executeAsModal(
        () => {
            uxpapi.storage.localFileSystem.getFolder().then((folder: any) => {
                folderPath.value = folder.nativePath;
                folder.getEntries().then((entries: any[]) => {
                    const filePaths = entries.map((entry: any) => entry.nativePath);
                    selectedFiles.value = filePaths;
                    localConfig.value = {
                        ...localConfig.value,
                        selectedFiles: filePaths,
                        folderPath: folder.nativePath,
                        mode: "folder",
                    };
                    emit("update:config", localConfig.value);
                });
            });
        },
        { commandName: "selectFolder" }
    );
}
</script>
