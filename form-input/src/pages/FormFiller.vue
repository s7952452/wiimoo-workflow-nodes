<template>
    <div class="form-filler">
        <div v-if="formFields.length === 0" class="text-xs text-gray-500 mb-3">请先切换到"设计表单"模式，添加表单控件</div>

        <div v-else class="space-y-4">
            <div v-for="field in normalizedFormFields" :key="field.id" class="form-field">
                <sp-field-label :for="field.id" class="text-xs">
                    {{ field.label || field.key || "未命名字段" }}
                    <span v-if="field.required" class="text-red-500">*</span>
                </sp-field-label>

                <!-- 输入框 -->
                <div v-if="field.type === 'text'" class="mt-1">
                    <sp-textfield
                        :id="field.id"
                        :value="getFieldValue(field.key) || ''"
                        @change="(e: any) => updateFieldValue(field.key, e.target.getAttribute('value') || '')"
                        style="width: 100%"
                        size="s"
                    ></sp-textfield>
                </div>

                <!-- 单选 -->
                <div v-if="field.type === 'radio'" class="mt-1">
                    <sp-radio-group :value="getFieldValue(field.key) || ''" style="display: flex; flex-direction: row; flex-wrap: wrap; gap: 4px">
                        <sp-radio
                            v-for="(option, optIndex) in field.options || []"
                            :key="optIndex"
                            :value="getOptionValue(option)"
                            v-bind="getFieldValue(field.key) === getOptionValue(option) ? { checked: true } : {}"
                            @click="() => updateFieldValue(field.key, getOptionValue(option))"
                            style="margin-right: 8px"
                        >
                            {{ getOptionLabel(option) }}
                        </sp-radio>
                    </sp-radio-group>
                </div>

                <!-- 多选 -->
                <div v-if="field.type === 'checkbox'" class="mt-1">
                    <div style="display: flex; flex-direction: row; flex-wrap: wrap; gap: 4px">
                        <sp-checkbox
                            v-for="(option, optIndex) in field.options || []"
                            :key="optIndex"
                            v-bind="isOptionChecked(field.key, getOptionValue(option)) ? { checked: true } : {}"
                            @change="(e: any) => toggleCheckboxOption(field.key, getOptionValue(option), e)"
                            style="margin-right: 8px"
                        >
                            {{ getOptionLabel(option) }}
                        </sp-checkbox>
                    </div>
                </div>

                <!-- 下拉选择 -->
                <div v-if="field.type === 'select'" class="mt-1">
                    <sp-dropdown :value="getSelectedOptionDisplayValue(field)" @click="(e: any) => onSelectClick(e, field.key)" style="width: 100%">
                        <sp-menu slot="options">
                            <sp-menu-item value="" v-bind="!getFieldValue(field.key) ? { selected: true } : {}"> 请选择 </sp-menu-item>
                            <sp-menu-item
                                v-for="(option, optIndex) in field.options || []"
                                :key="optIndex"
                                :value="String(getOptionValue(option))"
                                v-bind="String(getFieldValue(field.key)) === String(getOptionValue(option)) ? { selected: true } : {}"
                            >
                                {{ getOptionLabel(option) }}
                            </sp-menu-item>
                        </sp-menu>
                    </sp-dropdown>
                </div>

                <!-- 文件选择 -->
                <div v-if="field.type === 'file'" class="mt-1">
                    <sp-button size="s" variant="primary" @click="() => selectFiles(field.key, field.multiple || false)">
                        {{ field.multiple ? "选择文件（多选）" : "选择文件" }}
                    </sp-button>
                    <div v-if="getFieldValue(field.key)" class="mt-2 text-xs text-gray-600">
                        <div v-if="Array.isArray(getFieldValue(field.key))">
                            <div
                                v-for="(file, fileIndex) in getFieldValue(field.key)"
                                :key="fileIndex"
                                class="flex flex-row justify-between items-center space-x-2 mb-1"
                            >
                                <div class="truncate flex-1">{{ file }}</div>
                                <sp-label class="cursor-pointer text-red-500 hover:text-red-700" @click="() => removeFile(field.key, fileIndex)"> × </sp-label>
                            </div>
                        </div>
                        <div v-else class="flex flex-row justify-between items-center space-x-2">
                            <div class="truncate flex-1">{{ getFieldValue(field.key) }}</div>
                            <sp-label class="cursor-pointer text-red-500 hover:text-red-700" @click="() => removeFile(field.key)"> × </sp-label>
                        </div>
                    </div>
                </div>

                <!-- 文件夹选择 -->
                <div v-if="field.type === 'folder'" class="mt-1">
                    <sp-button size="s" variant="primary" @click="() => selectFolder(field.key)"> 选择文件夹 </sp-button>
                    <div v-if="getFieldValue(field.key)" class="mt-2 text-xs text-gray-600 flex flex-row justify-between items-center space-x-2">
                        <div class="truncate flex-1">{{ getFieldValue(field.key) }}</div>
                        <sp-label class="cursor-pointer text-red-500 hover:text-red-700" @click="() => removeFolder(field.key)"> × </sp-label>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, watch } from "vue";

