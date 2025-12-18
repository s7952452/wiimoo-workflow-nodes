const webpack = require("webpack");
const { VueLoaderPlugin } = require("vue-loader");
const path = require("path");
const CopyPlugin = require("copy-webpack-plugin");
const Dotenv = require("dotenv");
const CleanWebpackPlugin = require("clean-webpack-plugin");
const { name, displayName } = require("./package.json");

module.exports = (env) => {
    const environment = env.ENVIRONMENT || "dev";
    const envFile = `.env.${environment}`;
    const isDev = environment === "dev";
    const mode = isDev ? "development" : "production";
    const outputPath = path.resolve(__dirname, `dist/${environment}`);
    const devtool = isDev ? "eval-cheap-module-source-map" : false;

    // 加载环境变量
    const envConfig = Dotenv.config({ path: envFile }).parsed || {};

    // 将环境变量转换为 DefinePlugin 可以使用的格式
    const envKeys = Object.keys(envConfig).reduce((prev, next) => {
        prev[`process.env.${next}`] = JSON.stringify(envConfig[next]);
        return prev;
    }, {});

    return {
        mode: mode,
        entry: {
            main: "./src/main.js",
            "node-package": "./src/pages/package-entry.ts",
        },
        output: {
            path: outputPath,
            filename: "[name].js",
        },
        devtool: devtool,
        externals: {
            uxp: "commonjs2 uxp",
            photoshop: "commonjs2 photoshop",
            os: "commonjs2 os",
            fs: "commonjs2 fs",
            // 在节点包中将 SDK 视为全局变量，运行时由主流程注入
            "wiimoo-workflow-node-sdk": "WorkflowNodeSdk",
        },
        resolve: {
            extensions: [".ts", ".js", ".vue", ".json"],
            alias: {
                "@": path.resolve(__dirname, "src"),
            },
        },
        module: {
            rules: [
                {
                    test: /\.js$/,
                    exclude: /node_modules/,
                    use: {
                        loader: "babel-loader",
                        options: {
                            presets: ["@babel/preset-env"],
                            plugins: ["minify-dead-code-elimination"],
                        },
                    },
                },
                {
                    test: /\.ts$/,
                    exclude: /node_modules/,
                    use: {
                        loader: "babel-loader",
                        options: {
                            presets: ["@babel/preset-env"],
                            plugins: ["minify-dead-code-elimination"],
                        },
                    },
                },
                {
                    test: /\.vue$/,
                    loader: "vue-loader",
                    options: {
                        compilerOptions: {
                            isCustomElement: (tag) => tag.startsWith("sp-") || tag.startsWith("overlay-") || tag.startsWith("webview"),
                        },
                    },
                },
                {
                    test: /\.png$/,
                    exclude: /node_modules/,
                    loader: "file-loader",
                },
                {
                    test: /\.svg$/,
                    exclude: /node_modules/,
                    type: "asset/resource",
                },
                {
                    test: /\.css$/,
                    use: [
                        "style-loader",
                        "css-loader",
                        {
                            loader: "postcss-loader", // 使用 PostCSS 处理 CSS
                            options: {
                                postcssOptions: {
                                    config: path.resolve(__dirname, "postcss.config.js"), // 指定 PostCSS 配置文件路径
                                },
                            },
                        },
                    ],
                },
                {
                    test: /\.ts?$/,
                    exclude: /node_modules/,
                    use: [{ loader: "ts-loader", options: { transpileOnly: true, configFile: "tsconfig.json", appendTsSuffixTo: [/\.vue$/] } }],
                },
            ],
        },
        plugins: [
            ...(isDev ? [] : [new CleanWebpackPlugin()]),
            new webpack.DefinePlugin({
                __VUE_OPTIONS_API__: JSON.stringify(true),
                __VUE_PROD_DEVTOOLS__: JSON.stringify(false),
                __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: JSON.stringify(false),
                ...envKeys, // 将环境变量传递给 DefinePlugin
            }),
            new VueLoaderPlugin(),
            new CopyPlugin({
                patterns: [
                    {
                        from: path.resolve(__dirname, "plugin/manifest.json"),
                        to: path.resolve(__dirname, outputPath, "manifest.json"),
                        transform(content) {
                            const manifest = JSON.parse(content.toString());
                            manifest.id = manifest.id + name;
                            manifest.name = displayName;
                            if (environment !== "production") {
                                manifest.id = manifest.id + "-" + environment;
                                manifest.name = manifest.name + "-" + environment;
                            }
                            manifest.requiredPermissions = manifest.requiredPermissions || {};
                            manifest.requiredPermissions.network = manifest.requiredPermissions.network || {};
                            manifest.requiredPermissions.network.domains = manifest.requiredPermissions.network.domains || [];
                            if (envConfig.VUE_APP_BASE_API) {
                                manifest.requiredPermissions.network.domains.push(envConfig.VUE_APP_BASE_API);
                            }
                            if (envConfig.WS_BASE_URL) {
                                manifest.requiredPermissions.network.domains.push(envConfig.WS_BASE_URL);
                            }
                            manifest.requiredPermissions.webview.domains = manifest.requiredPermissions.webview.domains || [];
                            if (envConfig.WS_BASE_URL) {
                                manifest.requiredPermissions.webview.domains.push(envConfig.WS_BASE_URL);
                            }
                            return JSON.stringify(manifest, null, 2);
                        },
                    },
                    {
                        from: path.resolve(__dirname, "plugin"), // 源文件夹路径
                        to: path.resolve(__dirname, outputPath), // 目标文件夹路径
                        globOptions: {
                            ignore: ["**/manifest.json"], // 忽略 manifest.json，因为它已经被单独处理了
                        },
                        noErrorOnMissing: true, // 如果源文件不存在则不报错
                    },
                    {
                        from: path.resolve(__dirname, "node-package.json"),
                        to: path.resolve(__dirname, outputPath, "node-package.json"),
                        noErrorOnMissing: true,
                    },
                ],
            }),
            require("autoprefixer"),
        ],
    };
};

