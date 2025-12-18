import App from "./App.vue";

import { createApp } from "vue";
// Tailwind
import "./assets/tailwind.css";

// Polyfill for WorkflowNodeSdk when running as standalone UXP plugin
if (typeof globalThis.WorkflowNodeSdk === "undefined") {
    try {
        // Try to require the SDK (will work if not externalized)
        const WorkflowNodeSdk = require("wiimoo-workflow-node-sdk");
        globalThis.WorkflowNodeSdk = WorkflowNodeSdk;
    } catch (e) {
        // If require fails (SDK is externalized), provide a minimal mock
        console.warn("WorkflowNodeSdk not available, using mock for standalone mode");
        globalThis.WorkflowNodeSdk = {
            RunMode: {
                All: { label: "全部", value: "all" },
                Each: { label: "逐个", value: "each" }
            },
            registerNodeType: () => {},
            registerNodeConfig: () => {},
            registerNodeExecute: () => {}
        };
    }
}

const { entrypoints } = require("uxp");
global.SVGElement = global.Element;

const app = createApp(App);

entrypoints.setup({
    panels: {
        index: {
            create() {
                app.mount("#container");
            },
        },
    },
});

