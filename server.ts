import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getLanIpv4, printDevUrls } from './server/lan.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const lanIp = getLanIpv4();
  if (lanIp && !isProd) {
    process.env.VITE_HMR_HOST = lanIp;
  }

  const app = express();

  if (!isProd) {
    const vite = await createViteServer({
      configFile: path.join(process.cwd(), 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');

    app.get('/sw.js', (_req, res) => {
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distPath, 'sw.js'));
    });

    app.get('/manifest.webmanifest', (_req, res) => {
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distPath, 'manifest.webmanifest'));
    });

    app.use(express.static(distPath, { maxAge: '1d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    if (isProd) {
      console.log(`LOC production server on http://0.0.0.0:${PORT}`);
    }
    printDevUrls(PORT);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
