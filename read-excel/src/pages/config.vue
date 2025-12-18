<template>
    <div class="read-excel-config" style="padding: 12px">
        <div class="space-y-3">
            <!-- 文件选择模式 -->
            <div>
                <sp-field-label>文件选择方式</sp-field-label>
                <sp-radio-group :value="fileMode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                    <sp-radio
                        value="select"
                        v-bind="fileMode === 'select' ? { checked: true } : {}"
                        @click="() => onFileModeChange('select')"
                        style="margin-right: 8px"
                    >
                        选择文件
                    </sp-radio>
                    <sp-radio
                        value="input"
                        v-bind="fileMode === 'input' ? { checked: true } : {}"
                        @click="() => onFileModeChange('input')"
                    >
                        输入路径
                    </sp-radio>
                </sp-radio-group>
            </div>

            <!-- 选择文件模式 -->
            <div v-if="fileMode === 'select'">
                <sp-field-label>Excel 文件</sp-field-label>
                <sp-button size="s" variant="primary" @click="selectFile">选择文件</sp-button>
                <div v-if="selectedFilePath" class="mt-2">
                    <sp-label class="text-xs">已选择的文件：</sp-label>
                    <div class="text-xs text-gray-600 truncate">{{ selectedFilePath }}</div>
                </div>
            </div>

            <!-- 输入路径模式 -->
            <div v-if="fileMode === 'input'">
                <sp-field-label for="filePath">文件路径</sp-field-label>
                <sp-textfield
                    id="filePath"
                    :value="config.filePath || ''"
                    @change="onFilePathChange"
                    :placeholder="filePathPlaceholder"
                    style="width: 100%"
                ></sp-textfield>
                <sp-help-text v-pre>
                    支持表达式，如 {{$json.filePath}}。如果上游节点是"选择文件"节点，可以留空自动获取。
                </sp-help-text>
            </div>

            <!-- 工作表选择 -->
            <div>
                <sp-field-label>工作表选择</sp-field-label>
                <sp-radio-group :value="sheetMode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                    <sp-radio
                        value="all"
                        v-bind="sheetMode === 'all' ? { checked: true } : {}"
                        @click="() => onSheetModeChange('all')"
                        style="margin-right: 8px"
                    >
                        全部工作表
                    </sp-radio>
                    <sp-radio
                        value="selected"
                        v-bind="sheetMode === 'selected' ? { checked: true } : {}"
                        @click="() => onSheetModeChange('selected')"
                    >
                        指定工作表
                    </sp-radio>
                </sp-radio-group>
            </div>

            <!-- 指定工作表 -->
            <div v-if="sheetMode === 'selected'">
                <sp-field-label for="sheetNames">工作表名称（多个用逗号分隔）</sp-field-label>
                <sp-textfield
                    id="sheetNames"
                    :value="config.sheetNames || ''"
                    @change="onSheetNamesChange"
                    placeholder="例如: Sheet1,Sheet2"
                    style="width: 100%"
                ></sp-textfield>
                <sp-help-text>多个工作表名称用逗号分隔，留空则读取第一个工作表</sp-help-text>
            </div>

            <!-- 表头行配置 -->
            <div>
                <sp-field-label for="headerRow">表头行号</sp-field-label>
                <sp-textfield
                    id="headerRow"
                    type="number"
                    :value="headerRow"
                    @change="onHeaderRowChange"
                    placeholder="1"
                    style="width: 100%"
                ></sp-textfield>
                <sp-help-text>指定表头所在的行号，从1开始。设置为0表示没有表头</sp-help-text>
            </div>

                    <!-- 输出格式 -->
                    <div>
                        <sp-field-label>输出格式</sp-field-label>
                        <sp-radio-group :value="outputFormat" style="display: flex; flex-direction: row; flex-wrap: wrap">
                            <sp-radio
                                value="rows"
                                v-bind="outputFormat === 'rows' ? { checked: true } : {}"
                                @click="() => onOutputFormatChange('rows')"
                                style="margin-right: 8px"
                            >
                                按行输出
                            </sp-radio>
                            <sp-radio
                                value="columns"
                                v-bind="outputFormat === 'columns' ? { checked: true } : {}"
                                @click="() => onOutputFormatChange('columns')"
                                style="margin-right: 8px"
                            >
                                按列输出
                            </sp-radio>
                            <sp-radio
                                value="single"
                                v-bind="outputFormat === 'single' ? { checked: true } : {}"
                                @click="() => onOutputFormatChange('single')"
                            >
                                整体输出
                            </sp-radio>
                        </sp-radio-group>
                        <sp-help-text>
                            • 按行输出：每行数据作为一个独立的数据项，便于后续节点循环处理<br/>
                            • 按列输出：每列数据作为一个独立的数据项<br/>
                            • 整体输出：所有数据作为一个数据项输出，包含所有工作表的所有行数据
                        </sp-help-text>
                    </div>

            <div class="mt-2 p-2 bg-blue-50 rounded text-xs">
                <sp-label class="font-medium text-blue-700">提示：</sp-label>
                <div class="mt-1 text-blue-600" v-pre>
                    <div>• 文件路径支持表达式，如 {{$json.filePath}}</div>
                    <div>• 如果上游是"选择文件"节点，文件路径可以留空</div>
                    <div>• 按行输出适合配合循环节点使用</div>
                </div>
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
const selectedFilePath = ref<string>("");

