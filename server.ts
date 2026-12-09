import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import { app, ensureDatabaseReady } from './src/server/app.ts';
import { getDatabaseMode } from './src/server/db.ts';

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  await ensureDatabaseReady();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Urban Spoon server listening on http://localhost:${PORT} (${getDatabaseMode()})`);
  });
}

startServer().catch((error) => {
  console.error('Fatal server startup error:', error);
  process.exit(1);
});
