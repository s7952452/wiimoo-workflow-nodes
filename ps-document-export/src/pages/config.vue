<template>
    <div class="space-y-3 p-2">
        <sp-label class="block text-sm font-medium">导出文档</sp-label>

        <div>
            <sp-label class="text-xs">导出路径</sp-label>
            <sp-button size="s" variant="primary" @click="selectExportPath">选择文件夹</sp-button>
            <div v-if="exportPath" class="mt-2">
                <sp-label class="text-xs">已选择：</sp-label>
                <div class="text-xs text-gray-600 truncate">{{ exportPath }}</div>
            </div>
        </div>

        <div>
            <sp-label class="text-xs">文件名来源</sp-label>
            <sp-radio-group :value="fileNameMode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="manual"
                    v-bind="fileNameMode === 'manual' ? { checked: true } : {}"
                    @click="() => onFileNameModeChange('manual')"
                    style="margin-right: 8px"
                >
                    手动指定
                </sp-radio>
                <sp-radio
                    value="expression"
                    v-bind="fileNameMode === 'expression' ? { checked: true } : {}"
                    @click="() => onFileNameModeChange('expression')"
                >
                    表达式
                </sp-radio>
            </sp-radio-group>
        </div>

        <div v-if="fileNameMode === 'manual'">
            <sp-label class="text-xs">文件名（不含扩展名）</sp-label>
            <sp-textfield :value="fileName" @change="onFileNameChange">
                <sp-label slot="label">请输入文件名</sp-label>
            </sp-textfield>
        </div>

        <div v-if="fileNameMode === 'expression'">
            <sp-label class="text-xs">文件名表达式</sp-label>
            <sp-textfield :value="fileNameExpression" @change="onFileNameExpressionChange">
                <sp-label slot="label">示例: $node('节点ID').json.name</sp-label>
            </sp-textfield>
        </div>

        <div>
            <sp-label class="text-xs">导出格式</sp-label>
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

        <div v-if="format === 'JPG'">
            <sp-label class="text-xs">JPG 质量 (1-12)</sp-label>
            <sp-textfield :value="jpgQuality" @change="onJpgQualityChange">
                <sp-label slot="label">默认: 8</sp-label>
            </sp-textfield>
        </div>

        <div v-if="format === 'PNG'">
            <sp-label class="text-xs">PNG 压缩 (0-9)</sp-label>
            <sp-textfield :value="pngCompression" @change="onPngCompressionChange">
                <sp-label slot="label">默认: 6</sp-label>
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
            <sp-textfield :value="docId" @change="onDocIdChange">
                <sp-label slot="label">请输入文档ID</sp-label>
            </sp-textfield>
        </div>

        <div class="mt-2 p-2 bg-gray-50 rounded text-xs">
            <sp-label class="font-medium">说明：</sp-label>
            <div class="mt-1 text-gray-600">
                <div>• 支持导出为 PNG、JPG、PSD 格式</div>
                <div>• 默认使用当前激活的文档</div>
                <div>• JPG 质量范围 1-12，值越大质量越高</div>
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
const exportPath = ref<string>("");

watch(
    () => props.config,
    (c) => {
        if (c) {
            localConfig.value = { ...c };
            exportPath.value = c.exportPath || "";
        }
    },
    { immediate: true, deep: true }
);

const fileName = computed(() => localConfig.value?.fileName ?? "untitled");
const fileNameMode = computed(() => localConfig.value?.fileNameMode ?? "manual");
const fileNameExpression = computed(() => localConfig.value?.fileNameExpression ?? "");
const format = computed(() => localConfig.value?.format ?? "PNG");
const useActiveDocument = computed(() => localConfig.value?.useActiveDocument ?? true);
const docId = computed(() => String(localConfig.value?.docId ?? ""));
const jpgQuality = computed(() => String(localConfig.value?.jpgQuality ?? "8"));
const pngCompression = computed(() => String(localConfig.value?.pngCompression ?? "6"));

const formatOptions = [
    { label: "PNG", value: "PNG" },
    { label: "JPG", value: "JPG" },
    { label: "PSD", value: "PSD" },
];

function onFileNameModeChange(val: string) {
    localConfig.value = { ...localConfig.value, fileNameMode: val };
    emit("update:config", localConfig.value);
}

function onFileNameChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "untitled";
    localConfig.value = { ...localConfig.value, fileName: val };
    emit("update:config", localConfig.value);
}

function onFileNameExpressionChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, fileNameExpression: val };
    emit("update:config", localConfig.value);
}

function onFormatChange(val: string) {
    localConfig.value = { ...localConfig.value, format: val };
    emit("update:config", localConfig.value);
}

function onJpgQualityChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "8";
    localConfig.value = { ...localConfig.value, jpgQuality: val ? Number(val) : 8 };
    emit("update:config", localConfig.value);
}

function onPngCompressionChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "6";
    localConfig.value = { ...localConfig.value, pngCompression: val ? Number(val) : 6 };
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

function selectExportPath() {
    ps.core.executeAsModal(
        () => {
            uxpapi.storage.localFileSystem.getFolder().then((folder: any) => {
                exportPath.value = folder.nativePath;
                localConfig.value = {
                    ...localConfig.value,
                    exportPath: folder.nativePath,
                };
                emit("update:config", localConfig.value);
            });
        },
        { commandName: "selectExportPath" }
    );
}
</script>
