# vite-plugin-vendor-inject

一个用于注入第三方文件到 Vite 构建产物的插件。

## 特性

- ✅ 自动将第三方文件复制到构建输出目录
- ✅ 支持在开发模式下提供文件服务
- ✅ 支持自动注入 script/link 标签到 HTML
- ✅ 支持多页面应用，根据匹配规则注入指定页面
- ✅ 完整的 TypeScript 类型支持

## 安装

```bash
# npm
npm install vite-plugin-vendor-inject

# yarn
yarn add vite-plugin-vendor-inject

# pnpm
pnpm add vite-plugin-vendor-inject
```

## 使用

### 基础用法

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { vitePluginVendorInject } from 'vite-plugin-vendor-inject';

export default defineConfig({
  plugins: [
    vitePluginVendorInject({
      files: [
        {
          from: 'node_modules/some-lib/dist/lib.js',
          to: 'vendor/lib.js',
          inject: true,
        },
      ],
    }),
  ],
});
```

### 使用预设

```typescript
import { vitePluginVendorInject } from 'vite-plugin-vendor-inject';

export default defineConfig({
  plugins: [
    vitePluginVendorInject({
      preset: 'MseSoft',
    }),
  ],
});
```

### 自定义注入配置

```typescript
vitePluginVendorInject({
  files: [
    {
      from: 'node_modules/some-lib/style.css',
      to: 'vendor/style.css',
      inject: {
        type: 'link',
        position: 'head',
        rel: 'stylesheet',
      },
    },
  ],
});
```

### 多页面应用配置

支持根据匹配规则注入指定页面，使用 [picomatch](https://github.com/micromatch/picomatch) 提供强大的 glob 匹配：

```typescript
import { defineConfig } from 'vite';
import { resolve } from 'path';
import { vitePluginVendorInject } from 'vite-plugin-vendor-inject';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin/index.html'),
        window: resolve(__dirname, 'window.html'),
      },
    },
  },
  plugins: [
    vitePluginVendorInject({
      files: [
        // 匹配所有页面
        { from: 'public/vendor/polyfill.js', inject: true },
        // 精确匹配
        { from: 'public/vendor/home.js', inject: { pages: ['/index.html'] } },
        // glob 通配符，匹配 /admin/ 下所有页面
        { from: 'public/vendor/admin-lib.js', inject: { pages: ['/admin/**'] } },
        // 正则表达式匹配
        { from: 'public/vendor/regex.js', inject: { pages: [/^\/admin\/(users|roles)/] } },
        //  多种模式匹配
        {
          from: 'public/vendor/multi.js',
          inject: { pages: ['/index.html', '/about.html', '/admin/**'] },
        },
      ],
    }),
  ],
});
```

#### 匹配规则

| 配置示例                        | 匹配的页面                                        | 说明                        |
| ------------------------------- | ------------------------------------------------- | --------------------------- |
| `['/index.html']`               | `/index.html`                                     | 精确匹配                    |
| `[/^\/admin\//]`                | `/admin/` 开头的所有页面                          | 正则表达式匹配              |
| `['/admin/*.html']`             | `/admin/index.html`<br>`/admin/users.html`        | `*` 匹配单层路径            |
| `['/admin/**']`                 | `/admin/` 下所有页面                              | `**` 匹配多层路径           |
| `['**/*.html']`                 | 所有 `.html` 文件                                 | 全局通配符                  |
| `['/*/dashboard.html']`         | `/admin/dashboard.html`<br>`/user/dashboard.html` | 任意单层目录                |
| `['/admin/user?.html']`         | `/admin/user1.html`<br>`/admin/userA.html`        | `?` 匹配单个字符            |
| `['/admin/user[0-9].html']`     | `/admin/user1.html`<br>`/admin/user9.html`        | `[]` 匹配字符集中的任一字符 |
| `['/admin/{users,roles}.html']` | `/admin/users.html`<br>`/admin/roles.html`        | `{}` 匹配多个选项           |

## API

### PluginOptions

| 参数     | 类型           | 是否必需 | 说明         |
| -------- | -------------- | -------- | ------------ |
| `files`  | `VendorFile[]` | 否       | 文件配置列表 |
| `preset` | `'MseSoft'`    | 否       | 预设名称     |

### VendorFile

| 参数     | 类型                      | 是否必需 | 说明               |
| -------- | ------------------------- | -------- | ------------------ |
| `from`   | `string`                  | 是       | 源文件路径         |
| `to`     | `string`                  | 否       | 目标文件路径       |
| `inject` | `boolean \| InjectConfig` | 否       | 是否注入或注入配置 |

### InjectConfig

| 参数       | 类型                                                   | 是否必需 | 默认值     | 说明                                 |
| ---------- | ------------------------------------------------------ | -------- | ---------- | ------------------------------------ |
| `type`     | `'script' \| 'link'`                                   | 否       | `'script'` | 标签类型                             |
| `position` | `'head' \| 'body' \| 'head-prepend' \| 'body-prepend'` | 否       | `'body'`   | 注入位置                             |
| `pages`    | `Array<string \| RegExp>`                              | 否       |            | 指定注入的页面。不配置则注入所有页面 |

其他属性会作为 HTML 标签的 attributes 传递，例如 `async`、`defer`、`rel` 等。

## 开发

```bash
# 安装依赖
pnpm install

# 构建
pnpm run build
```