const props = defineProps<{
    formFields: any[];
    formData: Record<string, any>;
}>();

const emit = defineEmits<{
    (e: "update:formData", data: Record<string, any>): void;
}>();

// 规范化选项数据格式（确保选项是对象格式）
function normalizeOptions(options: any[]): any[] {
    if (!options || !Array.isArray(options)) return [];
    return options.map((opt) => {
        if (typeof opt === "string") {
            // 如果是字符串，检查是否是 "value:label" 格式
            const colonIndex = opt.indexOf(":");
            if (colonIndex > 0 && colonIndex < opt.length - 1) {
                const value = opt.substring(0, colonIndex).trim();
                const label = opt.substring(colonIndex + 1).trim();
                return { value, label: label || value };
            } else {
                // 纯字符串，值就是标签
                return { value: opt, label: opt };
            }
        } else if (opt && typeof opt === "object") {
            // 已经是对象格式，但需要检查 label 是否包含需要解析的格式
            let value = opt.value || opt.name || "";
            let label = opt.label || opt.name || opt.value || "";

            // 如果 label 包含换行符或 "value:label" 格式，需要清理
            if (typeof label === "string") {
                // 移除所有换行符和回车符
                label = label.replace(/[\r\n\t]/g, "").trim();

                // 检查 label 是否包含 "value:label" 格式（可能是之前解析错误导致的）
                const colonIndex = label.indexOf(":");
                if (colonIndex > 0 && colonIndex < label.length - 1) {
                    // 如果 label 本身包含冒号，提取冒号后的部分作为真正的 label
                    label = label.substring(colonIndex + 1).trim();
                    // 如果 value 为空，使用冒号前的部分作为 value
                    if (!value) {
                        value = label.substring(0, colonIndex).trim();
                    }
                }
            }

            return {
                value: value || "",
                label: label || value || "",
            };
        }
        return { value: String(opt), label: String(opt) };
    });
}

// 计算规范化后的字段列表
const normalizedFormFields = computed(() => {
    return props.formFields.map((field) => {
        if (field.options && Array.isArray(field.options)) {
            return {
                ...field,
                options: normalizeOptions(field.options),
            };
        }
        return field;
    });
});

// 获取选项的值（兼容旧格式和新格式）
function getOptionValue(option: any): string {
    // 处理 null/undefined
    if (option == null) return "";

    if (typeof option === "string") {
        // 如果是字符串，检查是否是 "value:label" 格式
        const colonIndex = option.indexOf(":");
        if (colonIndex > 0 && colonIndex < option.length - 1) {
            // 如果是 "value:label" 格式，只返回 value 部分
            return option.substring(0, colonIndex).trim();
        }
        // 否则直接返回字符串
        return option;
    } else if (option && typeof option === "object") {
        // 新格式：对象 {value: "...", label: "..."}
        if (option.value !== undefined) return String(option.value);
        if (option.name !== undefined) return String(option.name);
        return "";
    }
    return String(option);
}

// 获取选项的标签（显示名称）
function getOptionLabel(option: any): string {
    // 处理 null/undefined
    if (option == null) return "";

    if (typeof option === "string") {
        // 如果是字符串，检查是否是 "value:label" 格式
        const colonIndex = option.indexOf(":");
        if (colonIndex > 0 && colonIndex < option.length - 1) {
            // 如果是 "value:label" 格式，只返回 label 部分
            const label = option.substring(colonIndex + 1).trim();
            return label || option.substring(0, colonIndex).trim();
        }
        // 否则直接返回字符串
        return option;
    } else if (option && typeof option === "object") {
        // 新格式：对象 {value: "...", label: "..."}
        if (option.label !== undefined) return String(option.label);
        if (option.name !== undefined) return String(option.name);
        if (option.value !== undefined) return String(option.value);
        return "";
    }
    return String(option);
}

function getFieldValue(fieldKey: string): any {
    return props.formData[fieldKey];
}

