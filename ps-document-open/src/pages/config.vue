<template>
    <div class="space-y-3 p-2">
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
            <sp-label class="text-xs">文件路径表达式（必填）</sp-label>
            <sp-textfield :value="inputExpression" @change="onInputExpressionChange" />
            <div class="mt-2 text-xs text-gray-600">
                <div>• 支持单个路径：{{ "$json.path" }}</div>
                <div>• 支持路径列表：{{ "$json.files" }}</div>
            </div>
        </div>

        <div v-if="mode === 'manual'">
            <sp-label class="text-xs">文件路径</sp-label>
            <sp-button size="s" variant="primary" @click="selectFile">选择文件</sp-button>
            <div v-if="filePath" class="mt-2">
                <sp-label class="text-xs">已选择：</sp-label>
                <div class="text-xs text-gray-600 truncate">{{ filePath }}</div>
            </div>
        </div>

        <div class="mt-2 p-2 bg-gray-50 rounded text-xs">
            <sp-label class="font-medium">说明：</sp-label>
            <div class="mt-1 text-gray-600">
                <div v-if="mode === 'input'">• 通过表达式获取文件路径，支持单个路径或路径列表</div>
                <div v-if="mode === 'input'">• 路径列表会自动批量打开所有文件</div>
                <div v-if="mode === 'manual'">• 手动选择单个文件</div>
                <div>• 文件将在 Photoshop 中作为新文档打开</div>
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
const inputExpression = computed(() => localConfig.value?.inputExpression ?? "");

function onModeChange(val: string) {
    localConfig.value = { ...localConfig.value, mode: val };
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
