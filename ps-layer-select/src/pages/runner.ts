import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");

async function selectByIds(ids: number[], makeVisible: boolean = false) {
    return await ps.core.executeAsModal(
        async () => {
            if (ids.length === 0) {
                throw new Error("图层ID列表为空");
            }

            const doc = ps.app.activeDocument;
            if (!doc) {
                throw new Error("没有活动文档");
            }

            const layers = [];
            for (const id of ids) {
                const layer = doc.layers.find((l: any) => l.id === id);
                if (layer) {
                    layers.push(layer);
                    if (makeVisible && !layer.visible) {
                        layer.visible = true;
                    }
                }
            }

            if (layers.length === 0) {
                throw new Error("未找到任何匹配的图层");
            }

            doc.activeLayers = layers;
            return layers;
        },
        { commandName: "选择图层" }
    );
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const mode: string = config.mode || "input";
    const inputExpression: string = config.inputExpression || "";
    const layerIds: string = config.layerIds || "";
    const makeVisible: boolean = config.makeVisible ?? false;

    try {
        if (mode === "manual") {
            if (!layerIds) {
                throw new Error("手动模式需要指定图层ID");
            }
            const ids = layerIds.split(",").map((id) => Number(id.trim())).filter((id) => !isNaN(id) && id > 0);
            if (ids.length === 0) {
                throw new Error("请输入有效的图层ID");
            }
            context.log("选择图层（手动模式）- IDs:", ids);
            await selectByIds(ids, makeVisible);
            return [{ json: { layerIds: ids, success: true } }];
        } else if (mode === "input") {
            if (!inputExpression || !inputExpression.trim()) {
                throw new Error("输入模式需要配置图层ID表达式，例如: {{ $node('节点ID').json.layerIds }}");
            }

            let idValue: any;

            try {
                idValue = context.resolveValue?.(inputExpression);
                context.log(`[ps.layer.select] 表达式解析结果:`, idValue);
            } catch (error) {
                context.log(`表达式解析失败: ${inputExpression}`, error);
                throw error;
            }

            if (!idValue) {
                throw new Error("表达式结果为空");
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
            }

            if (ids.length === 0) {
                throw new Error("未从表达式结果中找到有效的图层ID");
            }

            context.log("选择图层（输入模式）- IDs:", ids);
            await selectByIds(ids, makeVisible);
            return [{ json: { layerIds: ids, success: true } }];
        }
        throw new Error("请指定图层ID");
    } catch (error) {
        context.log("选择图层节点执行失败:", error);
        throw error;
    }
}
