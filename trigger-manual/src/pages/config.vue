<template>
    <div class="flex flex-col space-y-3 p-2">
        <sp-label class="text-xs">
            此节点是工作流的起始点。点击「运行工作流」按钮时，工作流将从这里开始执行。
        </sp-label>
        <sp-label class="text-xs text-gray-500">
            手动触发节点本身没有可配置项，仅作为触发入口使用。
        </sp-label>
    </div>
</template>

<script setup lang="ts">
const props = defineProps<{
    nodeId?: string;
    node?: { id: string } | null;
    config: Record<string, any>;
}>();

const emit = defineEmits<{
    (e: "update:config", config: Record<string, any>): void;
}>();

// 手动触发节点没有配置逻辑，这里不做任何处理
</script>
