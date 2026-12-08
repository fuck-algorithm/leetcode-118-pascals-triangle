import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchGitHubStars } from '../../src/utils/github';
import { getStarCache, isCacheValid } from '../../src/utils/storage';

vi.mock('../../src/utils/storage', () => ({
  getStarCache: vi.fn(),
  saveStarCache: vi.fn(),
  isCacheValid: vi.fn(),
}));

afterEach(() => vi.restoreAllMocks());

describe('fetchGitHubStars', () => {
  it('returns fresh cached stars without making a network request', async () => {
    vi.mocked(getStarCache).mockResolvedValue({ count: 42, timestamp: 1000 });
    vi.mocked(isCacheValid).mockReturnValue(true);
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    await expect(fetchGitHubStars()).resolves.toBe(42);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('falls back to expired cached stars when the GitHub request fails', async () => {
    vi.mocked(getStarCache).mockResolvedValue({ count: 17, timestamp: 1 });
    vi.mocked(isCacheValid).mockReturnValue(false);
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    await expect(fetchGitHubStars()).resolves.toBe(17);
  });

  it('returns zero when both GitHub and cache are unavailable', async () => {
    vi.mocked(getStarCache).mockResolvedValue(null);
    vi.mocked(isCacheValid).mockReturnValue(false);
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    await expect(fetchGitHubStars()).resolves.toBe(0);
  });
});
