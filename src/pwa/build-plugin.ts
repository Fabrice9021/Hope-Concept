import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import type { Plugin } from 'vite';

export default function hopePwaAssets(): Plugin {
  let root = '';
  const icons = [{ file: 'hope-192.png', size: 192 }, { file: 'hope-512.png', size: 512 }, { file: 'hope-180.png', size: 180 }];
  return {
    name: 'hope-pwa-assets',
    configResolved(config) { root = config.root; },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const pathname = request.url?.split('?')[0];
        const icon = icons.find(item => pathname === '/icons/' + item.file);
        if (!icon || !['GET', 'HEAD'].includes(request.method || '')) { next(); return; }
        try {
          const svg = await readFile(path.join(root, 'public/icons/hope.svg'));
          const png = await sharp(svg).resize(icon.size, icon.size).png().toBuffer();
          response.setHeader('Content-Type', 'image/png');
          response.setHeader('Cache-Control', 'no-cache');
          response.end(request.method === 'HEAD' ? undefined : png);
        } catch (error) { next(error); }
      });
    },
    async generateBundle(_options, bundle) {
      const svg = await readFile(path.join(root, 'public/icons/hope.svg'));
      for (const icon of icons) this.emitFile({ type: 'asset', fileName: 'icons/' + icon.file, source: await sharp(svg).resize(icon.size, icon.size).png().toBuffer() });
      const offline = await readFile(path.join(root, 'src/pwa/offline.html'), 'utf8');
      const worker = await readFile(path.join(root, 'src/pwa/service-worker.js'), 'utf8');
      const hash = createHash('sha256').update(worker).update(offline).update(svg);
      for (const filename of Object.keys(bundle).sort()) {
        const file = bundle[filename];
        hash.update(filename).update(file.type === 'chunk' ? file.code : file.source);
      }
      const version = hash.digest('hex').slice(0, 16);
      this.emitFile({ type: 'asset', fileName: 'hope-offline.html', source: offline });
      this.emitFile({ type: 'asset', fileName: 'hope-sw.js', source: worker.replace('__HOPE_PWA_VERSION__', version) });
    },
  };
}
