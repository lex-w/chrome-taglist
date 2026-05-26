import { Website, Group, Settings, CreateWebsiteInput, UpdateWebsiteInput, CreateGroupInput, UpdateGroupInput } from '../types';

export const EXTRA_DATA_KEY = 'websiteManagerExtraData';
export const SETTINGS_KEY = 'websiteManagerSettings';

interface ExtraDataItem {
  username?: string;
  notes?: string;
  favicon?: string;
  visitCount?: number;
  lastVisitedAt?: number;
  icon?: string;
  color?: string;
}

interface ExtraData {
  [id: string]: ExtraDataItem;
}

const GROUP_DATA_KEY = 'websiteManagerGroupData';

interface GroupExtraData {
  [groupId: string]: {
    icon?: string;
    color?: string;
  };
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  appStyle: 'tech',
  defaultGroupId: '',
  sortBy: 'browser',
  sortOrder: 'asc',
  confirmBeforeDelete: true
};

function getFaviconFromUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    return `${urlObj.origin}/favicon.ico`;
  } catch {
    return '';
  }
}

function bookmarkToWebsite(bookmark: chrome.bookmarks.BookmarkTreeNode, extra: ExtraDataItem | undefined, groupId: string): Website {
  return {
    id: bookmark.id,
    name: bookmark.title,
    url: bookmark.url || '',
    favicon: extra?.favicon || getFaviconFromUrl(bookmark.url || ''),
    groupId,
    order: bookmark.index || 0,
    username: extra?.username,
    notes: extra?.notes,
    createdAt: bookmark.dateAdded || Date.now(),
    updatedAt: Date.now(),
    visitCount: extra?.visitCount || 0,
    lastVisitedAt: extra?.lastVisitedAt
  };
}

async function getBookmarkTree(): Promise<chrome.bookmarks.BookmarkTreeNode[]> {
  return chrome.bookmarks.getTree();
}

function flattenBookmarks(
  node: chrome.bookmarks.BookmarkTreeNode,
  groups: Group[],
  websites: Website[],
  extraData: ExtraData,
  groupExtraData: GroupExtraData,
  parentId?: string
) {
  if (node.children && node.children.length > 0) {
    if (node.id !== '0' && node.title) {
      const groupExtra = groupExtraData[node.id] || {};
      groups.push({
        id: node.id,
        name: node.title,
        icon: groupExtra.icon,
        color: groupExtra.color,
        parentId: node.parentId || undefined,
        order: node.index || 0,
        createdAt: node.dateAdded || Date.now(),
        updatedAt: Date.now()
      });
      parentId = node.id;
    }
    node.children.forEach(child => flattenBookmarks(child, groups, websites, extraData, groupExtraData, parentId));
  } else if (node.url && node.title) {
    websites.push(bookmarkToWebsite(node, extraData[node.id], parentId || ''));
  }
}

async function getExtraData(): Promise<ExtraData> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(EXTRA_DATA_KEY, (result) => {
      resolve(result[EXTRA_DATA_KEY] || {});
    });
  });
}

async function saveExtraData(data: ExtraData): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.set({ [EXTRA_DATA_KEY]: data }, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

async function updateExtraDataItem(id: string, data: Partial<ExtraDataItem>): Promise<void> {
  const extraData = await getExtraData();
  extraData[id] = { ...extraData[id], ...data };
  await saveExtraData(extraData);
}

async function getGroupExtraData(): Promise<GroupExtraData> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(GROUP_DATA_KEY, (result) => {
      resolve(result[GROUP_DATA_KEY] || {});
    });
  });
}

async function saveGroupExtraData(data: GroupExtraData): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.set({ [GROUP_DATA_KEY]: data }, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

async function updateGroupExtraDataItem(groupId: string, data: Partial<GroupExtraData[string]>): Promise<void> {
  const groupExtraData = await getGroupExtraData();
  groupExtraData[groupId] = { ...groupExtraData[groupId], ...data };
  await saveGroupExtraData(groupExtraData);
}

export async function getSettings(): Promise<Settings> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(SETTINGS_KEY, (result) => {
      resolve({ ...DEFAULT_SETTINGS, ...(result[SETTINGS_KEY] || {}) });
    });
  });
}

export async function updateSettings(input: Partial<Settings>): Promise<Settings> {
  const settings = await getSettings();
  const newSettings = { ...settings, ...input };
  return new Promise((resolve, reject) => {
    chrome.storage.sync.set({ [SETTINGS_KEY]: newSettings }, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(newSettings);
      }
    });
  });
}

