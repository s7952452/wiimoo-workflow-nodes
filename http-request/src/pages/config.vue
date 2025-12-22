<template>
    <div class="http-request-config" style="padding: 12px">
        <div class="space-y-3">
            <!-- HTTP 方法 -->
            <div>
                <sp-field-label for="method">请求方法</sp-field-label>
                <sp-textfield id="method" :value="config.method || 'GET'" @change="onMethodChange" style="width: 100%"></sp-textfield>
                <sp-help-text v-pre> 支持表达式，如 {{ $json.method }}。可选值: GET, POST, PUT, DELETE, PATCH, HEAD, OPTIONS </sp-help-text>
            </div>

            <!-- URL -->
            <div>
                <sp-field-label for="url">请求 URL</sp-field-label>
                <sp-textfield id="url" :value="config.url || ''" @change="onUrlChange" style="width: 100%"></sp-textfield>
                <sp-help-text v-pre> 支持表达式，如 {{ $json.apiUrl }} 或 {{ $node("节点ID").json.url }} </sp-help-text>
            </div>

            <!-- 查询参数 -->
            <div>
                <sp-field-label for="queryParams">查询参数 (JSON)</sp-field-label>
                <sp-textarea id="queryParams" :value="queryParamsText" @change="onQueryParamsChange" rows="3" style="width: 100%"></sp-textarea>
                <sp-help-text> 格式: JSON 对象，如 {"page": 1, "limit": 10}。支持表达式。 </sp-help-text>
            </div>

            <!-- 请求头 -->
            <div>
                <sp-field-label for="headers">请求头 (JSON)</sp-field-label>
                <sp-textarea id="headers" :value="headersText" @change="onHeadersChange" rows="4" style="width: 100%"></sp-textarea>
                <sp-help-text> 格式: JSON 对象，如 {"Content-Type": "application/json"}。支持表达式。 </sp-help-text>
            </div>

            <!-- 请求体类型（仅 POST/PUT/PATCH 显示） -->
            <div v-if="['POST', 'PUT', 'PATCH'].includes(method)">
                <sp-field-label>请求体类型</sp-field-label>
                <sp-dropdown :value="bodyType" @change="onBodyTypeChange" style="width: 200px">
                    <sp-menu slot="options">
                        <sp-menu-item value="json">JSON</sp-menu-item>
                        <sp-menu-item value="form-data">Form Data</sp-menu-item>
                        <sp-menu-item value="x-www-form-urlencoded">x-www-form-urlencoded</sp-menu-item>
                        <sp-menu-item value="raw">Raw Text</sp-menu-item>
                        <sp-menu-item value="binary">Binary</sp-menu-item>
                    </sp-menu>
                </sp-dropdown>
            </div>

            <!-- 请求体（仅 POST/PUT/PATCH 显示） -->
            <div v-if="['POST', 'PUT', 'PATCH'].includes(method)">
                <sp-field-label for="body">请求体</sp-field-label>
                <sp-textarea v-if="bodyType === 'json'" id="body" :value="bodyText" @change="onBodyChange" rows="6" style="width: 100%"></sp-textarea>
                <sp-textarea
                    v-else-if="bodyType === 'raw'"
                    id="body"
                    :value="config.body || ''"
                    @change="onBodyChange"
                    rows="6"
                    style="width: 100%"
                ></sp-textarea>
                <sp-textarea v-else id="body" :value="bodyText" @change="onBodyChange" rows="6" style="width: 100%"></sp-textarea>
                <sp-help-text v-if="bodyType === 'json'"> 格式: JSON 对象，如 {"name": "value"}。支持表达式。 </sp-help-text>
                <sp-help-text v-else-if="bodyType === 'form-data' || bodyType === 'x-www-form-urlencoded'">
                    格式: JSON 对象，如 {"key": "value"}。支持表达式。
                </sp-help-text>
                <sp-help-text v-else> 支持表达式。 </sp-help-text>
            </div>

            <!-- 超时设置 -->
            <div>
                <sp-field-label for="timeout">超时时间 (毫秒)</sp-field-label>
                <sp-textfield id="timeout" type="number" :value="timeout" @change="onTimeoutChange" style="width: 100%"></sp-textfield>
                <sp-help-text>默认: 30000 (30秒)</sp-help-text>
            </div>

            <!-- 跟随重定向 -->
            <div>
                <sp-field-label>跟随重定向</sp-field-label>
                <sp-checkbox :checked="followRedirects" @change="onFollowRedirectsChange"> 自动跟随 HTTP 重定向 </sp-checkbox>
            </div>

            <div class="mt-2 p-2 bg-blue-50 rounded text-xs">
                <sp-label class="font-medium text-blue-700">提示：</sp-label>
                <div class="mt-1 text-blue-600" v-pre>
                    <div>• URL、查询参数、请求头、请求体都支持表达式</div>
                    <div>• 表达式示例: {{ $json.apiUrl }} 或 {{ $node("节点ID").json.data }}</div>
                    <div>• JSON 格式的字段会自动解析，如果解析失败会使用原始字符串</div>
                </div>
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

