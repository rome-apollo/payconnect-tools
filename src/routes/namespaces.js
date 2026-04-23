import { Router } from 'express';
import { NAMESPACE_CONFIG, DEFAULT_NS } from '../data/constant.js';

const router = Router();

router.get('/', (_req, res) => {
  const list = Object.entries(NAMESPACE_CONFIG).map(([key, config]) => ({
    key,
    label: key,
    path: config.path,
  }));

  res.json({ namespaces: list, default: DEFAULT_NS });
});

export default router;
