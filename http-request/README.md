# Auto Replace Picture PS UXP Plugin

这是一个基于 Vue3 + TypeScript + Tailwind CSS + Webpack 的 Photoshop UXP 插件项目。

## 功能特性

### Tabs 组件图标支持

Tabs 组件现在支持显示自定义图标，使用方法如下：

```typescript
const tabs = [
    {
        label: "开始生成",
        value: 0,
        content: GeneratorPanel,
        icon: require("@/assets/icons/play.svg"),
    },
    {
        label: "模板配置",
        value: 1,
        content: "模板配置",
        icon: require("@/assets/icons/settings.svg"),
    },
];
```

图标属性是可选的，如果不提供图标，将只显示标签文本。

#### 仅显示图标模式

Tabs 组件支持 `iconOnly` 属性，允许只显示图标而不显示文本：

```vue
<template>
    <Tabs :tabs="tabs" direction="vertical" :iconOnly="true" />
</template>

<script setup lang="ts">
import { ref } from "vue";
import Tabs from "@/components/common/ui/Tabs.vue";

const iconOnly = ref(false);

const toggleIconOnly = () => {
    iconOnly.value = !iconOnly.value;
};

const tabs = [
    { label: "开始生成", value: 0, content: GeneratorPanel, icon: require("@/assets/icons/play.svg") },
    { label: "模板配置", value: 1, content: "模板配置", icon: require("@/assets/icons/settings.svg") },
];
</script>
```

**智能布局调整：** 当启用 `iconOnly` 模式时，组件会自动调整布局：

-   **垂直布局**: 标签区域宽度从 96px 缩小到 40px，内容区域相应扩大
-   **水平布局**: 标签区域高度固定为 32px，保持紧凑布局

**注意：** 本项目使用基于 SVG 文件的图标系统，支持以下图标类型：

-   `play.svg` - 播放图标
-   `settings.svg` - 设置图标
-   `list.svg` - 列表图标
-   `bookmark.svg` - 书签图标
-   `apps.svg` - 应用网格图标
-   `home.svg` - 首页图标
-   `document.svg` - 文档图标
-   `layers.svg` - 图层图标
-   `code.svg` - 代码图标
-   `default.svg` - 默认图标

## 开发环境

-   Node.js
-   Vue 3
-   TypeScript
-   Tailwind CSS
-   Webpack
-   UXP (Adobe Unified Extensibility Platform)

## 构建命令

```bash
# 开发环境构建
npm run build:dev

# UAT环境构建
npm run build:uat

# 生产环境构建
npm run build:prod

# 监听文件变化并自动构建
npm run watch

# 加载插件到Photoshop
npm run uxp:load

# 重新加载插件
npm run uxp:reload
```

## 项目结构

```
src/
├── components/
│   ├── common/
│   │   └── ui/
│   │       ├── Tabs.vue          # 支持图标的Tabs组件
│   │       └── Icon.vue          # 自定义图标组件
│   └── psSimple/
├── pages/
│   └── Home.vue                  # 主页面，使用带图标的Tabs
├── assets/
│   ├── icon/                     # PNG图标资源
│   └── icons/                    # SVG图标资源
└── main.js
```

## UXP 项目特点

本项目是 Photoshop UXP 插件，与常规 Web 项目的主要区别：

1. 使用 Adobe Spectrum Web Components (`sp-*` 组件)
2. 支持 Photoshop API 集成
3. 文件系统访问权限
4. 网络访问限制
5. 特殊的构建和部署流程

## 自定义图标组件

项目使用自定义的 Icon 组件，基于 SVG 文件实现：

```vue
<template>
    <Icon :src="require('@/assets/icons/play.svg')" />
</template>

<script setup lang="ts">
import Icon from "@/components/common/ui/Icon.vue";
</script>
```

### 图标组件属性

| 属性  | 类型   | 默认值 | 说明            |
| ----- | ------ | ------ | --------------- |
| `src` | String | 必填   | SVG 文件路径    |
| `alt` | String | 'icon' | 图标的 alt 属性 |

### 添加新图标

1. 在 `src/assets/icons/` 目录下创建新的 SVG 文件
2. 在组件中使用 `require("@/assets/icons/your-icon.svg")` 引用
3. 将路径传递给 Icon 组件的 `src` 属性

## Tabs 组件属性

| 属性        | 类型    | 默认值       | 说明                                   |
| ----------- | ------- | ------------ | -------------------------------------- |
| `tabs`      | Array   | 必填         | 标签页配置数组                         |
| `direction` | String  | 'horizontal' | 标签页方向：'horizontal' 或 'vertical' |
| `iconOnly`  | Boolean | false        | 是否只显示图标，不显示文本             |

## 布局自适应

Tabs 组件会根据 `iconOnly` 属性智能调整布局：

### 垂直布局 (direction="vertical")

-   **正常模式**: 标签区域固定 96px 宽度，内容区域占剩余空间
-   **图标模式**: 标签区域固定 40px 宽度，内容区域占剩余空间

### 水平布局 (direction="horizontal")

-   **正常模式**: 标签区域自适应高度
-   **图标模式**: 标签区域固定 32px 高度，保持紧凑布局

### 布局优化特性

1. **固定宽度**: 使用固定宽度而不是百分比，避免布局抖动
2. **最小宽度**: 设置最小宽度确保图标有足够空间
3. **内容区域**: 使用 `flex-1` 让内容区域占剩余空间
4. **溢出处理**: 内容区域支持滚动，避免内容被截断

## 图标资源

项目中的图标资源位于以下目录：

### SVG 图标 (`src/assets/icons/`)

-   `play.svg` - 播放图标
-   `settings.svg` - 设置图标
-   `list.svg` - 列表图标
-   `bookmark.svg` - 书签图标
-   `apps.svg` - 应用网格图标
-   `home.svg` - 首页图标
-   `document.svg` - 文档图标
-   `layers.svg` - 图层图标
-   `code.svg` - 代码图标
-   `default.svg` - 默认图标

### PNG 图标 (`src/assets/icon/`)

-   `home.png` - 首页图标
-   `setting.png` - 设置图标
-   `template.png` - 模板图标
-   `work.png` - 工作图标

**注意：** PNG 图标主要用于插件本身的图标配置，在组件内部使用 SVG 图标文件。
