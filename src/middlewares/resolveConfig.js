import { existsSync, mkdirSync } from 'node:fs';
import { NAMESPACE_CONFIG, DEFAULT_NS } from '../data/constant.js';

export function resolveConfig(req, res, next) {
  const namespace = req.query.namespace || DEFAULT_NS;
  const config = NAMESPACE_CONFIG[namespace];

  if (!config) {
    return res.status(400).json({ error: `Unknown namespace: "${namespace}"` });
  }

  if (!existsSync(config.logsDir)) {
    mkdirSync(config.logsDir, { recursive: true });
  }

  req.nsConfig = config;
  next();
}
