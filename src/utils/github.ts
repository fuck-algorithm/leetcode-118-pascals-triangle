import { getStarCache, saveStarCache, isCacheValid } from './storage';

const REPO_OWNER = 'fuck-algorithm';
const REPO_NAME = 'leetcode-118-pascals-triangle';

export const GITHUB_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;

export async function fetchGitHubStars(): Promise<number> {
  // 先检查缓存
  const cache = await getStarCache();
  if (cache && isCacheValid(cache)) {
    return cache.count;
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch');
    }
    
    const data = await response.json();
    const stars = data.stargazers_count || 0;
    
    // 保存到缓存
    await saveStarCache(stars);
    
    return stars;
  } catch {
    // 如果请求失败，尝试返回缓存的值
    if (cache) {
      return cache.count;
    }
    return 0;
  }
}
