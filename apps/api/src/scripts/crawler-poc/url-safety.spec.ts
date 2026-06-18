import { isUrlSafe, isIpSafe } from './url-safety';

describe('URL Safety Validation', () => {
  it('should allow secure and standard URLs', async () => {
    expect(isUrlSafe('https://example.com')).toBe(true);
    expect(isUrlSafe('http://example.com')).toBe(true);
    expect(isUrlSafe('https://chatgpt.com/some/path?query=1')).toBe(true);

    expect(await isIpSafe('https://example.com')).toBe(true);
    expect(await isIpSafe('http://example.com')).toBe(true);
  });

  it('should reject local hostnames and private IPs', async () => {
    expect(isUrlSafe('http://localhost:3000')).toBe(false);
    expect(isUrlSafe('http://127.0.0.1')).toBe(false);
    expect(isUrlSafe('http://0.0.0.0')).toBe(false);
    expect(isUrlSafe('http://10.0.0.1')).toBe(false);
    expect(isUrlSafe('http://192.168.1.1')).toBe(false);
    expect(isUrlSafe('http://172.16.0.1')).toBe(false);
    expect(isUrlSafe('http://172.31.255.255')).toBe(false);

    expect(await isIpSafe('http://localhost:3000')).toBe(false);
    expect(await isIpSafe('http://127.0.0.1')).toBe(false);
  });

  it('should reject link-local and metadata IPs', async () => {
    expect(isUrlSafe('http://169.254.169.254/latest/meta-data')).toBe(false);
    expect(await isIpSafe('http://169.254.169.254/latest/meta-data')).toBe(
      false,
    );
  });

  it('should reject non-HTTP/HTTPS protocols', () => {
    expect(isUrlSafe('file:///etc/passwd')).toBe(false);
    expect(isUrlSafe('ftp://example.com/file')).toBe(false);
    expect(isUrlSafe('gopher://example.com')).toBe(false);
  });

  it('should reject invalid URLs', () => {
    expect(isUrlSafe('')).toBe(false);
    expect(isUrlSafe('not-a-url')).toBe(false);
    expect(isUrlSafe('http://')).toBe(false);
  });
});
