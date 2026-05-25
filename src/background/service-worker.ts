import { getAllWebsites } from '@/shared/storage/storage';
import { normalizeUrl } from '@/shared/storage/never-save';
import type { Website } from '@/shared/types';

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    console.log('Website Manager installed - using browser bookmarks');
  } else if (details.reason === 'update') {
    console.log('Website Manager updated');
  }

  chrome.contextMenus.create({
    id: 'add-to-manager',
    title: '添加到网站管理器',
    contexts: ['page']
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === 'add-to-manager') {
    chrome.action.openPopup();
  }
});

async function findWebsiteByUrl(url: string): Promise<Website | undefined> {
  const websites = await getAllWebsites();
  const normalizedTarget = normalizeUrl(url);

  const exactMatch = websites.find(w => normalizeUrl(w.url) === normalizedTarget);
  if (exactMatch) return exactMatch;

  try {
    const targetOrigin = new URL(url).origin;
    return websites.find(w => {
      try {
        return new URL(w.url).origin === targetOrigin;
      } catch {
        return false;
      }
    });
  } catch {
    return undefined;
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  switch (message.type) {
    case 'GET_CURRENT_TAB':
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        sendResponse({ tab: tabs[0] });
      });
      return true;

    case 'CHECK_URL_EXISTS':
      findWebsiteByUrl(message.payload.url).then((website) => {
        sendResponse({ payload: { exists: !!website, website } });
      });
      return true;

    default:
      return false;
  }
});

export {};
