import App from "./App.vue";

import { createApp } from "vue";
// Tailwind
import "./assets/tailwind.css";

// Polyfill for WorkflowNodeSdk when running as standalone UXP plugin
if (typeof globalThis.WorkflowNodeSdk === "undefined") {
    // Dynamically import the SDK if not already defined globally
    // This assumes the SDK is bundled with the main.js for standalone mode
    const WorkflowNodeSdk = require("wiimoo-workflow-node-sdk");
    globalThis.WorkflowNodeSdk = WorkflowNodeSdk;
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

