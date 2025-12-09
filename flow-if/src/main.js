import App from "./App.vue";

import { createApp } from "vue";
// Tailwind
import "./assets/tailwind.css";

const { entrypoints } = require("uxp");
// ugly fix for ReferenceError: SVGElement is not defined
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

