import { spawn } from 'node:child_process';
import { once } from 'node:events';

// Builds the base kubectl args shared across commands.
export function buildBaseArgs(config) {
  return [
    '--kubeconfig', config.kubeconfig,
    '--insecure-skip-tls-verify',
    '--namespace', config.namespace,
  ];
}

// Runs a kubectl command and collects stdout/stderr.
export async function runKubectl(args) {
  const process = spawn('kubectl', args);
  let stdout = '';
  let stderr = '';

  process.stdout.on('data', (chunk) => (stdout += chunk));
  process.stderr.on('data', (chunk) => (stderr += chunk));

  const [code] = await once(process, 'close');
  return { code, stdout, stderr };
}

//  Runs kubectl and pipes stdout directly to a write stream.
export async function runKubectlToStream(args, writeStream) {
  const process = spawn('kubectl', args);
  let stderr = '';

  process.stdout.pipe(writeStream);
  process.stderr.on('data', (chunk) => (stderr += chunk));

  const [code] = await once(process, 'close');
  return { code, stderr };
}
