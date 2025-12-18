<template>
    <div class="form-designer">
        <div class="mb-3">
            <sp-field-label class="text-xs">添加控件</sp-field-label>
            <div class="flex flex-row items-center space-x-2" style="margin-top: 4px">
                <sp-dropdown :value="getSelectedFieldTypeLabel()" @click="onFieldTypeClick" style="width: 200px" :key="`dropdown-${selectedFieldType}`">
                    <sp-menu slot="options">
                        <sp-menu-item value="" v-bind="!selectedFieldType || selectedFieldType === '' ? { selected: true } : {}">请选择控件类型</sp-menu-item>
                        <sp-menu-item
                            v-for="fieldType in fieldTypeOptions"
                            :key="fieldType.value"
                            :value="fieldType.value"
                            v-bind="selectedFieldType === fieldType.value ? { selected: true } : {}"
                        >
                            {{ fieldType.label }}
                        </sp-menu-item>
                    </sp-menu>
                </sp-dropdown>
                <sp-button size="s" variant="negative" @click="addSelectedField"> 添加 </sp-button>
            </div>
        </div>

        <div v-if="fields.length === 0" class="text-xs text-gray-500 mb-3">从上方下拉框选择控件类型，然后点击"添加"按钮</div>

        <div v-for="(field, index) in fields" :key="field.id" class="field-item mb-3 p-3 border border-gray-300 rounded">
            <div class="flex items-center justify-between mb-2">
                <sp-field-label class="text-xs font-medium"> {{ getFieldTypeLabel(field.type) }} - {{ field.label || field.key || "未命名" }} </sp-field-label>
                <sp-button size="s" variant="negative" @click="() => removeField(index)"> 删除 </sp-button>
            </div>

            <!-- 字段配置 -->
            <div class="space-y-2">
                <div>
                    <sp-field-label for="label" class="text-xs">标签（显示名称）</sp-field-label>
                    <sp-textfield
                        :id="`label-${field.id}`"
                        :value="field.label || ''"
                        @change="(e: any) => updateField(index, 'label', e.target.getAttribute('value') || '')"
                        style="width: 100%"
                        size="s"
                    ></sp-textfield>
                </div>

                <div>
                    <sp-field-label :for="`key-${field.id}`" class="text-xs">字段名（key，用于数据输出）</sp-field-label>
                    <sp-textfield
                        :id="`key-${field.id}`"
                        :value="field.key || ''"
                        @change="(e: any) => updateField(index, 'key', e.target.getAttribute('value') || '')"
                        style="width: 100%"
                        size="s"
                    ></sp-textfield>
                </div>

                <!-- 单选/多选/下拉的选项配置 -->
                <div v-if="['radio', 'checkbox', 'select'].includes(field.type)">
                    <sp-field-label class="text-xs">选项（格式：值:名称，每行一个，例如：value1:选项1）</sp-field-label>
                    <sp-textarea
                        :value="formatOptionsForEdit(field.options || [])"
                        @change="(e: any) => updateFieldOptions(index, e.target.getAttribute('value') || '')"
                        style="width: 100%; min-height: 80px"
                    ></sp-textarea>
                    <div class="text-xs text-gray-500 mt-1">
                        示例：<br />
                        option1:选项一<br />
                        option2:选项二
                    </div>
                </div>

                <!-- 文件选择器配置 -->
                <div v-if="field.type === 'file'">
                    <sp-field-label class="text-xs">选择模式</sp-field-label>
                    <sp-radio-group :value="field.multiple ? 'multiple' : 'single'" style="display: flex; flex-direction: row; gap: 12px; margin-top: 4px">
                        <sp-radio value="single" v-bind="!field.multiple ? { checked: true } : {}" @click="() => updateField(index, 'multiple', false)">
                            单选
                        </sp-radio>
                        <sp-radio value="multiple" v-bind="field.multiple ? { checked: true } : {}" @click="() => updateField(index, 'multiple', true)">
                            多选
                        </sp-radio>
                    </sp-radio-group>
                </div>

                <!-- 必填选项 -->
                <div>
                    <sp-checkbox :checked="field.required || false" @change="(e: any) => updateField(index, 'required', e.target.checked)"> 必填 </sp-checkbox>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from "vue";

const props = defineProps<{
    formFields: any[];
}>();

const emit = defineEmits<{
    (e: "update:formFields", fields: any[]): void;
}>();

const fields = ref<any[]>([]);
const selectedFieldType = ref<string>("");

// 控件类型选项
const fieldTypeOptions = [
    { value: "text", label: "输入框" },
    { value: "radio", label: "单选" },
    { value: "checkbox", label: "多选" },
    { value: "select", label: "下拉选择" },
    { value: "file", label: "文件选择" },
    { value: "folder", label: "文件夹选择" },
];

