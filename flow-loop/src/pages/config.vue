<template>
    <div class="space-y-3 p-2">
        <!-- 循环模式选择 -->
        <div>
            <sp-label class="text-xs mb-1">循环模式</sp-label>
            <sp-radio-group :value="localConfig.loopMode || LOOP_MODE.BATCH" style="display: flex; flex-direction: row; flex-wrap: wrap">
                <sp-radio
                    :value="LOOP_MODE.BATCH"
                    v-bind="(localConfig.loopMode || LOOP_MODE.BATCH) === LOOP_MODE.BATCH ? { checked: true } : {}"
                    @click="() => onLoopModeChange(LOOP_MODE.BATCH)"
                    style="margin-right: 8px"
                >
                    数据分割
                </sp-radio>
                <sp-radio
                    :value="LOOP_MODE.FIXED"
                    v-bind="(localConfig.loopMode || LOOP_MODE.BATCH) === LOOP_MODE.FIXED ? { checked: true } : {}"
                    @click="() => onLoopModeChange(LOOP_MODE.FIXED)"
                >
                    固定次数
                </sp-radio>
            </sp-radio-group>
        </div>

        <!-- 数据分割模式 -->
        <div v-if="(localConfig.loopMode || LOOP_MODE.BATCH) === LOOP_MODE.BATCH">
            <sp-label class="text-xs mb-1">每组数据量</sp-label>
            <sp-textfield
                :value="batchSizeStr"
                @change="onBatchSizeChange"
                placeholder="例如: 2 或 $items.length / 3"
            />
            <sp-label class="text-xs text-gray-500 mt-1">
                将输入数据按指定数量分组，每次循环处理一组。支持固定数字（如 1、2、10）或变量表达式（如 $items.length、$json.groupSize）
            </sp-label>
        </div>

        <!-- 固定次数模式 -->
        <div v-if="(localConfig.loopMode || LOOP_MODE.BATCH) === LOOP_MODE.FIXED">
            <sp-label class="text-xs mb-1">循环次数</sp-label>
            <sp-textfield
                :value="fixedCountStr"
                @change="onFixedCountChange"
                placeholder="例如: 100 或 $json.repeatTimes"
            />
            <sp-label class="text-xs text-gray-500 mt-1">
                设置固定循环次数，每次将所有输入数据传递给下一个节点。支持固定数字（如 100）或变量表达式（如 $json.repeatTimes、$items.length * 2）
            </sp-label>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";

// 常量定义
const LOOP_MODE = {
    BATCH: "batch",
    FIXED: "fixed",
} as const;

const DEFAULT_BATCH_SIZE = "1";
const DEFAULT_FIXED_COUNT = "1";

const props = defineProps<{
    nodeId?: string;
    node?: { id: string } | null;
    config: Record<string, any>;
}>();

const emit = defineEmits<{
    (e: "update:config", config: Record<string, any>): void;
}>();

// 本地状态管理
const localConfig = ref<Record<string, any>>({
    loopMode: LOOP_MODE.BATCH,
    batchSize: DEFAULT_BATCH_SIZE,
    fixedCount: DEFAULT_FIXED_COUNT,
});

// 同步外部配置到本地状态
watch(
    () => props.config,
    (newConfig) => {
        if (newConfig) {
            localConfig.value = {
                loopMode: newConfig.loopMode ?? LOOP_MODE.BATCH,
                batchSize: newConfig.batchSize ?? DEFAULT_BATCH_SIZE,
                fixedCount: newConfig.fixedCount ?? DEFAULT_FIXED_COUNT,
            };
        }
    },
    { immediate: true, deep: true }
);

// 计算属性
const batchSizeStr = computed(() => {
    const val = localConfig.value.batchSize;
    if (val === undefined || val === null) {
        return DEFAULT_BATCH_SIZE;
    }
    return String(val);
});

const fixedCountStr = computed(() => {
    const val = localConfig.value.fixedCount;
    if (val === undefined || val === null) {
        return DEFAULT_FIXED_COUNT;
    }
    return String(val);
});

// 事件处理函数
function onLoopModeChange(mode: string) {
    localConfig.value.loopMode = mode;
    emit("update:config", { ...localConfig.value });
}

function onBatchSizeChange(e: Event) {
    const target = e.target as HTMLElement;
    const val = String(target.getAttribute("value") || DEFAULT_BATCH_SIZE);
    localConfig.value.batchSize = val;
    emit("update:config", { ...localConfig.value });
}

function onFixedCountChange(e: Event) {
    const target = e.target as HTMLElement;
    const val = String(target.getAttribute("value") || DEFAULT_FIXED_COUNT);
    localConfig.value.fixedCount = val;
    emit("update:config", { ...localConfig.value });
}
</script>

