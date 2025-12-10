<template>
    <div class="flex flex-col space-y-3 p-2">
        <div class="flex items-center space-x-2">
            <sp-label class="shrink-0">触发间隔</sp-label>
            <sp-dropdown>
                <sp-menu-item
                    v-for="option in intervalOptions"
                    :key="option.value"
                    :value="option.value"
                    v-bind="intervalType === option.value ? { selected: true } : {}"
                    @click="() => onIntervalTypeChange(option.value)"
                >
                    {{ option.label }}
                </sp-menu-item>
            </sp-dropdown>
        </div>
        <div v-if="intervalType === 'seconds'" class="flex items-center space-x-2">
            <sp-label class="shrink-0">秒数</sp-label>
            <sp-textfield type="number" :value="secondsInterval" @change="onSecondsIntervalChange" style="width: 100px" />
        </div>
        <div v-if="intervalType === 'minutes'" class="flex items-center space-x-2">
            <sp-label class="shrink-0">分钟数</sp-label>
            <sp-textfield type="number" :value="minutesInterval" @change="onMinutesIntervalChange" style="width: 100px" />
        </div>
        <div v-if="intervalType === 'hours'" class="flex items-center space-x-2">
            <sp-label class="shrink-0">小时数</sp-label>
            <sp-textfield type="number" :value="hoursInterval" @change="onHoursIntervalChange" style="width: 100px" />
        </div>
        <div v-if="intervalType === 'days'" class="flex items-center space-x-2">
            <sp-label class="shrink-0">天数</sp-label>
            <sp-textfield type="number" :value="daysInterval" @change="onDaysIntervalChange" style="width: 100px" />
        </div>
        <div v-if="intervalType === 'cron'" class="flex flex-col space-y-2">
            <sp-label class="text-xs">Cron 表达式</sp-label>
            <sp-textfield :value="cronExpression" @change="onCronExpressionChange" placeholder="例如: 0 */5 * * * *" />
            <sp-label class="text-xs text-gray-500">
                格式: [秒] [分] [时] [日] [月] [周]
                <br />
                参考: <a href="https://crontab.guru/" target="_blank" class="text-blue-500">crontab.guru</a>
            </sp-label>
        </div>
        <sp-label class="text-xs text-gray-500">
            注意：定时触发器需要在工作流激活后才会自动运行。测试时可以手动点击"运行工作流"按钮。
        </sp-label>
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

const localConfig = ref<Record<string, any>>({
    intervalType: "minutes",
    secondsInterval: 30,
    minutesInterval: 5,
    hoursInterval: 1,
    daysInterval: 1,
    cronExpression: "",
});

watch(
    () => props.config,
    (c) => {
        if (c) {
            localConfig.value = {
                intervalType: c.intervalType ?? "minutes",
                secondsInterval: c.secondsInterval ?? 30,
                minutesInterval: c.minutesInterval ?? 5,
                hoursInterval: c.hoursInterval ?? 1,
                daysInterval: c.daysInterval ?? 1,
                cronExpression: c.cronExpression ?? "",
            };
        }
    },
    { immediate: true, deep: true }
);

const intervalType = computed(() => localConfig.value.intervalType);
const secondsInterval = computed(() => String(localConfig.value.secondsInterval));
const minutesInterval = computed(() => String(localConfig.value.minutesInterval));
const hoursInterval = computed(() => String(localConfig.value.hoursInterval));
const daysInterval = computed(() => String(localConfig.value.daysInterval));
const cronExpression = computed(() => localConfig.value.cronExpression);

const intervalOptions = [
    { label: "秒", value: "seconds" },
    { label: "分钟", value: "minutes" },
    { label: "小时", value: "hours" },
    { label: "天", value: "days" },
    { label: "Cron", value: "cron" },
];

function onIntervalTypeChange(val: string) {
    localConfig.value = { ...localConfig.value, intervalType: val };
    emit("update:config", localConfig.value);
}

function onSecondsIntervalChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "30";
    localConfig.value = { ...localConfig.value, secondsInterval: val ? Number(val) : 30 };
    emit("update:config", localConfig.value);
}

function onMinutesIntervalChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "5";
    localConfig.value = { ...localConfig.value, minutesInterval: val ? Number(val) : 5 };
    emit("update:config", localConfig.value);
}

function onHoursIntervalChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "1";
    localConfig.value = { ...localConfig.value, hoursInterval: val ? Number(val) : 1 };
    emit("update:config", localConfig.value);
}

function onDaysIntervalChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "1";
    localConfig.value = { ...localConfig.value, daysInterval: val ? Number(val) : 1 };
    emit("update:config", localConfig.value);
}

function onCronExpressionChange(e: Event) {
    const target = e.target as any;
    const val = target.getAttribute("value") || "";
    localConfig.value = { ...localConfig.value, cronExpression: val };
    emit("update:config", localConfig.value);
}
</script>