watch(
    () => props.formFields,
    (newFields) => {
        if (newFields) {
            // 使用深拷贝确保完全独立
            fields.value = JSON.parse(JSON.stringify(newFields));
        } else {
            fields.value = [];
        }
    },
    { immediate: true, deep: true }
);

function getFieldTypeLabel(type: string): string {
    const labels: Record<string, string> = {
        text: "输入框",
        radio: "单选",
        checkbox: "多选",
        select: "下拉选择",
        file: "文件选择",
        folder: "文件夹选择",
    };
    return labels[type] || type;
}

function getSelectedFieldTypeLabel(): string {
    if (!selectedFieldType.value || selectedFieldType.value === "") {
        return "请选择控件类型";
    }
    const option = fieldTypeOptions.find((opt) => opt.value === selectedFieldType.value);
    return option ? option.label : "请选择控件类型";
}

function onFieldTypeClick(e: Event) {
    const menuItem = (e.target as HTMLElement).closest("sp-menu-item");
    if (!menuItem) {
        console.log("[FormDesigner] 未找到 menu-item");
        return;
    }

    const value = menuItem.getAttribute("value");
    if (value === null) {
        console.log("[FormDesigner] value 为 null");
        return;
    }

    // 只更新选择，不立即添加
    const newValue = value || "";
    console.log("[FormDesigner] 选择控件类型:", newValue, "当前值:", selectedFieldType.value);

    // 使用 nextTick 确保响应式更新
    selectedFieldType.value = newValue;

    // 只更新选择，不立即添加
    selectedFieldType.value = newValue;
}

function addSelectedField() {
    // 校验：如果没有选择控件类型，则弹窗提示
    if (!selectedFieldType.value || selectedFieldType.value === "") {
        alert("请先选择要添加的控件类型");
        return;
    }

    // 添加字段（不清除选择，允许连续添加相同类型的控件）
    addField(selectedFieldType.value);
}

function addField(type: string) {
    const newField = {
        id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: type,
        label: "",
        key: "",
        required: false,
    };

    if (type === "radio" || type === "checkbox" || type === "select") {
        (newField as any).options = [];
    }

    if (type === "file") {
        (newField as any).multiple = false;
    }

    fields.value.push(newField);
    // 使用深拷贝确保响应式更新
    emit("update:formFields", JSON.parse(JSON.stringify(fields.value)));
}

function removeField(index: number) {
    if (index >= 0 && index < fields.value.length) {
        // 创建新数组而不是修改原数组
        const newFields = [...fields.value];
        newFields.splice(index, 1);
        fields.value = newFields;
        // 使用深拷贝确保响应式更新
        emit("update:formFields", JSON.parse(JSON.stringify(newFields)));
    }
}

function updateField(index: number, key: string, value: any) {
    if (fields.value[index]) {
        fields.value[index] = { ...fields.value[index], [key]: value };
        // 使用深拷贝确保响应式更新
        emit("update:formFields", JSON.parse(JSON.stringify(fields.value)));
    }
}

function formatOptionsForEdit(options: any[]): string {
    if (!options || options.length === 0) return "";
    return options
        .map((opt) => {
            if (typeof opt === "string") {
                // 兼容旧格式：只有值，没有名称
                return opt;
            } else if (opt && typeof opt === "object") {
                // 新格式：{value: "xxx", label: "yyy"}
                return `${opt.value || opt.name || ""}:${opt.label || opt.name || ""}`;
            }
            return "";
        })
        .filter((line) => line.length > 0)
        .join("\n");
}

function updateFieldOptions(index: number, optionsText: string) {
    if (fields.value[index]) {
        // 处理所有类型的换行符：\r\n, \r, \n
        const lines = optionsText
            .replace(/\r\n/g, "\n") // 先统一 \r\n 为 \n
            .replace(/\r/g, "\n") // 再统一 \r 为 \n
            .split("\n"); // 最后按 \n 分割

        const options = lines
            .map((line) => {
                // 移除所有空白字符（包括 \r, \n, \t, 空格等）
                return line.replace(/[\r\n\t]/g, "").trim();
            })
            .filter((line) => line.length > 0)
            .map((line) => {
                // 解析 "value:label" 格式
                const colonIndex = line.indexOf(":");
                if (colonIndex > 0 && colonIndex < line.length - 1) {
                    const value = line.substring(0, colonIndex).trim();
                    const label = line.substring(colonIndex + 1).trim();
                    return { value, label: label || value };
                } else {
                    // 如果没有冒号，则值就是名称
                    return { value: line, label: line };
                }
            });
        fields.value[index] = { ...fields.value[index], options };
        // 使用深拷贝确保响应式更新
        emit("update:formFields", JSON.parse(JSON.stringify(fields.value)));
    }
}
</script>

<style scoped>
.field-item {
    background-color: rgba(0, 0, 0, 0.02);
}
</style>
