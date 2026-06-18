import * as dns from 'dns';

export function isUrlSafe(urlStr: string): boolean {
  if (!urlStr) return false;

  // 1. Only allow http/https protocols
  if (!urlStr.startsWith('http://') && !urlStr.startsWith('https://')) {
    return false;
  }

  try {
    const parsed = new URL(urlStr);
    const hostname = parsed.hostname;

    if (!hostname) return false;

    const hostnameLower = hostname.toLowerCase();

    // 2. Reject localhost and local names
    if (
      hostnameLower === 'localhost' ||
      hostnameLower.endsWith('.local') ||
      hostnameLower === '0.0.0.0'
    ) {
      return false;
    }

    // 3. Reject direct loopback and private IP patterns
    // Quick regex for IPv4 loopback and private ranges
    // 127.x.x.x
    if (/^127\./.test(hostnameLower)) return false;
    // 10.x.x.x
    if (/^10\./.test(hostnameLower)) return false;
    // 172.16.x.x to 172.31.x.x
    if (/^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostnameLower)) return false;
    // 192.168.x.x
    if (/^192\.168\./.test(hostnameLower)) return false;
    // 169.254.x.x (AWS/Cloud link-local metadata)
    if (/^169\.254\./.test(hostnameLower)) return false;

    return true;
  } catch {
    return false;
  }
}

/**
 * Perform deep DNS resolution check to prevent DNS Rebinding / SSRF
 */
export async function isIpSafe(urlStr: string): Promise<boolean> {
  if (!isUrlSafe(urlStr)) return false;

  try {
    const parsed = new URL(urlStr);
    const hostname = parsed.hostname;
    if (!hostname) return false;

    // Resolve hostname to IP addresses
    const ips = await new Promise<string[]>((resolve) => {
      dns.resolve(hostname, (err, addresses) => {
        if (err) {
          // Fallback to lookup
          dns.lookup(hostname, (lookupErr, address) => {
            if (lookupErr) {
              resolve([]);
            } else {
              resolve([address]);
            }
          });
        } else {
          resolve(addresses);
        }
      });
    });

    for (const ip of ips) {
      // Check IPv4 private IP ranges
      if (
        ip.startsWith('127.') ||
        ip.startsWith('10.') ||
        ip.startsWith('192.168.') ||
        ip.startsWith('169.254.') ||
        ip === '0.0.0.0'
      ) {
        return false;
      }
      if (ip.startsWith('172.')) {
        const parts = ip.split('.');
        const second = parseInt(parts[1], 10);
        if (second >= 16 && second <= 31) {
          return false;
        }
      }
      // Check IPv6 loopback/local range
      if (ip === '::1' || ip === '::' || ip.startsWith('fe80:')) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}
