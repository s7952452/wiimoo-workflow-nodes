import type { ExecuteFunctions, NodeExecutionModel } from "wiimoo-workflow-node-sdk";

const ps = require("photoshop");

async function selectById(id: number) {
    return await ps.core.executeAsModal(
        async () => {
            const doc = ps.app.documents.find((d: any) => d.id === id);
            if (!doc) {
                throw new Error(`找不到ID为 ${id} 的文档`);
            }
            ps.app.activeDocument = doc;
            return doc;
        },
        { commandName: "切换文档" }
    );
}

export async function execute(context: ExecuteFunctions): Promise<NodeExecutionModel[][] | null | undefined> {
    const items = context.getInputData();
    const node = context.getNode();
    const config = (node as any).config || {};

    const mode: string = config.mode || "input";
    const inputExpression: string = config.inputExpression || "";
    const docId: number = Number(config.docId) || 0;

    try {
        if (mode === "manual") {
            if (!docId || docId <= 0) {
                throw new Error("手动模式需要指定有效的文档ID");
            }
            context.log("切换文档（手动模式）- ID:", docId);
            await selectById(docId);
            return [{ json: { docId: docId, success: true } }];
        } else if (mode === "input") {
            if (!inputExpression || !inputExpression.trim()) {
                throw new Error("输入模式需要配置文档ID表达式，例如: {{ $node('节点ID').json.docId }}");
            }

            let idValue: any;

            try {
                idValue = context.resolveValue?.(inputExpression);
                context.log(`[ps.document.select] 表达式解析结果:`, idValue);
            } catch (error) {
                context.log(`表达式解析失败: ${inputExpression}`, error);
                throw error;
            }

            if (!idValue || isNaN(Number(idValue))) {
                throw new Error(`表达式结果无效: ${idValue}`);
            }

            const id = Number(idValue);
            context.log("切换文档（输入模式）- ID:", id);
            await selectById(id);
            return [{ json: { docId: id, success: true } }];
        }
        throw new Error("请指定文档ID");
    } catch (error) {
        context.log("切换文档节点执行失败:", error);
        throw error;
    }
}
