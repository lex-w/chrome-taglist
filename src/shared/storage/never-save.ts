const NEVER_SAVE_KEY = 'websiteManagerNeverSave';

interface NeverSaveData {
  origins: string[];
}

// URL 标准化：提取 origin 用于匹配
export function normalizeUrlOrigin(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.origin;
  } catch {
    return url;
  }
}

// URL 标准化：用于精确匹配
export function normalizeUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.origin + urlObj.pathname.replace(/\/$/, '');
  } catch {
    return url;
  }
}

export async function addToNeverSaveList(url: string): Promise<void> {
  const origin = normalizeUrlOrigin(url);
  const data = await getNeverSaveList();
  if (!data.origins.includes(origin)) {
    data.origins.push(origin);
    await chrome.storage.sync.set({ [NEVER_SAVE_KEY]: data });
  }
}

export async function getNeverSaveList(): Promise<NeverSaveData> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(NEVER_SAVE_KEY, (result) => {
      resolve(result[NEVER_SAVE_KEY] || { origins: [] });
    });
  });
}

export async function isNeverSaveUrl(url: string): Promise<boolean> {
  const origin = normalizeUrlOrigin(url);
  const data = await getNeverSaveList();
  return data.origins.includes(origin);
}

export async function removeFromNeverSaveList(url: string): Promise<void> {
  const origin = normalizeUrlOrigin(url);
  const data = await getNeverSaveList();
  data.origins = data.origins.filter(o => o !== origin);
  await chrome.storage.sync.set({ [NEVER_SAVE_KEY]: data });
}