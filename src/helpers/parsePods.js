
// Parses raw `kubectl get pod` stdout into a structured array.
export function parsePodOutput(stdout) {
  const lines = stdout.trim().split('\n').filter(Boolean);

  // console.log('Raw kubectl output:\n', lines);
  // lines[0] is the header; slice it off
  return lines.slice(1).map((line) => {

    const cols = line.trim().split(/\s+/);
    // console.log('Line:', cols);
    // console.log('Restarts:', cols[3]);
    // console.log('With Restarts:', cols[3] != 0);

    let restart = cols[3] + ' ' + cols[4] + ' ' +  cols[5];

    return {
      name: cols[0] ?? '',
      ready: cols[1] ?? '',
      status: cols[2] ?? '',
      // restarts: cols[3] ?? '',
      restarts: cols[3] != 0 ? restart : cols[3] ?? '',
      age: cols[3] != 0 ? cols[6] ?? '' : cols[4] ?? '',
    };
  });
}
