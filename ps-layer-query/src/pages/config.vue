<template>
    <div class="space-y-3 p-2">
        <div>
            <sp-label class="text-xs">文档来源</sp-label>
            <sp-radio-group :value="mode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="active"
                    v-bind="mode === 'active' ? { checked: true } : {}"
                    @click="() => onModeChange('active')"
                    style="margin-right: 8px"
                >
                    活动文档
                </sp-radio>
                <sp-radio
                    value="expression"
                    v-bind="mode === 'expression' ? { checked: true } : {}"
                    @click="() => onModeChange('expression')"
                >
                    表达式
                </sp-radio>
            </sp-radio-group>
        </div>

        <div v-if="mode === 'expression'">
            <sp-label class="text-xs">文档ID表达式</sp-label>
            <sp-textfield :value="docExpression" @change="onDocExpressionChange" />
        </div>

        <div>
            <sp-label class="text-xs">图层名称过滤（可选）</sp-label>
            <sp-textfield :value="nameFilter" @change="onNameFilterChange" />
        </div>

        <div>
            <sp-label class="text-xs">图层类型过滤（可选）</sp-label>
            <div class="flex flex-col space-y-1 mt-1">
                <sp-checkbox
                    v-for="kind in layerKindOptions"
                    :key="kind.value"
                    :checked="layerKinds.includes(kind.value)"
                    @change="() => onLayerKindToggle(kind.value)"
                >
                    {{ kind.label }}
                </sp-checkbox>
            </div>
        </div>

        <div>
            <sp-label class="text-xs">图层层级过滤（可选）</sp-label>
            <sp-radio-group :value="layerDepthMode" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    value="none"
                    v-bind="layerDepthMode === 'none' ? { checked: true } : {}"
                    @click="() => onLayerDepthModeChange('none')"
                    style="margin-right: 8px"
                >
                    不限制
                </sp-radio>
                <sp-radio
                    value="exact"
                    v-bind="layerDepthMode === 'exact' ? { checked: true } : {}"
                    @click="() => onLayerDepthModeChange('exact')"
                    style="margin-right: 8px"
                >
                    指定层级
                </sp-radio>
                <sp-radio
                    value="range"
                    v-bind="layerDepthMode === 'range' ? { checked: true } : {}"
                    @click="() => onLayerDepthModeChange('range')"
                >
                    层级范围
                </sp-radio>
            </sp-radio-group>
            <div v-if="layerDepthMode === 'exact'" class="mt-2">
                <sp-textfield
                    type="number"
                    :value="layerDepth !== undefined ? String(layerDepth) : ''"
                    @change="onLayerDepthChange"
                    style="width: 100%"
                >
                    <sp-label slot="label">层级（0=顶层，1=第一层组内，以此类推）</sp-label>
                </sp-textfield>
            </div>
            <div v-if="layerDepthMode === 'range'" class="mt-2 flex space-x-2">
                <div style="flex: 1">
                    <sp-textfield
                        type="number"
                        :value="layerDepthMin !== undefined ? String(layerDepthMin) : ''"
                        @change="onLayerDepthMinChange"
                        style="width: 100%"
                    >
                        <sp-label slot="label">最小层级</sp-label>
                    </sp-textfield>
                </div>
                <div style="flex: 1">
                    <sp-textfield
                        type="number"
                        :value="layerDepthMax !== undefined ? String(layerDepthMax) : ''"
                        @change="onLayerDepthMaxChange"
                        style="width: 100%"
                    >
                        <sp-label slot="label">最大层级</sp-label>
                    </sp-textfield>
                </div>
            </div>
        </div>

        <div>
            <sp-label class="text-xs">其他选项</sp-label>
            <sp-checkbox :checked="selectedOnly" @change="onSelectedOnlyChange">仅查询选中的图层</sp-checkbox>
        </div>

        <div class="mt-2 p-2 bg-gray-50 rounded text-xs">
            <sp-label class="font-medium">说明：</sp-label>
            <div class="mt-1 text-gray-600">
                <div>• 未设置任何条件时，返回所有图层</div>
                <div>• 名称、类型、层级三个条件可同时使用（AND逻辑）</div>
                <div>• 层级说明：0=顶层，1=第一层组内，2=第二层组内，以此类推</div>
                <div>• 输出数据 = 输入数据 + 查询到的图层信息（包含层级信息）</div>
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

const layerKindOptions = [
    { label: "像素图层", value: "PIXEL" },
    { label: "调整图层", value: "ADJUSTMENT" },
    { label: "文字图层", value: "TEXT" },
    { label: "矢量图层", value: "VECTOR" },
    { label: "智能对象", value: "SMARTOBJECT" },
    { label: "组", value: "GROUP" },
];

const mode = computed(() => localConfig.value?.mode ?? "active");
const docExpression = computed(() => localConfig.value?.docExpression ?? "");
const nameFilter = computed(() => localConfig.value?.nameFilter ?? "");
const layerKinds = computed(() => localConfig.value?.layerKinds ?? []);
const selectedOnly = computed(() => localConfig.value?.selectedOnly ?? false);
const layerDepthMode = computed(() => localConfig.value?.layerDepthMode ?? "none");
const layerDepth = computed(() => localConfig.value?.layerDepth);
const layerDepthMin = computed(() => localConfig.value?.layerDepthMin);
const layerDepthMax = computed(() => localConfig.value?.layerDepthMax);

function onModeChange(val: string) {
    localConfig.value = { ...localConfig.value, mode: val };
    emit("update:config", localConfig.value);
}

function onDocExpressionChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, docExpression: val };
    emit("update:config", localConfig.value);
}

function onNameFilterChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, nameFilter: val };
    emit("update:config", localConfig.value);
}

function onLayerKindToggle(kind: string) {
    const current = layerKinds.value;
    const newKinds = current.includes(kind) ? current.filter((k) => k !== kind) : [...current, kind];
    localConfig.value = { ...localConfig.value, layerKinds: newKinds };
    emit("update:config", localConfig.value);
}

function onSelectedOnlyChange(e: Event) {
    const target = e.target as any;
    const checked = target.checked === true;
    localConfig.value = { ...localConfig.value, selectedOnly: checked };
    emit("update:config", localConfig.value);
}

function onLayerDepthModeChange(val: string) {
    localConfig.value = { ...localConfig.value, layerDepthMode: val };
    emit("update:config", localConfig.value);
}

function onLayerDepthChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    const numVal = val === "" ? undefined : Number(val);
    localConfig.value = { ...localConfig.value, layerDepth: numVal };
    emit("update:config", localConfig.value);
}

function onLayerDepthMinChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    const numVal = val === "" ? undefined : Number(val);
    localConfig.value = { ...localConfig.value, layerDepthMin: numVal };
    emit("update:config", localConfig.value);
}

function onLayerDepthMaxChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    const numVal = val === "" ? undefined : Number(val);
    localConfig.value = { ...localConfig.value, layerDepthMax: numVal };
    emit("update:config", localConfig.value);
}
</script>
