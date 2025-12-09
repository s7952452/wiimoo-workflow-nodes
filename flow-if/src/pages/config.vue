<template>
    <div class="flex flex-col space-y-3 p-2 w-full">
        <!-- 条件类型选择 -->
        <div class="flex flex-col">
            <div>
                <sp-label class="text-xs">条件类型</sp-label>
                <sp-radio-group :value="localConfig.conditionType || ConditionType.simple.value" style="display: flex; flex-direction: row; flex-wrap: wrap">
                    <sp-radio
                        :value="ConditionType.expression.value"
                        v-bind="(localConfig.conditionType || ConditionType.simple.value) === ConditionType.expression.value ? { checked: true } : {}"
                        @change="(e) => onConditionTypeSelect(e, ConditionType.expression.value)"
                        @click="() => onConditionTypeSelectDirect(ConditionType.expression.value)"
                        style="margin-right: 8px"
                    >
                        {{ ConditionType.expression.label }}
                    </sp-radio>
                    <sp-radio
                        :value="ConditionType.simple.value"
                        v-bind="(localConfig.conditionType || ConditionType.simple.value) === ConditionType.simple.value ? { checked: true } : {}"
                        @change="(e) => onConditionTypeSelect(e, ConditionType.simple.value)"
                        @click="() => onConditionTypeSelectDirect(ConditionType.simple.value)"
                    >
                        {{ ConditionType.simple.label }}
                    </sp-radio>
                </sp-radio-group>
            </div>
        </div>
        <!-- 条件表达式输入 -->
        <div v-if="localConfig.conditionType === ConditionType.expression.value" class="flex flex-col justify-center items-center space-y-2">
            <sp-textarea :value="localConfig.expression" @change="onExpressionChange" style="width: 100%; max-width: 100%" />
            <sp-label class="text-xs text-gray-500 mt-1"> 支持JavaScript表达式 </sp-label>
        </div>

        <!-- 简单比较模式 -->
        <div v-if="localConfig.conditionType === ConditionType.simple.value" class="flex flex-col space-y-4">
            <!-- 条件列表 -->
            <div v-for="(condition, index) in localConfig.simpleConditions" :key="index" class="flex flex-col space-y-2">
                <!-- 连接符选择（第二个及后续条件显示） -->
                <div v-if="index > 0" class="flex justify-center">
                    <div style="width: 100%; max-width: 200px">
                        <sp-dropdown
                            :value="localConfig.simpleConditions[index].lastConditionConnector || Connector.AND.value"
                            @change="(e) => onConnectorChange(e, index)"
                            style="width: 100%"
                        >
                            <sp-menu slot="options">
                                <sp-menu-item
                                    v-for="connector in connectorOptions"
                                    :key="connector.value"
                                    :value="connector.value"
                                    v-bind="
                                        (localConfig.simpleConditions[index].lastConditionConnector || Connector.AND.value) === connector.value
                                            ? { selected: true }
                                            : {}
                                    "
                                >
                                    {{ connector.label }}
                                </sp-menu-item>
                            </sp-menu>
                        </sp-dropdown>
                    </div>
                </div>
                <!-- 条件块 -->
                <div class="flex items-center space-x-2">
                    <!-- 删除按钮 -->
                    <div v-if="localConfig.simpleConditions.length > 1" class="flex-shrink-0">
                        <span class="text-red-500 cursor-pointer text-lg font-bold hover:text-red-700" @click="removeCondition(index)">×</span>
                    </div>
                    <!-- 条件内容 -->
                    <div class="flex flex-col space-y-2 flex-1 min-w-0">
                        <sp-textfield :value="condition.param1" @change="(e) => onFieldChange(e, index, 'param1')" style="width: 100%" />
                        <!-- 格式选项和对比符放在一行 -->
                        <div class="flex items-center space-x-2">
                            <div class="w-1/3 flex-shrink-0">
                                <sp-dropdown
                                    :value="condition.param2Type || Param2Type.string.value"
                                    @change="(e) => onParam2TypeChange(e, index)"
                                    style="width: 100%"
                                >
                                    <sp-menu slot="options">
                                        <sp-menu-item
                                            v-for="type in param2FormatOptions"
                                            :key="type.value"
                                            :value="type.value"
                                            v-bind="(condition.param2Type || Param2Type.string.value) === type.value ? { selected: true } : {}"
                                        >
                                            {{ type.label }}
                                        </sp-menu-item>
                                    </sp-menu>
                                </sp-dropdown>
                            </div>
                            <div class="flex-1 min-w-0">
                                <sp-dropdown
                                    :value="condition.operator || Operator.equal.value"
                                    @change="(e) => onOperatorChange(e, index)"
                                    style="width: 100%"
                                >
                                    <sp-menu slot="options">
                                        <sp-menu-item
                                            v-for="op in operatorOptions"
                                            :key="op.value"
                                            :value="op.value"
                                            v-bind="(condition.operator || Operator.equal.value) === op.value ? { selected: true } : {}"
                                        >
                                            {{ op.label }}
                                        </sp-menu-item>
                                    </sp-menu>
                                </sp-dropdown>
                            </div>
                        </div>
                        <sp-textfield :value="condition.param2" @change="(e) => onFieldChange(e, index, 'param2')" style="width: 100%" />
                    </div>
                </div>
            </div>

            <!-- 添加条件按钮 -->
            <div class="flex justify-center">
                <sp-button size="s" variant="secondary" @click="addCondition"> 添加条件 </sp-button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, nextTick } from "vue";