export async function getAllGroups(): Promise<Group[]> {
  const tree = await getBookmarkTree();
  const groups: Group[] = [];
  const websites: Website[] = [];
  const extraData = await getExtraData();
  const groupExtraData = await getGroupExtraData();

  tree.forEach(root => flattenBookmarks(root, groups, websites, extraData, groupExtraData));

  return groups.sort((a, b) => a.order - b.order);
}

export async function getGroupById(id: string): Promise<Group | undefined> {
  const groups = await getAllGroups();
  return groups.find(g => g.id === id);
}

export async function createGroup(input: CreateGroupInput): Promise<Group> {
  const bookmarkBar = await getBookmarkBarId();
  const folder = await chrome.bookmarks.create({
    parentId: input.parentId || bookmarkBar,
    title: input.name,
    index: input.order
  });

  if (input.icon || input.color) {
    await updateGroupExtraDataItem(folder.id, {
      icon: input.icon,
      color: input.color
    });
  }

  return {
    id: folder.id,
    name: folder.title,
    icon: input.icon,
    color: input.color,
    parentId: folder.parentId,
    order: folder.index || 0,
    createdAt: folder.dateAdded || Date.now(),
    updatedAt: Date.now()
  };
}

export async function getBookmarkBarId(): Promise<string> {
  const tree = await getBookmarkTree();
  if (tree[0] && tree[0].children && tree[0].children[0]) {
    return tree[0].children[0].id;
  }
  return '1';
}

export async function updateGroup(id: string, input: UpdateGroupInput): Promise<Group | null> {
  try {
    const updated = await chrome.bookmarks.update(id, {
      title: input.name
    });

    if (input.icon || input.color) {
      await updateGroupExtraDataItem(id, {
        icon: input.icon,
        color: input.color
      });
    }

    const groupExtraData = await getGroupExtraData();
    const groupExtra = groupExtraData[id] || {};

    return {
      id: updated.id,
      name: updated.title,
      icon: input.icon || groupExtra.icon,
      color: input.color || groupExtra.color,
      parentId: updated.parentId,
      order: updated.index || 0,
      createdAt: updated.dateAdded || Date.now(),
      updatedAt: Date.now()
    };
  } catch {
    return null;
  }
}

export async function deleteGroup(id: string): Promise<boolean> {
  try {
    const tree = await chrome.bookmarks.getSubTree(id);
    const bookmarkIds: string[] = [];

    function collectIds(node: chrome.bookmarks.BookmarkTreeNode) {
      if (node.url) bookmarkIds.push(node.id);
      if (node.children) node.children.forEach(collectIds);
    }

    if (tree[0]) collectIds(tree[0]);

    await chrome.bookmarks.removeTree(id);

    const extraData = await getExtraData();
    bookmarkIds.forEach(bid => delete extraData[bid]);
    await saveExtraData(extraData);

    const groupExtraData = await getGroupExtraData();
    delete groupExtraData[id];
    await saveGroupExtraData(groupExtraData);

    return true;
  } catch {
    return false;
  }
}

export async function moveGroup(id: string, newParentId: string, newIndex?: number): Promise<Group | null> {
  try {
    const moved = await chrome.bookmarks.move(id, {
      parentId: newParentId,
      index: newIndex
    });

    const groupExtraData = await getGroupExtraData();
    const groupExtra = groupExtraData[id] || {};

    return {
      id: moved.id,
      name: moved.title,
      icon: groupExtra.icon,
      color: groupExtra.color,
      parentId: moved.parentId,
      order: moved.index || 0,
      createdAt: moved.dateAdded || Date.now(),
      updatedAt: Date.now()
    };
  } catch {
    return null;
  }
}

export async function getAllWebsites(): Promise<Website[]> {
  const tree = await getBookmarkTree();
  const groups: Group[] = [];
  const websites: Website[] = [];
  const extraData = await getExtraData();
  const groupExtraData = await getGroupExtraData();

  tree.forEach(root => flattenBookmarks(root, groups, websites, extraData, groupExtraData));

  return websites;
}

export async function getWebsiteById(id: string): Promise<Website | undefined> {
  try {
    const bookmark = await chrome.bookmarks.get(id);
    if (bookmark[0] && bookmark[0].url) {
      const extraData = await getExtraData();
      return bookmarkToWebsite(bookmark[0], extraData[id], bookmark[0].parentId || '');
    }
  } catch {}
  return undefined;
}

export async function getWebsitesByGroup(groupId: string): Promise<Website[]> {
  const websites = await getAllWebsites();
  return websites.filter(w => w.groupId === groupId);
}

