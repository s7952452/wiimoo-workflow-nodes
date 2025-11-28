<template>
    <div class="example-node-config" style="padding: 12px">
        <sp-field-label for="message">输出消息1</sp-field-label>
        <sp-textfield id="message" :value="config.message || ''" @change="onMessageChange" style="width: 100%"></sp-textfield>
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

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

function onMessageChange(event: Event) {
    const target = event.target as any;
    const value = target.getAttribute("value") || "";
    // 目前示例节点不依赖 nodeId，仅更新配置
    emit("update:config", { ...props.config, message: value });
}
</script>
