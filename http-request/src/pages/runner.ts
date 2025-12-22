import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

/**
 * 发送 HTTP/HTTPS 请求
 */
export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][]> {
    console.log("[HTTP Request Runner] execute 函数被调用");
    context.log("[HTTP Request Runner] execute 函数被调用");

    const inputItems = context.getInputData();
    const node = context.getNode() as { config?: Record<string, any> };
    const config = node.config || {};

    // 从配置中获取参数
    // 方法支持表达式
    const methodTemplate = config.method || "GET";
    const method = (context.resolveValue<string>(methodTemplate, 0) || "GET").toUpperCase(); // GET, POST, PUT, DELETE, PATCH, HEAD, OPTIONS
    const urlTemplate = config.url || "";
    const headersTemplate = config.headers || "{}"; // JSON 字符串
    const bodyTemplate = config.body || ""; // 请求体
    const bodyType = config.bodyType || "json"; // json, form-data, x-www-form-urlencoded, raw, binary
    const queryParamsTemplate = config.queryParams || "{}"; // JSON 字符串
    const timeout = parseInt(config.timeout || "30000", 10); // 超时时间（毫秒）
    const followRedirects = config.followRedirects !== false; // 是否跟随重定向

    context.log("[HTTP Request] 开始发送 HTTP 请求");
    context.log("[HTTP Request] 完整配置:", JSON.stringify(config, null, 2));

    // 解析 URL（支持表达式）
    const url = context.resolveValue<string>(urlTemplate, 0) || "";
    if (!url) {
        throw new Error("未指定请求 URL");
    }

    // 解析查询参数（支持表达式）
    let queryParams: Record<string, any> = {};
    try {
        const queryParamsStr = context.resolveValue<string>(queryParamsTemplate, 0) || "{}";
        queryParams = typeof queryParamsStr === "string" ? JSON.parse(queryParamsStr) : queryParamsStr;
    } catch (error) {
        context.log("[HTTP Request] 警告: 查询参数解析失败，使用空对象");
        queryParams = {};
    }

    // 构建完整的 URL（包含查询参数）
    let fullUrl = url;
    const queryString = Object.keys(queryParams)
        .filter((key) => queryParams[key] != null && queryParams[key] !== "")
        .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(String(queryParams[key]))}`)
        .join("&");
    if (queryString) {
        fullUrl += (url.includes("?") ? "&" : "?") + queryString;
    }

    context.log("[HTTP Request] 请求方法:", method);
    context.log("[HTTP Request] 请求 URL:", fullUrl);

    // 解析请求头（支持表达式）
    let headers: Record<string, string> = {};
    try {
        const headersStr = context.resolveValue<string>(headersTemplate, 0) || "{}";
        headers = typeof headersStr === "string" ? JSON.parse(headersStr) : headersStr;
    } catch (error) {
        context.log("[HTTP Request] 警告: 请求头解析失败，使用空对象");
        headers = {};
    }

    // 根据 bodyType 设置 Content-Type（如果未指定）
    if (!headers["Content-Type"] && !headers["content-type"]) {
        switch (bodyType) {
            case "json":
                headers["Content-Type"] = "application/json";
                break;
            case "form-data":
                // multipart/form-data 需要设置 boundary，由浏览器自动处理
                break;
            case "x-www-form-urlencoded":
                headers["Content-Type"] = "application/x-www-form-urlencoded";
                break;
            case "raw":
                headers["Content-Type"] = "text/plain";
                break;
            case "binary":
                headers["Content-Type"] = "application/octet-stream";
                break;
        }
    }

    // 解析请求体（支持表达式）
    let requestBody: any = null;
    if (["POST", "PUT", "PATCH"].includes(method) && bodyTemplate) {
        const bodyValue = context.resolveValue<any>(bodyTemplate, 0);
        
        switch (bodyType) {
            case "json":
                if (typeof bodyValue === "string") {
                    try {
                        requestBody = JSON.parse(bodyValue);
                    } catch {
                        requestBody = bodyValue;
                    }
                } else {
                    requestBody = bodyValue;
                }
                requestBody = JSON.stringify(requestBody);
                break;
            case "form-data":
                // FormData 需要特殊处理
                if (typeof bodyValue === "object" && bodyValue !== null) {
                    const formData = new FormData();
                    for (const key in bodyValue) {
                        if (Object.prototype.hasOwnProperty.call(bodyValue, key)) {
                            formData.append(key, bodyValue[key]);
                        }
                    }
                    requestBody = formData;
                } else {
                    requestBody = bodyValue;
                }
                break;
            case "x-www-form-urlencoded":
                if (typeof bodyValue === "object" && bodyValue !== null) {
                    requestBody = Object.keys(bodyValue)
                        .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(String(bodyValue[key]))}`)
                        .join("&");
                } else {
                    requestBody = String(bodyValue);
                }
                break;
            case "raw":
                requestBody = String(bodyValue);
                break;
            case "binary":
                // 二进制数据需要特殊处理
                requestBody = bodyValue;
                break;
            default:
                requestBody = bodyValue;
        }
    }

    context.log("[HTTP Request] 请求头:", JSON.stringify(headers, null, 2));
    context.log("[HTTP Request] 请求体类型:", bodyType);
    if (requestBody !== null) {
        context.log("[HTTP Request] 请求体:", typeof requestBody === "string" ? requestBody.substring(0, 200) : "[Binary/FormData]");
    }

    // 构建 fetch 选项
    const fetchOptions: RequestInit = {
        method: method,
        headers: headers,
        redirect: followRedirects ? "follow" : "manual",
    };

    // 添加请求体（如果有）
    if (requestBody !== null && ["POST", "PUT", "PATCH"].includes(method)) {
        if (requestBody instanceof FormData) {
            // FormData 不需要设置 Content-Type，浏览器会自动设置
            fetchOptions.body = requestBody;
        } else {
            fetchOptions.body = requestBody;
        }
    }

    // 发送请求
    try {
        context.log("[HTTP Request] 发送请求...");
        const startTime = Date.now();

        // 使用 AbortController 实现超时
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        fetchOptions.signal = controller.signal;

        const response = await fetch(fullUrl, fetchOptions);
        clearTimeout(timeoutId);

        const endTime = Date.now();
        const duration = endTime - startTime;

        context.log("[HTTP Request] 请求完成，状态码:", response.status, "耗时:", duration, "ms");

        // 读取响应体
        let responseBody: any = null;
        const contentType = response.headers.get("content-type") || "";

        if (contentType.includes("application/json")) {
            try {
                responseBody = await response.json();
            } catch (error) {
                context.log("[HTTP Request] 警告: JSON 解析失败，使用文本");
                responseBody = await response.text();
            }
        } else if (contentType.includes("text/")) {
            responseBody = await response.text();
        } else {
            // 二进制数据
            const arrayBuffer = await response.arrayBuffer();
            responseBody = {
                _type: "binary",
                _size: arrayBuffer.byteLength,
                _data: Array.from(new Uint8Array(arrayBuffer)),
            };
        }

        // 构建响应头对象
        const responseHeaders: Record<string, string> = {};
        response.headers.forEach((value, key) => {
            responseHeaders[key] = value;
        });

        // 构建输出数据
        const result: NodeExecutionModel = {
            json: {
                url: fullUrl,
                method: method,
                status: response.status,
                statusText: response.statusText,
                headers: responseHeaders,
                body: responseBody,
                duration: duration,
                ok: response.ok,
                redirected: response.redirected,
                type: response.type,
            },
        };

        context.log("[HTTP Request] 请求成功");
        return [[result]];
    } catch (error: any) {
        context.log("[HTTP Request] 请求失败:", error.message);
        context.log("[HTTP Request] 错误堆栈:", error.stack);

        // 构建错误输出
        const errorResult: NodeExecutionModel = {
            json: {
                url: fullUrl,
                method: method,
                error: true,
                errorMessage: error.message,
                errorName: error.name,
            },
        };

        throw new Error(`HTTP 请求失败: ${error.message}`);
    }
}