// 获取下拉框的显示值（用于反显）
function getSelectedOptionDisplayValue(field: any): string {
    const selectedValue = getFieldValue(field.key);
    if (!selectedValue) return "";

    const options = field.options || [];
    for (const option of options) {
        if (String(getOptionValue(option)) === String(selectedValue)) {
            return getOptionLabel(option);
        }
    }
    // 如果找不到匹配的选项，返回原始值
    return String(selectedValue);
}

function updateFieldValue(fieldKey: string, value: any) {
    const newData = { ...props.formData, [fieldKey]: value };
    console.log(`[FormFiller] 更新字段 ${fieldKey}:`, value);
    emit("update:formData", newData);
}

function onSelectClick(e: Event, fieldKey: string) {
    const menuItem = (e.target as HTMLElement).closest("sp-menu-item");
    if (!menuItem) return;

    const value = menuItem.getAttribute("value");
    if (value === null) return;

    const selectedValue = value === "" ? "" : value;
    console.log(`[FormFiller] 下拉框选择: ${fieldKey} = ${selectedValue}`);
    updateFieldValue(fieldKey, selectedValue);
}

function isOptionChecked(fieldKey: string, optionValue: string): boolean {
    const value = getFieldValue(fieldKey);
    if (Array.isArray(value)) {
        // 使用字符串比较确保类型一致
        return value.some((v) => String(v) === String(optionValue));
    }
    return false;
}

function toggleCheckboxOption(fieldKey: string, optionValue: string, e: Event) {
    const target = e.target as HTMLElement;
    const checked = target.getAttribute("checked") === "checked";

    const currentValue = getFieldValue(fieldKey) || [];
    const valueArray = Array.isArray(currentValue) ? [...currentValue] : [];
    const optionValueStr = String(optionValue);

    if (checked) {
        // 检查是否已存在（使用字符串比较）
        if (!valueArray.some((v) => String(v) === optionValueStr)) {
            valueArray.push(optionValue);
        }
    } else {
        // 移除匹配的项（使用字符串比较）
        const index = valueArray.findIndex((v) => String(v) === optionValueStr);
        if (index > -1) {
            valueArray.splice(index, 1);
        }
    }

    console.log(`[FormFiller] 复选框 ${fieldKey} 更新:`, valueArray);
    updateFieldValue(fieldKey, valueArray);
}

function selectFiles(fieldKey: string, multiple: boolean) {
    const ps = require("photoshop");
    const uxpapi = require("uxp");

    ps.core.executeAsModal(
        () => {
            uxpapi.storage.localFileSystem
                .getFileForOpening({ allowMultiple: multiple })
                .then((files: any) => {
                    // 处理单个文件或多个文件的情况
                    let filePaths: string[] = [];

                    if (Array.isArray(files)) {
                        // 多个文件
                        filePaths = files.map((file: any) => file.nativePath);
                    } else if (files && files.nativePath) {
                        // 单个文件
                        filePaths = [files.nativePath];
                    } else {
                        console.warn("[FormFiller] 文件选择返回格式异常:", files);
                        return;
                    }

                    if (multiple) {
                        updateFieldValue(fieldKey, filePaths);
                    } else {
                        updateFieldValue(fieldKey, filePaths[0] || "");
                    }
                })
                .catch((error: any) => {
                    console.error("文件选择失败:", error);
                });
        },
        { commandName: "selectFile" }
    );
}

function selectFolder(fieldKey: string) {
    const ps = require("photoshop");
    const uxpapi = require("uxp");

    ps.core.executeAsModal(
        () => {
            uxpapi.storage.localFileSystem
                .getFolder()
                .then((folder: any) => {
                    const folderPath = folder.nativePath;
                    console.log(`[FormFiller] 文件夹选择: ${fieldKey} = ${folderPath}`);
                    updateFieldValue(fieldKey, folderPath);
                })
                .catch((error: any) => {
                    console.error("文件夹选择失败:", error);
                });
        },
        { commandName: "selectFolder" }
    );
}

function removeFile(fieldKey: string, fileIndex?: number) {
    const currentValue = getFieldValue(fieldKey);

    if (fileIndex !== undefined) {
        // 多选模式：删除指定索引的文件
        if (Array.isArray(currentValue)) {
            const newValue = [...currentValue];
            newValue.splice(fileIndex, 1);
            updateFieldValue(fieldKey, newValue.length > 0 ? newValue : "");
        }
    } else {
        // 单选模式：清空
        updateFieldValue(fieldKey, "");
    }
}

function removeFolder(fieldKey: string) {
    updateFieldValue(fieldKey, "");
}
</script>
