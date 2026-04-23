import { Router } from 'express';
import { createWriteStream } from 'node:fs';
import path from 'node:path';
import { resolveConfig } from '../middlewares/resolveConfig.js';
import { buildBaseArgs, runKubectlToStream } from '../helpers/kubectl.js';

const router = Router();

router.get('/', resolveConfig, async (req, res) => {
  const config = req.nsConfig;
  const { pod, since = '15m' } = req.query;

  if (!pod) {
    return res.status(400).json({ error: 'pod param required' });
  }

  const fileName   = `${pod}-${since}.txt`;
  const outputPath = path.join(config.logsDir, fileName);

  const args = [
    ...buildBaseArgs(config),
    'logs',
    `--since=${since}`,
    pod,
  ];

  const writeStream = createWriteStream(outputPath);
  const { code, stderr } = await runKubectlToStream(args, writeStream);

  if (code !== 0) {
    return res.status(500).json({ error: stderr.trim() || 'kubectl logs failed' });
  }

  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
  res.setHeader('Content-Type', 'text/plain');
  res.sendFile(path.resolve(outputPath));
});

export default router;