import { ConditionType, Connector, Param2Type, Param2FormatType, Operator } from "./constants";

const props = defineProps<{
    // 在主流程中会传入 node 和 config；在独立调试时可以只传 nodeId + config
    nodeId?: string;
    node?: { id: string } | null;
    config: Record<string, any>;
}>();

const emit = defineEmits<{
    (e: "update:config", config: Record<string, any>): void;
}>();

// 兼容两种调用方式，优先使用 nodeId，其次使用 node.id
const effectiveNodeId = computed(() => props.nodeId ?? props.node?.id ?? "");

// 标志：是否正在本地更新（避免 watch 覆盖本地更新）
const isLocalUpdating = ref(false);

// 使用ref来管理本地状态
const localConfig = ref<{
    conditionType: string;
    simpleConditions?: Array<{ param1: string; operator: string; param2: string; param2Type?: string; lastConditionConnector?: string }>;
    expression?: string;
}>({
    conditionType: ConditionType.simple.value,
    simpleConditions: [
        {
            param1: "",
            operator: Operator.equal.value,
            param2: "",
            param2Type: Param2Type.string.value,
        },
    ],
});

// 同步外部配置到本地状态，确保所有属性都有默认值
// 注意：这个 watch 主要用于初始化时同步外部配置，以及外部配置真正改变时同步
// 本地更新时，localConfig 已经更新，视图会立即响应，不需要等待 props.config 更新
watch(
    () => props.config,
    (newConfig, oldConfig) => {
        // 如果正在本地更新，跳过 watch（避免覆盖本地更新）
        if (isLocalUpdating.value) {
            console.log("[flow-if] watch skipped because isLocalUpdating is true");
            return;
        }

        // 如果 newConfig 的 conditionType 与当前 localConfig 相同，说明是本地更新触发的，跳过
        if (newConfig && newConfig.conditionType === localConfig.value.conditionType) {
            console.log("[flow-if] watch skipped because conditionType matches localConfig (likely from local update)");
            return;
        }

        console.log("[flow-if] watch triggered, newConfig:", newConfig, "oldConfig:", oldConfig, "current localConfig:", localConfig.value);

        if (newConfig) {
            // 确保条件类型有默认值
            const conditionType = newConfig.conditionType || ConditionType.simple.value;

            // 确保简单条件有默认值，并确保每个条件的所有属性都有默认值
            let simpleConditions = newConfig.simpleConditions;
            if (!simpleConditions || simpleConditions.length === 0) {
                simpleConditions = [
                    {
                        param1: "",
                        operator: Operator.equal.value,
                        param2: "",
                        param2Type: Param2Type.string.value,
                    },
                ];
            } else {
                // 确保每个条件的所有属性都有默认值
                simpleConditions = simpleConditions.map((condition: any, index: number) => ({
                    param1: condition.param1 || "",
                    operator: condition.operator || Operator.equal.value,
                    param2: condition.param2 || "",
                    param2Type: condition.param2Type || Param2Type.string.value,
                    // 第一个条件不需要连接符，后续条件需要连接符（默认 AND）
                    lastConditionConnector: index > 0 ? condition.lastConditionConnector || Connector.AND.value : undefined,
                }));
            }

            // 只在值真正改变时才更新，避免循环更新
            const newLocalConfig = {
                conditionType,
                simpleConditions,
                expression: newConfig.expression || "",
            };

            // 检查是否真的改变了（使用条件类型和表达式作为主要判断，避免对象比较的复杂性）
            if (
                localConfig.value.conditionType !== conditionType ||
                localConfig.value.expression !== (newConfig.expression || "") ||
                JSON.stringify(localConfig.value.simpleConditions) !== JSON.stringify(simpleConditions)
            ) {
                console.log("[flow-if] watch updating localConfig from", localConfig.value, "to", newLocalConfig);
                localConfig.value = newLocalConfig;
            } else {
                console.log("[flow-if] watch skipped update because values are the same");
            }
        } else {
            // 如果没有配置，使用完全默认值
            const defaultConfig = {
                conditionType: ConditionType.simple.value,
                simpleConditions: [
                    {
                        param1: "",
                        operator: Operator.equal.value,
                        param2: "",
                        param2Type: Param2Type.string.value,
                    },
                ],
                expression: "",
            };

            // 检查是否真的改变了
            if (
                localConfig.value.conditionType !== defaultConfig.conditionType ||
                localConfig.value.expression !== defaultConfig.expression ||
                JSON.stringify(localConfig.value.simpleConditions) !== JSON.stringify(defaultConfig.simpleConditions)
            ) {
                localConfig.value = defaultConfig;
            }
        }
    },
    { immediate: true, deep: true }
);

