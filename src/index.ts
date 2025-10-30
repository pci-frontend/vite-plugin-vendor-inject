import { readFileSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import type { Plugin, ResolvedConfig, ViteDevServer, Connect, HtmlTagDescriptor } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import presets from './presets';
import type { VendorFile } from './presets';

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

    transformIndexHtml(_html: string) {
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
          const { position = 'body', type = 'script', ...attrs } = file.inject;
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