export async function createWebsite(input: CreateWebsiteInput): Promise<Website> {
  const bookmark = await chrome.bookmarks.create({
    parentId: input.groupId || await getBookmarkBarId(),
    title: input.name,
    url: input.url
  });

  await updateExtraDataItem(bookmark.id, {
    username: input.username,
    notes: input.notes,
    favicon: input.favicon || getFaviconFromUrl(input.url),
    visitCount: 0
  });

  return {
    id: bookmark.id,
    name: bookmark.title,
    url: bookmark.url || input.url,
    favicon: input.favicon || getFaviconFromUrl(input.url),
    groupId: bookmark.parentId || '',
    order: bookmark.index || 0,
    username: input.username,
    notes: input.notes,
    createdAt: bookmark.dateAdded || Date.now(),
    updatedAt: Date.now(),
    visitCount: 0
  };
}

export async function updateWebsite(id: string, input: UpdateWebsiteInput): Promise<Website | null> {
  try {
    const bookmark = await chrome.bookmarks.update(id, {
      title: input.name,
      url: input.url
    });

    if (input.groupId && input.groupId !== bookmark.parentId) {
      await chrome.bookmarks.move(id, { parentId: input.groupId });
    }

    await updateExtraDataItem(id, {
      username: input.username,
      notes: input.notes,
      favicon: input.favicon
    });

    const extraData = await getExtraData();
    return bookmarkToWebsite(bookmark, extraData[id], bookmark.parentId || '');
  } catch {
    return null;
  }
}

export async function deleteWebsite(id: string): Promise<boolean> {
  try {
    await chrome.bookmarks.remove(id);
    const extraData = await getExtraData();
    delete extraData[id];
    await saveExtraData(extraData);
    return true;
  } catch {
    return false;
  }
}

export async function moveWebsite(id: string, newGroupId: string): Promise<Website | null> {
  try {
    const moved = await chrome.bookmarks.move(id, { parentId: newGroupId });
    const extraData = await getExtraData();
    return bookmarkToWebsite(moved, extraData[id], moved.parentId || '');
  } catch {
    return null;
  }
}

export async function searchWebsites(query: string): Promise<Website[]> {
  const websites = await getAllWebsites();
  const lowerQuery = query.toLowerCase();
  return websites.filter(w =>
    w.name.toLowerCase().includes(lowerQuery) ||
    w.url.toLowerCase().includes(lowerQuery) ||
    w.username?.toLowerCase().includes(lowerQuery) ||
    w.notes?.toLowerCase().includes(lowerQuery)
  );
}

export async function incrementVisitCount(id: string): Promise<void> {
  const extraData = await getExtraData();
  const current = extraData[id]?.visitCount || 0;
  await updateExtraDataItem(id, {
    visitCount: current + 1,
    lastVisitedAt: Date.now()
  });
}

export async function getAllData(): Promise<{ groups: Group[]; websites: Website[]; settings: Settings }> {
  const groups = await getAllGroups();
  const websites = await getAllWebsites();
  const settings = await getSettings();
  return { groups, websites, settings };
}

export async function exportData(): Promise<string> {
  const { groups, websites, settings } = await getAllData();
  const groupExtraData = await getGroupExtraData();

  return JSON.stringify({ groups, websites, settings, groupExtraData }, null, 2);
}

export async function importData(jsonString: string): Promise<void> {
  const data = JSON.parse(jsonString);

  if (!data.groups || !data.websites) {
    throw new Error('Invalid data structure');
  }

  const groupIdMap: { [oldId: string]: string } = {};
  const bookmarkBarId = await getBookmarkBarId();

  for (const group of data.groups) {
    const folder = await chrome.bookmarks.create({
      parentId: bookmarkBarId,
      title: group.name
    });
    groupIdMap[group.id] = folder.id;
  }

  const groupExtraData: GroupExtraData = {};
  for (const group of data.groups) {
    const newId = groupIdMap[group.id];
    if (group.icon || group.color) {
      groupExtraData[newId] = {
        icon: group.icon,
        color: group.color
      };
    }
  }
  await saveGroupExtraData(groupExtraData);

  const extraData: ExtraData = {};
  for (const website of data.websites) {
    const newGroupId = groupIdMap[website.groupId] || bookmarkBarId;
    const bookmark = await chrome.bookmarks.create({
      parentId: newGroupId,
      title: website.name,
      url: website.url
    });

    extraData[bookmark.id] = {
      username: website.username,
      notes: website.notes,
      favicon: website.favicon,
      visitCount: website.visitCount,
      lastVisitedAt: website.lastVisitedAt
    };
  }

  await saveExtraData(extraData);

  if (data.settings) {
    await updateSettings(data.settings);
  }
}
