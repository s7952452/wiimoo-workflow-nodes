<template>
    <div class="space-y-3 p-2">
        <div>
            <sp-label class="text-xs">文档来源</sp-label>
            <sp-radio-group :value="docMode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="active"
                    v-bind="docMode === 'active' ? { checked: true } : {}"
                    @click="() => onDocModeChange('active')"
                    style="margin-right: 8px"
                >
                    激活文档
                </sp-radio>
                <sp-radio
                    value="input"
                    v-bind="docMode === 'input' ? { checked: true } : {}"
                    @click="() => onDocModeChange('input')"
                >
                    输入
                </sp-radio>
            </sp-radio-group>
        </div>

        <div v-if="docMode === 'input'">
            <sp-label class="text-xs">文档ID</sp-label>
            <sp-textfield :value="docInput" @change="onDocInputChange">
                <sp-label slot="label">文档ID或表达式（如：123 或 {{ "$node('节点ID').json.document.id" }}）</sp-label>
            </sp-textfield>
        </div>

        <div>
            <sp-label class="text-xs">图层来源</sp-label>
            <sp-radio-group :value="layerMode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="active"
                    v-bind="layerMode === 'active' ? { checked: true } : {}"
                    @click="() => onLayerModeChange('active')"
                    style="margin-right: 8px"
                >
                    激活图层
                </sp-radio>
                <sp-radio
                    value="input"
                    v-bind="layerMode === 'input' ? { checked: true } : {}"
                    @click="() => onLayerModeChange('input')"
                >
                    输入
                </sp-radio>
            </sp-radio-group>
        </div>

        <div v-if="layerMode === 'input'">
            <sp-label class="text-xs">图层ID</sp-label>
            <sp-textfield :value="layerInput" @change="onLayerInputChange">
                <sp-label slot="label">图层ID或表达式（如：456 或 {{ "$node('节点ID').json.layerId" }}）</sp-label>
            </sp-textfield>
        </div>

        <div class="mt-2 p-2 bg-gray-50 rounded text-xs">
            <sp-label class="font-medium">说明：</sp-label>
            <div class="mt-1 text-gray-600">
                <div>• 激活模式需要在 Photoshop 中先打开文档或选中图层</div>
                <div>• 输入模式可直接输入数字ID，或使用表达式（{{ }}）</div>
                <div>• 表达式可从查询图层节点获取ID</div>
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

const docMode = computed(() => {
    // 兼容旧配置：如果有 manual 或 expression 模式，转换为 input
    const mode = localConfig.value?.docMode ?? "active";
    if (mode === "manual" || mode === "expression") {
        return "input";
    }
    return mode;
});
const layerMode = computed(() => {
    // 兼容旧配置：如果有 manual 或 expression 模式，转换为 input
    const mode = localConfig.value?.layerMode ?? "active";
    if (mode === "manual" || mode === "expression") {
        return "input";
    }
    return mode;
});

// 合并 docId 和 docExpression 为 docInput
const docInput = computed(() => {
    if (localConfig.value?.docInput) {
        return localConfig.value.docInput;
    }
    if (localConfig.value?.docExpression) {
        return localConfig.value.docExpression;
    }
    if (localConfig.value?.docId) {
        return String(localConfig.value.docId);
    }
    return "";
});

// 合并 layerId 和 layerExpression 为 layerInput
const layerInput = computed(() => {
    if (localConfig.value?.layerInput) {
        return localConfig.value.layerInput;
    }
    if (localConfig.value?.layerExpression) {
        return localConfig.value.layerExpression;
    }
    if (localConfig.value?.layerId) {
        return String(localConfig.value.layerId);
    }
    return "";
});

function onDocModeChange(val: string) {
    localConfig.value = { ...localConfig.value, docMode: val };
    emit("update:config", localConfig.value);
}

function onLayerModeChange(val: string) {
    localConfig.value = { ...localConfig.value, layerMode: val };
    emit("update:config", localConfig.value);
}

function onDocInputChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    // 保存到 docInput，并清理旧的 docId 和 docExpression
    localConfig.value = {
        ...localConfig.value,
        docInput: val,
        // 清理旧字段以保持配置干净
        docId: undefined,
        docExpression: undefined,
    };
    emit("update:config", localConfig.value);
}

function onLayerInputChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    // 保存到 layerInput，并清理旧的 layerId 和 layerExpression
    localConfig.value = {
        ...localConfig.value,
        layerInput: val,
        // 清理旧字段以保持配置干净
        layerId: undefined,
        layerExpression: undefined,
    };
    emit("update:config", localConfig.value);
}
</script>
