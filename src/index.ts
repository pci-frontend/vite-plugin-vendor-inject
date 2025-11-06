import { readFileSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import type { Plugin, ResolvedConfig, ViteDevServer, Connect, HtmlTagDescriptor } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import picomatch from 'picomatch';
import presets from './presets';
import type { VendorFile, InjectConfig } from './presets';

export type { VendorFile, InjectConfig, PresetConfig } from './presets';

export interface PluginOptions {
  files?: VendorFile[];
  preset?: 'MseSoft';
}

export function vitePluginVendorInject(options: PluginOptions = {}): Plugin {
  const { files = [] } = presets[options.preset as string] || options;

  let base = '/';
  let isBuild = false;

  return {
    name: 'vite-plugin-vendor-inject',

    configResolved(config: ResolvedConfig) {
      base = config.base;
      isBuild = config.command === 'build';
    },

    configureServer(server: ViteDevServer) {
      server.middlewares.use(
        (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
          const url = req.url?.split('?')[0];

          for (const file of files) {
            const targetPath = file.to || basename(file.from);

            if (url === `${base}${targetPath}`) {
              const sourcePath = resolve(process.cwd(), file.from);

              if (existsSync(sourcePath)) {
                const content = readFileSync(sourcePath);
                const ext = targetPath.split('.').pop();

                const mimeTypes: Record<string, string> = {
                  css: 'text/css',
                  js: 'application/javascript',
                  wasm: 'application/wasm',
                };
                res.setHeader('Content-Type', mimeTypes[ext!] || 'application/octet-stream');
                res.end(content);
                return;
              }
            }
          }
          next();
        }
      );
    },

    generateBundle() {
      if (!isBuild) return;

      for (const file of files) {
        const sourcePath = resolve(process.cwd(), file.from);
        if (!existsSync(sourcePath)) {
          this.warn(`⚠️ 未找到源文件: ${file.from}`);
          continue;
        }
        const content = readFileSync(sourcePath);
        const fileName = file.to || basename(file.from);
        this.emitFile({
          type: 'asset',
          fileName,
          source: content,
        });
      }
    },

    transformIndexHtml(html: string, ctx) {
      const tags: HtmlTagDescriptor[] = [];

      for (const file of files) {
        if (!file.inject) continue;

        const targetPath = file.to || basename(file.from);
        const fileUrl = `${base}${targetPath}`;

        if (file.inject === true) {
          tags.push({
            tag: 'script',
            attrs: { src: fileUrl },
            injectTo: 'body',
          });
        } else if (typeof file.inject === 'object') {
          const { position = 'body', type = 'script', pages, ...attrs } = file.inject;

          // 判断是否匹配当前页面
          if (!isMatchPage(ctx.path, pages)) continue;

          tags.push({
            tag: type,
            attrs: {
              [type === 'script' ? 'src' : 'href']: fileUrl,
              ...attrs,
            },
            injectTo: position,
          });
        }
      }
      return tags;
    },
  };
}

function isMatchPage(path: string, pages?: InjectConfig['pages']) {
  // 未配置则匹配所有页面
  if (!pages?.length) return true;

  return pages.some((page) => {
    // 正则表达式匹配
    if (page instanceof RegExp) {
      return page.test(path);
    }
    // picomatch glob 匹配
    if (typeof page === 'string') {
      if (!page) return false;
      const matcher = picomatch(page);
      return matcher(path);
    }
    return false;
  });
}
