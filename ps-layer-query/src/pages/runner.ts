import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");

const LayerKindMap: Record<string, any> = {
    PIXEL: ps.constants.LayerKind.PIXEL,
    ADJUSTMENT: ps.constants.LayerKind.ADJUSTMENT,
    TEXT: ps.constants.LayerKind.TEXT,
    VECTOR: ps.constants.LayerKind.VECTOR,
    SMARTOBJECT: ps.constants.LayerKind.SMARTOBJECT,
    GROUP: ps.constants.LayerKind.GROUP,
    VIDEO: ps.constants.LayerKind.VIDEO,
    THREED: ps.constants.LayerKind.THREED,
};

function getLayerKindName(kind: any): string {
    for (const [name, value] of Object.entries(LayerKindMap)) {
        if (value === kind) {
            return name;
        }
    }
    return "UNKNOWN";
}

interface LayerWithDepth {
    layer: any;
    depth: number;
}

function getAllLayers(layersOrDoc: any, currentDepth: number = 0): LayerWithDepth[] {
    const layers: LayerWithDepth[] = [];
    const source = layersOrDoc.layers || layersOrDoc;

    for (const layer of source) {
        layers.push({ layer, depth: currentDepth });
        if (layer.kind === ps.constants.LayerKind.GROUP) {
            layers.push(...getAllLayers(layer, currentDepth + 1));
        }
    }

    return layers;
}