// 选项数组（用于下拉菜单）
const connectorOptions = computed(() => Object.values(Connector));
const operatorOptions = computed(() => Object.values(Operator));
const param2FormatOptions = computed(() => Object.values(Param2FormatType));

// 事件处理函数
function onConditionTypeChange(e: Event) {
    const target = e.target as any;
    // 根据 RadioGroup.vue 的实现，尝试多种方式获取值
    const value = target?.value ?? target?.getAttribute?.("value") ?? ConditionType.simple.value;
    if (value && localConfig.value.conditionType !== value) {
        localConfig.value.conditionType = value;
        emit("update:config", localConfig.value);
    }
}

// 直接处理单选框选择（参考 Radio.vue 的实现）
function onConditionTypeSelect(event: any, value: string) {
    // 检查是否真的被选中了（参考 Radio.vue 的 handleChange 实现）
    const el = event?.currentTarget || event?.target;
    const checked = el && (el.checked === true || el.hasAttribute?.("checked")) ? true : false;
    if (checked && localConfig.value.conditionType !== value) {
        // 设置标志，防止 watch 覆盖本地更新
        isLocalUpdating.value = true;

        // 使用对象展开确保响应式更新
        localConfig.value = {
            ...localConfig.value,
            conditionType: value,
        };
        emit("update:config", { ...localConfig.value });

        // 延迟重置标志
        nextTick(() => {
            setTimeout(() => {
                isLocalUpdating.value = false;
            }, 100);
        });
    }
}

