import type { TriggerFunctions, TriggerResponse, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

// WebSocket 连接存储
const websocketConnections = new Map<string, WebSocket>();

/**
 * 清理指定节点的 WebSocket 连接（用于节点级别的清理）
 */
export function cleanupWebsocketConnection(nodeId: string): void {
    const connection = websocketConnections.get(nodeId);
    if (connection) {
        try {
            connection.close();
            websocketConnections.delete(nodeId);
        } catch (error) {
            console.error(`[trigger.websocket] 关闭 WebSocket 连接失败: ${nodeId}`, error);
        }
    }
}

export async function trigger(context: TriggerFunctions): Promise<TriggerResponse> {
    const node = context.getNode();
    const config = (node as any).config || {};
    const url = config.url || "ws://localhost:8080";
    const protocol = config.protocol === "custom" ? config.customProtocol : undefined;

    // 清理旧的连接
    const oldConnection = websocketConnections.get(node.id);
    if (oldConnection) {
        oldConnection.close();
        websocketConnections.delete(node.id);
    }

    // 手动触发函数（用于测试）
    const manualTriggerFunction = async () => {
        const triggerData: NodeExecutionModel = {
            json: {
                timestamp: new Date().toISOString(),
                triggerType: "websocket",
                url: url,
                message: "WebSocket 触发（手动测试）",
                data: null,
            },
        };
        return [[triggerData]];
    };

    // 如果是手动模式，只返回手动触发函数
    const mode = context.mode || "automatic";

    if (mode === "manual") {
        return {
            manualTriggerFunction,
        };
    }

    // 自动模式：建立 WebSocket 连接
    let ws: WebSocket;
    try {
        ws = protocol ? new WebSocket(url, protocol) : new WebSocket(url);

        ws.onopen = () => {
            context.log(`WebSocket 连接已建立: ${url}`);
        };

        ws.onmessage = (event) => {
            let messageData: any;
            try {
                // 尝试解析 JSON
                messageData = JSON.parse(event.data);
            } catch {
                // 如果不是 JSON，直接使用原始数据
                messageData = event.data;
            }

            const triggerData: NodeExecutionModel = {
                json: {
                    timestamp: new Date().toISOString(),
                    triggerType: "websocket",
                    url: url,
                    message: "WebSocket 消息触发",
                    data: messageData,
                    rawData: event.data,
                },
            };

            // 通过 emit 触发工作流执行
            if (context.emit) {
                context.emit([[triggerData]]);
            }
        };

        ws.onerror = (error) => {
            context.log(`WebSocket 错误: ${error}`);
        };

        ws.onclose = () => {
            context.log(`WebSocket 连接已关闭: ${url}`);
            websocketConnections.delete(node.id);
        };

        websocketConnections.set(node.id, ws);
    } catch (error) {
        context.log(`WebSocket 连接失败: ${error}`);
        throw error;
    }

    // 返回清理函数
    return {
        closeFunction: async () => {
            const connection = websocketConnections.get(node.id);
            if (connection) {
                try {
                    connection.close();
                    websocketConnections.delete(node.id);
                } catch (error) {
                    context.log(`[trigger.websocket] 关闭 WebSocket 连接失败: ${node.id}`, error);
                }
            }
        },
        manualTriggerFunction,
    };
}