function matchesCondition(
    layerWithDepth: LayerWithDepth,
    config: {
        nameFilter?: string;
        layerKinds?: string[];
        selectedOnly?: boolean;
        layerDepth?: number;
        layerDepthMin?: number;
        layerDepthMax?: number;
    }
): boolean {
    const { layer, depth } = layerWithDepth;

    if (config.nameFilter && config.nameFilter.trim()) {
        const namePattern = config.nameFilter.toLowerCase();
        if (!layer.name.toLowerCase().includes(namePattern)) {
            return false;
        }
    }

    if (config.layerKinds && config.layerKinds.length > 0) {
        const allowedKinds = config.layerKinds.map((kindStr) => LayerKindMap[kindStr]).filter((kind) => kind !== undefined);
        if (allowedKinds.length > 0) {
            const matched = allowedKinds.includes(layer.kind);
            if (!matched) {
                return false;
            }
        }
    }

    if (config.layerDepth !== undefined && config.layerDepth !== null) {
        if (depth !== config.layerDepth) {
            return false;
        }
    } else {
        if (config.layerDepthMin !== undefined && config.layerDepthMin !== null) {
            if (depth < config.layerDepthMin) {
                return false;
            }
        }
        if (config.layerDepthMax !== undefined && config.layerDepthMax !== null) {
            if (depth > config.layerDepthMax) {
                return false;
            }
        }
    }

    if (config.selectedOnly) {
        const doc = layer.document || ps.app.activeDocument;
        if (doc && doc.activeLayers) {
            const isSelected = doc.activeLayers.some((activeLayer: any) => activeLayer.id === layer.id);
            if (!isSelected) {
                return false;
            }
        } else {
            return false;
        }
    }

    return true;
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const mode: string = config.mode || "active";
    const docExpression: string = config.docExpression || "";
    const nameFilter: string = config.nameFilter || "";
    const layerKinds: string[] = config.layerKinds || [];
    const selectedOnly: boolean = config.selectedOnly ?? false;
    const layerDepthMode: string = config.layerDepthMode || "none";
    const layerDepth: number | undefined = config.layerDepth !== undefined && config.layerDepth !== null ? Number(config.layerDepth) : undefined;
    const layerDepthMin: number | undefined = config.layerDepthMin !== undefined && config.layerDepthMin !== null ? Number(config.layerDepthMin) : undefined;
    const layerDepthMax: number | undefined = config.layerDepthMax !== undefined && config.layerDepthMax !== null ? Number(config.layerDepthMax) : undefined;

    try {
        let doc: any;

        if (mode === "active") {
            doc = ps.app.activeDocument;
            if (!doc) {
                throw new Error("没有活动文档");
            }
            context.log(`[ps.layer.query] 使用活动文档: ${doc.name}`);
        } else if (mode === "expression") {
            if (!docExpression || !docExpression.trim()) {
                throw new Error("表达式模式需要配置文档表达式，例如: $node('节点ID').json.document.id");
            }

            let docIdValue: any;
            try {
                docIdValue = context.resolveValue?.(docExpression);
                context.log(`[ps.layer.query] 表达式求值结果:`, docIdValue);
            } catch (error) {
                context.log(`表达式求值失败: ${docExpression}`, error);
                throw error;
            }

            if (!docIdValue || isNaN(Number(docIdValue))) {
                throw new Error(`表达式结果无效: ${docIdValue}`);
            }

            const docId = Number(docIdValue);
            doc = ps.app.documents.find((d: any) => d.id === docId);
            if (!doc) {
                throw new Error(`找不到ID为 ${docId} 的文档`);
            }
            context.log(`[ps.layer.query] 使用文档: ${doc.name}, ID: ${docId}`);
        }

        const allLayersWithDepth = getAllLayers(doc);
        context.log(`[ps.layer.query] 文档共有 ${allLayersWithDepth.length} 个图层`);

        const depthFilter: {
            layerDepth?: number;
            layerDepthMin?: number;
            layerDepthMax?: number;
        } = {};

        if (layerDepthMode === "exact" && layerDepth !== undefined) {
            depthFilter.layerDepth = layerDepth;
        } else if (layerDepthMode === "range") {
            if (layerDepthMin !== undefined) {
                depthFilter.layerDepthMin = layerDepthMin;
            }
            if (layerDepthMax !== undefined) {
                depthFilter.layerDepthMax = layerDepthMax;
            }
        }

        const matchedLayersWithDepth = allLayersWithDepth.filter((layerWithDepth) =>
            matchesCondition(layerWithDepth, {
                nameFilter: nameFilter && nameFilter.trim() ? nameFilter : undefined,
                layerKinds: layerKinds && layerKinds.length > 0 ? layerKinds : undefined,
                selectedOnly,
                ...depthFilter,
            })
        );

        const conditions: string[] = [];
        if (nameFilter && nameFilter.trim()) {
            conditions.push(`名称包含"${nameFilter}"`);
        }
        if (layerKinds && layerKinds.length > 0) {
            conditions.push(`类型=[${layerKinds.join(",")}]`);
        }
        if (layerDepthMode === "exact" && layerDepth !== undefined) {
            conditions.push(`层级=${layerDepth}`);
        } else if (layerDepthMode === "range") {
            const rangeParts: string[] = [];
            if (layerDepthMin !== undefined) {
                rangeParts.push(`>=${layerDepthMin}`);
            }
            if (layerDepthMax !== undefined) {
                rangeParts.push(`<=${layerDepthMax}`);
            }
            if (rangeParts.length > 0) {
                conditions.push(`层级${rangeParts.join(" 且 ")}`);
            }
        }
        if (selectedOnly) {
            conditions.push(`仅选中`);
        }

        const conditionText = conditions.length > 0 ? conditions.join(", ") : "无过滤条件";
        context.log(`[ps.layer.query] 匹配 ${matchedLayersWithDepth.length}/${allLayersWithDepth.length} 个图层，条件: ${conditionText}`);

        const layerItems: NodeExecutionModel[] = matchedLayersWithDepth.map(({ layer, depth }) => ({
            json: {
                docId: doc.id,
                docName: doc.name,
                layerId: layer.id,
                layerName: layer.name,
                layerKind: getLayerKindName(layer.kind),
                layerKindValue: layer.kind,
                layerDepth: depth,
                visible: layer.visible,
                locked: layer.locked,
                opacity: layer.opacity,
                blendMode: layer.blendMode,
                bounds: layer.bounds
                    ? {
                          left: layer.bounds.left,
                          top: layer.bounds.top,
                          right: layer.bounds.right,
                          bottom: layer.bounds.bottom,
                      }
                    : null,
            },
        }));

        context.log(`[ps.layer.query] 输入: ${items.length} 项, 查询到图层: ${layerItems.length} 项, 输出: ${layerItems.length} 项`);

        return layerItems;
    } catch (error) {
        context.log("查询图层节点执行失败:", error);
        throw error;
    }
}