watch(
    () => props.config,
    (c) => {
        if (c) {
            localConfig.value = { ...c };
            selectedFilePath.value = c.selectedFilePath || "";
            console.log("[Read Excel Config] 配置更新:", c);
            console.log("[Read Excel Config] selectedFilePath:", c.selectedFilePath);
        }
    },
    { immediate: true, deep: true }
);

const effectiveNodeId = computed(() => props.nodeId ?? props.node?.id ?? "");
const fileMode = computed(() => props.config.fileMode || "select"); // 默认选择文件
const sheetMode = computed(() => props.config.sheetMode || "all"); // 默认全部工作表
const headerRow = computed(() => {
    const row = props.config.headerRow;
    return row !== undefined && row !== null ? String(row) : "1";
});
const outputFormat = computed(() => props.config.outputFormat || "rows");

// 示例文本，使用字符串拼接避免被 Vue 解析为表达式
const filePathPlaceholder = "例如: " + "{{" + "$json.filePath" + "}}" + " 或直接输入路径";

function onFileModeChange(value: string) {
    localConfig.value = { ...localConfig.value, fileMode: value };
    if (value === "input") {
        // 切换到输入模式时，清除选择的文件
        delete localConfig.value.selectedFilePath;
    } else {
        // 切换到选择模式时，清除输入的路径
        delete localConfig.value.filePath;
    }
    emit("update:config", localConfig.value);
}

function selectFile() {
    ps.core.executeAsModal(
        () => {
            uxpapi.storage.localFileSystem
                .getFileForOpening({
                    allowMultiple: false,
                    types: ["xlsx", "xls"],
                })
                .then((files: any) => {
                    console.log("[Read Excel Config] 文件选择回调，files:", files);
                    // 当 allowMultiple: false 时，可能返回单个文件对象而不是数组
                    const file = Array.isArray(files) ? files[0] : files;
                    if (file && file.nativePath) {
                        const filePath = file.nativePath;
                        console.log("[Read Excel Config] 选择的文件路径:", filePath);
                        selectedFilePath.value = filePath;
                        // 保存文件路径，执行时会通过路径重新获取文件 Entry
                        // 注意：文件 Entry 对象无法序列化，所以只保存路径
                        localConfig.value = {
                            ...localConfig.value,
                            selectedFilePath: filePath,
                            fileMode: "select",
                        };
                        // 清除输入路径模式的相关字段
                        delete localConfig.value.filePath;
                        console.log("[Read Excel Config] 准备 emit 配置:", localConfig.value);
                        emit("update:config", localConfig.value);
                        console.log("[Read Excel Config] 文件选择成功，配置已更新:", localConfig.value);
                    } else {
                        console.log("[Read Excel Config] 未选择文件或文件路径无效");
                    }
                })
                .catch((error: any) => {
                    console.error("[Read Excel] 选择文件失败:", error);
                });
        },
        { commandName: "selectExcelFile" }
    );
}

function onFilePathChange(event: Event) {
    const target = event.target as any;
    const value = target.getAttribute("value") || "";
    emit("update:config", { ...localConfig.value, filePath: value });
}

function onSheetModeChange(value: string) {
    localConfig.value = { ...localConfig.value, sheetMode: value };
    if (value === "all") {
        delete localConfig.value.sheetNames;
    }
    emit("update:config", localConfig.value);
}

function onSheetNamesChange(event: Event) {
    const target = event.target as any;
    const value = target.getAttribute("value") || "";
    emit("update:config", { ...localConfig.value, sheetNames: value });
}

function onHeaderRowChange(event: Event) {
    const target = event.target as any;
    const value = target.getAttribute("value") || "";
    const rowNumber = value ? parseInt(value, 10) : 1;
    emit("update:config", { ...localConfig.value, headerRow: rowNumber });
}

function onOutputFormatChange(value: string) {
    emit("update:config", { ...localConfig.value, outputFormat: value });
}
</script>
