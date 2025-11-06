import { resolve } from 'node:path';

export interface VendorFile {
  // 源文件路径
  from: string;
  // 目标文件路径
  to?: string;
  // 是否注入或注入配置
  inject?: boolean | InjectConfig;
}

// 注入配置
export interface InjectConfig {
  // 注入位置
  position?: 'head' | 'body' | 'head-prepend' | 'body-prepend';
  // 标签类型
  type?: 'script' | 'link';
  // 指定注入的页面
  pages?: Array<string | RegExp>;
  // 其他配置项
  [key: string]: any;
}

// 预设配置
export interface PresetConfig {
  files: VendorFile[];
}

function getMseSoftFiles(): VendorFile[] {
  return [
    'all.js',
    'common.js',
    'controller.js',
    'ffmpeg-worker.js',
    'libffmpeg.js',
    'libffmpeg.wasm',
    'libffmpeg_with_threads.js',
    'libffmpeg_with_threads.wasm',
    'libffmpeg_with_threads.worker.js',
    'libffmpeg_with_threads_simd.js',
    'libffmpeg_with_threads_simd.wasm',
    'libffmpeg_with_threads_simd.worker.js',
    'mse-player.js',
    'pcm-player.js',
    'player.js',
    'soft-player.js',
    'wasm-feature-detect.js',
    'wasm-loader.js',
    'webgl.js',
  ].map((item) => ({
    from: resolve('node_modules/@ecp/ecp-player/vendor/', item),
    to: `vendor/${item}`,
    inject: item === 'all.js',
  }));
}

const presets: Record<string, PresetConfig> = {
  MseSoft: {
    files: getMseSoftFiles(),
  },
};

export default presets;
