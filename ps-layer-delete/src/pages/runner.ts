import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");

async function deleteLayers(layerIds: number[], docId?: number) {
    return await ps.core.executeAsModal(
        async () => {
            let targetDoc;
            if (docId) {
                targetDoc = ps.app.documents.find((d: any) => d.id === docId);
                if (!targetDoc) {
                    throw new Error(`找不到ID为 ${docId} 的文档`);
                }
                ps.app.activeDocument = targetDoc;
            } else {
                targetDoc = ps.app.activeDocument;
                if (!targetDoc) {
                    throw new Error("没有活动文档");
                }
            }

            if (layerIds.length === 0) {
                throw new Error("图层ID列表为空");
            }

            const validLayers = [];
            for (const id of layerIds) {
                const layer = targetDoc.layers.find((l: any) => l.id === id);
                if (layer) {
                    validLayers.push(layer);
                } else {
                    // 图层不存在，跳过
                }
            }

            if (validLayers.length === 0) {
                throw new Error("未找到任何有效的图层");
            }

            const commands = validLayers.map((layer) => ({
                _obj: "delete",
                _target: [{ _ref: "layer", _id: layer.id }],
            }));

            await ps.action.batchPlay(commands, { commandName: "删除图层" });

            return {
                success: true,
                deletedCount: validLayers.length,
                deletedLayerIds: validLayers.map((l: any) => l.id),
                docId: targetDoc.id,
            };
        },
        { commandName: "删除图层" }
    );
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const mode: string = config.mode || "input";
    const inputExpression: string = config.inputExpression || "";
    const layerIds: string = config.layerIds || "";
    const useActiveDocument: boolean = config.useActiveDocument ?? true;
    const docId: number = Number(config.docId) || 0;

    try {
        if (mode === "manual") {
            if (!layerIds) {
                throw new Error("手动模式需要指定图层ID");
            }
            const ids = layerIds
                .split(",")
                .map((id) => Number(id.trim()))
                .filter((id) => !isNaN(id) && id > 0);
            if (ids.length === 0) {
                throw new Error("请输入有效的图层ID");
            }
            context.log("删除图层（手动模式）- IDs:", ids);
            const result = await deleteLayers(ids, useActiveDocument ? undefined : docId);
            return [{ json: { layerIds: ids, success: true, result: result } }];
        } else if (mode === "input") {
            if (!inputExpression || !inputExpression.trim()) {
                throw new Error("输入模式需要配置图层ID表达式，例如: {{ $node('节点ID').json.layerIds }}");
            }

            let idValue: any;

            try {
                context.log(`[ps.layer.delete] 开始解析表达式: ${inputExpression}`);
                idValue = context.resolveValue?.(inputExpression);
                context.log(`[ps.layer.delete] 表达式求值结果:`, idValue);

                if (typeof idValue === "string" && idValue.trim().startsWith("{{") && idValue.trim().endsWith("}}")) {
                    context.log(`[ps.layer.delete] 表达式未被解析，返回了原始字符串: ${idValue}`);
                    throw new Error(`表达式解析失败，请检查表达式语法是否正确: ${inputExpression}`);
                }
            } catch (error) {
                context.log(`[ps.layer.delete] 表达式求值失败: ${inputExpression}`, error);
                throw error;
            }

            if (!idValue) {
                context.log(`[ps.layer.delete] 表达式 ${inputExpression} 的结果为空`);
                return [{ json: { success: false, message: "表达式结果为空" } }];
            }

            let ids: number[] = [];
            if (Array.isArray(idValue)) {
                ids = idValue.map((id) => Number(id)).filter((id) => !isNaN(id) && id > 0);
            } else if (typeof idValue === "number") {
                if (idValue > 0) ids.push(idValue);
            } else if (typeof idValue === "string") {
                ids = idValue
                    .split(",")
                    .map((id) => Number(id.trim()))
                    .filter((id) => !isNaN(id) && id > 0);
            } else if (idValue?.layerId) {
                ids = [Number(idValue.layerId)].filter((id) => !isNaN(id) && id > 0);
            } else if (idValue?.layerIds && Array.isArray(idValue.layerIds)) {
                ids = idValue.layerIds.map((id: any) => Number(id)).filter((id: number) => !isNaN(id) && id > 0);
            } else if (idValue?.json?.layerId) {
                ids = [Number(idValue.json.layerId)].filter((id) => !isNaN(id) && id > 0);
            } else if (idValue?.json?.layerIds && Array.isArray(idValue.json.layerIds)) {
                ids = idValue.json.layerIds.map((id: any) => Number(id)).filter((id: number) => !isNaN(id) && id > 0);
            }

            if (ids.length === 0) {
                throw new Error("未从表达式结果中找到有效的图层ID");
            }

            context.log("删除图层（输入模式）- IDs:", ids);
            const result = await deleteLayers(ids, useActiveDocument ? undefined : docId);
            return [{ json: { layerIds: ids, success: true, result: result } }];
        }
        throw new Error("请指定图层ID");
    } catch (error) {
        context.log("删除图层节点执行失败:", error);
        throw error;
    }
}
