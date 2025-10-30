# vite-plugin-vendor-inject

一个用于注入第三方文件到 Vite 构建产物的插件。

## 特性

- ✅ 自动将第三方文件复制到构建输出目录
- ✅ 支持在开发模式下提供文件服务
- ✅ 支持自动注入 script/link 标签到 HTML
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

| 参数       | 类型                                                   | 是否必需 | 说明     |
| ---------- | ------------------------------------------------------ | -------- | -------- |
| `type`     | `'script' \| 'link'`                                   | 否       | 标签类型 |
| `position` | `'head' \| 'body' \| 'head-prepend' \| 'body-prepend'` | 否       | 注入位置 |

## 开发

```bash
# 安装依赖
pnpm install

# 构建
pnpm run build
```