// 直接处理点击事件（备用方案，确保点击能触发）
function onConditionTypeSelectDirect(value: string) {
    console.log("[flow-if] onConditionTypeSelectDirect called, value:", value, "current:", localConfig.value.conditionType);
    if (localConfig.value.conditionType !== value) {
        // 设置标志，防止 watch 覆盖本地更新
        isLocalUpdating.value = true;

        // 直接更新 localConfig，不等待 props.config 更新
        // 使用对象展开确保响应式更新
        const newConfig = {
            ...localConfig.value,
            conditionType: value,
        };
        console.log("[flow-if] updating localConfig to:", newConfig);
        localConfig.value = newConfig;

        // 立即触发更新事件，传递完整的配置对象
        const updatedConfig = { ...localConfig.value };
        console.log("[flow-if] emitting update:config with:", updatedConfig);
        emit("update:config", updatedConfig);

        // 使用 nextTick 确保视图更新，然后重置标志
        nextTick(() => {
            console.log("[flow-if] after nextTick, localConfig.conditionType:", localConfig.value.conditionType);
            // 延迟重置标志，确保 watch 不会立即覆盖
            setTimeout(() => {
                isLocalUpdating.value = false;
                console.log("[flow-if] isLocalUpdating reset to false");
            }, 100);
        });
    }
}

function onExpressionChange(e: Event) {
    const target = e.target as any;
    const newExpression = (target.getAttribute("value") || target.value || "").toString();
    localConfig.value = {
        ...localConfig.value,
        expression: newExpression,
        conditionType: ConditionType.expression.value,
    };
    emit("update:config", localConfig.value);
}

function onFieldChange(e: Event, index: number, field: "param1" | "param2") {
    const target = e.target as any;
    const newValue = (target.getAttribute("value") || target.value || "").toString();
    if (localConfig.value.simpleConditions && localConfig.value.simpleConditions[index]) {
        localConfig.value.simpleConditions[index][field] = newValue;
        emit("update:config", localConfig.value);
    }
}

function onOperatorChange(e: Event, index: number) {
    const target = e.target as any;
    const val = target.getAttribute("value") || target.value || Operator.equal.value;
    if (localConfig.value.simpleConditions && localConfig.value.simpleConditions[index]) {
        localConfig.value.simpleConditions[index].operator = val;
        emit("update:config", localConfig.value);
    }
}

function onConnectorChange(e: Event, index: number) {
    const target = e.target as any;
    const val = target.getAttribute("value") || target.value || Connector.AND.value;
    if (localConfig.value.simpleConditions && localConfig.value.simpleConditions[index]) {
        localConfig.value.simpleConditions[index].lastConditionConnector = val;
        emit("update:config", localConfig.value);
    }
}

function onParam2TypeChange(e: Event, index: number) {
    const target = e.target as any;
    const val = target.getAttribute("value") || target.value || Param2Type.string.value;
    if (localConfig.value.simpleConditions && localConfig.value.simpleConditions[index]) {
        localConfig.value.simpleConditions[index].param2Type = val;
        emit("update:config", localConfig.value);
    }
}

function addCondition() {
    if (!localConfig.value.simpleConditions) {
        localConfig.value.simpleConditions = [];
    }
    // 为新添加的条件设置默认值
    const newCondition = {
        param1: "",
        operator: Operator.equal.value,
        param2: "",
        param2Type: Param2Type.string.value,
        lastConditionConnector: Connector.AND.value, // 新添加的条件默认使用 AND 连接符
    };
    localConfig.value.simpleConditions.push(newCondition);
    emit("update:config", localConfig.value);
}

function removeCondition(index: number) {
    localConfig.value.simpleConditions?.splice(index, 1);
    emit("update:config", localConfig.value);
}
</script>

<style scoped></style>
