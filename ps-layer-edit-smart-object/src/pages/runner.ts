import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");

// 内联 editSmartObject 函数（从主流程的 DocumentUtil 复制）
async function editSmartObject(docId: number, layerId: number) {
    let selectDocCommand = {
        _obj: "select",
        _target: [{ _ref: "document", _id: docId }],
    };
    let selectLayerCommand = {
        _obj: "select",
        _target: [{ _id: layerId, _ref: "layer" }],
    };
    let placedCommand = {
        _obj: "placedLayerEditContents",
        documentID: docId,
        layerID: layerId,
    };
    return await ps.core.executeAsModal(async () => {
        await ps.action.batchPlay([selectDocCommand, selectLayerCommand, placedCommand], {});
        return ps.app.activeDocument;
    }, {});
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    // 兼容旧配置：如果 docMode 是 manual 或 expression，转换为 input
    const docMode: string = (() => {
        const mode = config.docMode || "active";
        if (mode === "manual" || mode === "expression") {
            return "input";
        }
        return mode;
    })();

    // 兼容旧配置：如果 layerMode 是 manual 或 expression，转换为 input
    const layerMode: string = (() => {
        const mode = config.layerMode || "active";
        if (mode === "manual" || mode === "expression") {
            return "input";
        }
        return mode;
    })();

    // 兼容旧配置：优先使用新的 docInput，如果没有则从 docId 或 docExpression 获取
    const docInput: string = config.docInput || config.docExpression || (config.docId ? String(config.docId) : "");
    // 兼容旧配置：优先使用新的 layerInput，如果没有则从 layerId 或 layerExpression 获取
    const layerInput: string = config.layerInput || config.layerExpression || (config.layerId ? String(config.layerId) : "");

    try {
        let targetDocId: number;
        let targetLayerId: number;

        // 获取文档ID
        if (docMode === "active") {
            const doc = ps.app.activeDocument;
            if (!doc) {
                throw new Error("没有活动文档");
            }
            targetDocId = doc.id;
            context.log(`[ps.layer.editSmartObject] 文档来源：激活文档 - ${doc.name} (${targetDocId})`);
        } else if (docMode === "input") {
            if (!docInput || !docInput.trim()) {
                throw new Error("输入模式需要指定文档ID或表达式");
            }

            // 判断是表达式还是纯数字
            if (context.isExpression?.(docInput)) {
                // 表达式模式
                let docIdValue: any;
                try {
                    docIdValue = context.resolveValue?.(docInput);
                    context.log(`[ps.layer.editSmartObject] 文档ID表达式求值:`, docIdValue);
                } catch (error) {
                    context.log(`文档ID表达式求值失败: ${docInput}`, error);
                    throw error;
                }

                if (!docIdValue || isNaN(Number(docIdValue))) {
                    throw new Error(`文档ID表达式结果无效: ${docIdValue}`);
                }

                targetDocId = Number(docIdValue);
                context.log(`[ps.layer.editSmartObject] 文档来源：表达式 - ID: ${targetDocId}`);
            } else {
                // 纯数字模式
                const docId = Number(docInput.trim());
                if (!docId || docId <= 0 || isNaN(docId)) {
                    throw new Error(`文档ID无效: ${docInput}`);
                }
                targetDocId = docId;
                context.log(`[ps.layer.editSmartObject] 文档来源：手动指定 - ID: ${targetDocId}`);
            }
        } else {
            throw new Error(`未知的文档模式: ${docMode}`);
        }

        // 获取图层ID
        if (layerMode === "active") {
            const doc = ps.app.documents.find((d: any) => d.id === targetDocId);
            if (!doc) {
                throw new Error(`找不到ID为 ${targetDocId} 的文档`);
            }

            const activeLayers = doc.activeLayers;
            if (!activeLayers || activeLayers.length === 0) {
                throw new Error("没有选中的图层");
            }

            targetLayerId = activeLayers[0].id;
            context.log(`[ps.layer.editSmartObject] 图层来源：激活图层 - ${activeLayers[0].name} (${targetLayerId})`);
        } else if (layerMode === "input") {
            if (!layerInput || !layerInput.trim()) {
                throw new Error("输入模式需要指定图层ID或表达式");
            }

            // 判断是表达式还是纯数字
            if (context.isExpression?.(layerInput)) {
                // 表达式模式
                let layerIdValue: any;
                try {
                    layerIdValue = context.resolveValue?.(layerInput);
                    context.log(`[ps.layer.editSmartObject] 图层ID表达式求值:`, layerIdValue);
                } catch (error) {
                    context.log(`图层ID表达式求值失败: ${layerInput}`, error);
                    throw error;
                }

                if (!layerIdValue || isNaN(Number(layerIdValue))) {
                    throw new Error(`图层ID表达式结果无效: ${layerIdValue}`);
                }

                targetLayerId = Number(layerIdValue);
                context.log(`[ps.layer.editSmartObject] 图层来源：表达式 - ID: ${targetLayerId}`);
            } else {
                // 纯数字模式
                const layerId = Number(layerInput.trim());
                if (!layerId || layerId <= 0 || isNaN(layerId)) {
                    throw new Error(`图层ID无效: ${layerInput}`);
                }
                targetLayerId = layerId;
                context.log(`[ps.layer.editSmartObject] 图层来源：手动指定 - ID: ${targetLayerId}`);
            }
        } else {
            throw new Error(`未知的图层模式: ${layerMode}`);
        }

        // 执行智能对象编辑
        context.log(`[ps.layer.editSmartObject] 执行编辑 - 文档ID: ${targetDocId}, 图层ID: ${targetLayerId}`);
        await editSmartObject(targetDocId, targetLayerId);

        // 返回：只返回处理结果
        const resultItem: NodeExecutionModel = {
            json: {
                docId: targetDocId,
                layerId: targetLayerId,
                success: true,
                processed: true,
                timestamp: new Date().toISOString(),
            },
        };

        context.log(`[ps.layer.editSmartObject] 编辑完成，输入: ${items.length} 项, 输出: 1 项`);

        return [resultItem];
    } catch (error) {
        context.log("编辑智能对象节点执行失败:", error);
        throw error;
    }
}
