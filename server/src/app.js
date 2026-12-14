import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/error.js';
import Upload from './models/Upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json());
app.use(morgan('dev'));
app.use(
  '/uploads',
  express.static(path.join(__dirname, '..', 'uploads'), {
    maxAge: '30d',
    etag: true,
    immutable: true,
  })
);
app.get('/uploads/:filename', async (req, res, next) => {
  try {
    const file = await Upload.findOne({ filename: req.params.filename });
    if (!file || !file.data) return next();
    const buf = Buffer.isBuffer(file.data) ? file.data : Buffer.from(file.data.buffer);
    res.set('Content-Type', file.contentType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(buf);
  } catch (err) {
    return next(err);
  }
});

const routesDir = path.join(__dirname, 'routes');
const files = fs.readdirSync(routesDir).filter((f) => f.endsWith('.routes.js')).sort();
for (const file of files) {
  const mod = await import(pathToFileURL(path.join(routesDir, file)).href);
  app.use('/api', mod.default);
}

const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(
    express.static(clientDist, {
      etag: true,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.includes(`${path.sep}banners${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        }
      },
    })
  );
  app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);
export default app;
