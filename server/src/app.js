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
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
app.get('/uploads/:filename', async (req, res, next) => {
  try {
    const file = await Upload.findOne({ filename: req.params.filename });
    if (!file) return next();
    res.set('Content-Type', file.contentType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(file.data);
  } catch (err) {
    return next(err);
  }
});

const routesDir = path.join(__dirname, 'routes');
const files = fs.readdirSync(routesDir).filter((f) => f.endsWith('.routes.js')).sort();
for (const file of files) {
  const mod = await import(pathToFileURL(path.join(routesDir, file)).href);
  app.use('/api', mod.default); // mỗi file route tự khai báo đường dẫn đầy đủ sau /api
}

const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);
export default app;
