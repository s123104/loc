import os from 'os';

function isPrivateLan(address: string): boolean {
  return (
    address.startsWith('192.168.') ||
    address.startsWith('10.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(address)
  );
}

export function getLanIpv4(): string | null {
  const override = process.env.LAN_IP?.trim();
  if (override) return override;

  const candidates: string[] = [];

  for (const interfaces of Object.values(os.networkInterfaces())) {
    if (!interfaces) continue;
    for (const iface of interfaces) {
      if (iface.family === 'IPv4' && !iface.internal) {
        candidates.push(iface.address);
      }
    }
  }

  if (candidates.length === 0) return null;

  const preferred192 = candidates.find((addr) => addr.startsWith('192.168.'));
  if (preferred192) return preferred192;

  const privateAddr = candidates.find(isPrivateLan);
  return privateAddr ?? candidates[0];
}

export function printDevUrls(port: number): void {
  const lan = getLanIpv4();
  console.log('');
  console.log('  LOC dev server');
  console.log(`  Local:   http://localhost:${port}`);
  if (lan) {
    console.log(`  Network: http://${lan}:${port}  ← 手機同 Wi‑Fi 測試 / PWA 安裝`);
  } else {
    console.log('  Network: (no LAN IPv4 detected)');
  }
  console.log('');
}