// 本地状态
const localConfig = ref<Record<string, any>>({});

watch(
    () => props.config,
    (c) => {
        console.log("[HTTP Request Config] props.config 变化:", c);
        if (c) {
            localConfig.value = { ...c };
        }
    },
    { immediate: true, deep: true }
);

const method = computed(() => {
    const m = localConfig.value?.method;
    return m || "GET";
});
const bodyType = computed(() => localConfig.value?.bodyType || "json");
const timeout = computed(() => {
    const t = localConfig.value?.timeout;
    return t !== undefined && t !== null ? String(t) : "30000";
});
const followRedirects = computed(() => localConfig.value?.followRedirects !== false);

// 将 JSON 对象转换为文本（用于显示）
const queryParamsText = computed(() => {
    const params = localConfig.value?.queryParams;
    if (!params) return "";
    if (typeof params === "string") return params;
    try {
        return JSON.stringify(params, null, 2);
    } catch {
        return String(params);
    }
});

const headersText = computed(() => {
    const headers = localConfig.value?.headers;
    if (!headers) return "";
    if (typeof headers === "string") return headers;
    try {
        return JSON.stringify(headers, null, 2);
    } catch {
        return String(headers);
    }
});

const bodyText = computed(() => {
    const body = localConfig.value?.body;
    if (!body) return "";
    if (typeof body === "string") return body;
    try {
        return JSON.stringify(body, null, 2);
    } catch {
        return String(body);
    }
});

function onMethodChange(event: Event) {
    const target = event.target as any;
    const value = target.getAttribute("value") || "";
    console.log("[HTTP Request Config] onMethodChange:", value);
    localConfig.value = { ...localConfig.value, method: value };
    emit("update:config", localConfig.value);
}

function onUrlChange(event: Event) {
    const target = event.target as any;
    const value = target.getAttribute("value") || "";
    console.log("[HTTP Request Config] onUrlChange:", value);
    localConfig.value = { ...localConfig.value, url: value };
    emit("update:config", localConfig.value);
}

function onQueryParamsChange(event: Event) {
    const target = event.target as any;
    const value = target.getAttribute("value") || "";
    console.log("[HTTP Request Config] onQueryParamsChange:", value);
    // 尝试解析 JSON，如果失败则保存为字符串
    let parsed: any = value;
    if (value.trim()) {
        try {
            parsed = JSON.parse(value);
        } catch {
            // 解析失败，保存为字符串（可能是表达式）
            parsed = value;
        }
    }
    localConfig.value = { ...localConfig.value, queryParams: parsed };
    emit("update:config", localConfig.value);
}

function onHeadersChange(event: Event) {
    const target = event.target as any;
    const value = target.getAttribute("value") || "";
    console.log("[HTTP Request Config] onHeadersChange:", value);
    // 尝试解析 JSON，如果失败则保存为字符串
    let parsed: any = value;
    if (value.trim()) {
        try {
            parsed = JSON.parse(value);
        } catch {
            // 解析失败，保存为字符串（可能是表达式）
            parsed = value;
        }
    }
    localConfig.value = { ...localConfig.value, headers: parsed };
    emit("update:config", localConfig.value);
}

function onBodyTypeChange(event: Event) {
    const target = event.target as any;
    const value = target.value || target.getAttribute("value") || "json";
    console.log("[HTTP Request Config] onBodyTypeChange:", value);
    localConfig.value = { ...localConfig.value, bodyType: value };
    emit("update:config", localConfig.value);
}

function onBodyChange(event: Event) {
    const target = event.target as any;
    const value = target.getAttribute("value") || "";
    console.log("[HTTP Request Config] onBodyChange:", value);
    // 尝试解析 JSON（仅当 bodyType 为 json 时），如果失败则保存为字符串
    let parsed: any = value;
    if (value.trim() && bodyType.value === "json") {
        try {
            parsed = JSON.parse(value);
        } catch {
            // 解析失败，保存为字符串（可能是表达式）
            parsed = value;
        }
    } else {
        parsed = value;
    }
    localConfig.value = { ...localConfig.value, body: parsed };
    emit("update:config", localConfig.value);
}

function onTimeoutChange(event: Event) {
    const target = event.target as any;
    const value = target.getAttribute("value") || "";
    const timeoutValue = value ? parseInt(value, 10) : 30000;
    console.log("[HTTP Request Config] onTimeoutChange:", timeoutValue);
    localConfig.value = { ...localConfig.value, timeout: timeoutValue };
    emit("update:config", localConfig.value);
}

function onFollowRedirectsChange(event: Event) {
    const target = event.target as any;
    const checked = target.checked !== undefined ? target.checked : true;
    console.log("[HTTP Request Config] onFollowRedirectsChange:", checked);
    localConfig.value = { ...localConfig.value, followRedirects: checked };
    emit("update:config", localConfig.value);
}
</script>
