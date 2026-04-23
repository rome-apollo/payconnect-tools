import { Router } from 'express';
import { resolveConfig } from '../middlewares/resolveConfig.js';
import { buildBaseArgs, runKubectl } from '../helpers/kubectl.js';
import { parsePodOutput } from '../helpers/parsePods.js';

const router = Router();

router.get('/', resolveConfig, async (req, res) => {
  const config = req.nsConfig;

  const args = [...buildBaseArgs(config), 'get', 'pod'];
  const { code, stdout, stderr } = await runKubectl(args);

  if (code !== 0) {
    return res.status(500).json({ error: stderr.trim() || 'kubectl failed' });
  }

  const pods = parsePodOutput(stdout);
  // console.log(`Fetched pods:`, pods.map(p => p.name.match(/plugin/)));

  const plugins = pods.filter((p) => /plugin/.test(p.name));
  console.log(`Plugins:`, plugins.map((p) => p.name));

  res.json({ pods, plugins });
});

export default router;
