<template>
    <div class="form-input-config" style="padding: 12px">
        <!-- 模式切换 -->
        <div class="mb-4">
            <sp-field-label>模式</sp-field-label>
            <sp-radio-group :value="mode" style="display: flex; flex-direction: row; gap: 12px; margin-top: 8px">
                <sp-radio
                    value="fill"
                    v-bind="mode === 'fill' ? { checked: true } : {}"
                    @click="() => switchMode('fill')"
                >
                    填写表单
                </sp-radio>
                <sp-radio
                    value="design"
                    v-bind="mode === 'design' ? { checked: true } : {}"
                    @click="() => switchMode('design')"
                >
                    设计表单
                </sp-radio>
            </sp-radio-group>
        </div>

        <!-- 填写模式 -->
        <div v-if="mode === 'fill'" class="form-fill-mode">
            <FormFiller
                :formFields="formFields"
                :formData="formData"
                @update:formData="onFormDataUpdate"
            />
        </div>

        <!-- 设计模式 -->
        <div v-if="mode === 'design'" class="form-design-mode">
            <FormDesigner
                :formFields="formFields"
                @update:formFields="onFormFieldsUpdate"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import FormDesigner from "./FormDesigner.vue";
import FormFiller from "./FormFiller.vue";

const props = defineProps<{
    nodeId?: string;
    node?: { id: string } | null;
    config: Record<string, any>;
}>();

const emit = defineEmits<{
    (e: "update:config", config: Record<string, any>): void;
}>();

const effectiveNodeId = computed(() => props.nodeId ?? props.node?.id ?? "");

// 本地状态
const localConfig = ref<Record<string, any>>({});

watch(
    () => props.config,
    (c) => {
        if (c) {
            // 确保 formData 和 formFields 都存在
            localConfig.value = {
                mode: c.mode || "fill",
                formFields: c.formFields || [],
                formData: c.formData || {},
                ...c,
            };
        }
    },
    { immediate: true, deep: true }
);

const mode = computed(() => localConfig.value?.mode ?? "fill");
const formFields = computed(() => localConfig.value?.formFields || []);
const formData = computed(() => localConfig.value?.formData || {});

function switchMode(newMode: string) {
    localConfig.value = { ...localConfig.value, mode: newMode };
    emit("update:config", localConfig.value);
}

function onFormFieldsUpdate(fields: any[]) {
    localConfig.value = { ...localConfig.value, formFields: fields };
    emit("update:config", localConfig.value);
}

function onFormDataUpdate(data: Record<string, any>) {
    console.log("[FormInputConfig] 更新表单数据:", data);
    localConfig.value = { ...localConfig.value, formData: data };
    console.log("[FormInputConfig] 完整配置:", localConfig.value);
    emit("update:config", localConfig.value);
}
</script>

