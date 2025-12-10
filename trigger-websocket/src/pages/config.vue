<template>
    <div class="flex flex-col space-y-3 p-2">
        <div class="flex items-center space-x-2">
            <sp-label class="shrink-0">WebSocket URL</sp-label>
            <sp-textfield :value="url" @change="onUrlChange" placeholder="ws://localhost:8080" style="flex: 1" />
        </div>
        <div class="flex items-center space-x-2">
            <sp-label class="shrink-0">协议</sp-label>
            <sp-dropdown>
                <sp-menu-item
                    v-for="option in protocolOptions"
                    :key="option.value"
                    :value="option.value"
                    v-bind="protocol === option.value ? { selected: true } : {}"
                    @click="() => onProtocolChange(option.value)"
                >
                    {{ option.label }}
                </sp-menu-item>
            </sp-dropdown>
        </div>
        <div v-if="protocol === 'custom'" class="flex items-center space-x-2">
            <sp-label class="shrink-0">自定义协议</sp-label>
            <sp-textfield :value="customProtocol" @change="onCustomProtocolChange" placeholder="例如: chat, superchat" style="flex: 1" />
        </div>
        <sp-label class="text-xs text-gray-500">
            当 WebSocket 接收到消息时，工作流将自动触发执行。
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
    url: "ws://localhost:8080",
    protocol: "none",
    customProtocol: "",
});

watch(
    () => props.config,
    (c) => {
        if (c) {
            localConfig.value = {
                url: c.url ?? "ws://localhost:8080",
                protocol: c.protocol ?? "none",
                customProtocol: c.customProtocol ?? "",
            };
        }
    },
    { immediate: true, deep: true }
);

const url = computed(() => localConfig.value.url);
const protocol = computed(() => localConfig.value.protocol);
const customProtocol = computed(() => localConfig.value.customProtocol);

const protocolOptions = [
    { label: "无", value: "none" },
    { label: "自定义", value: "custom" },
];

function updateConfig() {
    emit("update:config", {
        url: url.value,
        protocol: protocol.value,
        customProtocol: protocol.value === "custom" ? customProtocol.value : undefined,
    });
}

function onUrlChange(e: Event) {
    const target = e.target as HTMLElement;
    const val = (target.getAttribute("value") || "").toString();
    localConfig.value = { ...localConfig.value, url: val };
    updateConfig();
}

function onProtocolChange(val: string) {
    localConfig.value = { ...localConfig.value, protocol: val };
    updateConfig();
}

function onCustomProtocolChange(e: Event) {
    const target = e.target as HTMLElement;
    const val = (target.getAttribute("value") || "").toString();
    localConfig.value = { ...localConfig.value, customProtocol: val };
    updateConfig();
}
</script>
