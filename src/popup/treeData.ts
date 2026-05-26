import type { Group, Website, Settings } from '@/shared/types';

export interface TreeItem {
  group: Group;
  websites: Website[];
  children: TreeItem[];
  entries: TreeEntry[];
}

export type TreeEntry =
  | { type: 'group'; order: number; item: TreeItem }
  | { type: 'website'; order: number; item: Website };

interface BuildTreeDataInput {
  groups: Group[];
  websites: Website[];
  searchQuery: string;
  sortBy: Settings['sortBy'];
  sortOrder: Settings['sortOrder'];
}

function sortWebsites(list: Website[], sortBy: Settings['sortBy'], sortOrder: Settings['sortOrder']) {
  return [...list].sort((a, b) => {
    let compare = 0;
    if (sortBy === 'browser') {
      compare = (a.order || 0) - (b.order || 0);
    } else {
      switch (sortBy) {
        case 'name':
          compare = a.name.localeCompare(b.name);
          break;
        case 'createdAt':
          compare = a.createdAt - b.createdAt;
          break;
        case 'updatedAt':
          compare = a.updatedAt - b.updatedAt;
          break;
        case 'visitCount':
          compare = a.visitCount - b.visitCount;
          break;
      }
    }
    return sortOrder === 'desc' ? -compare : compare;
  });
}

function matchesSearch(website: Website, query: string) {
  return (
    website.name.toLowerCase().includes(query) ||
    website.url.toLowerCase().includes(query) ||
    website.username?.toLowerCase().includes(query)
  );
}

function hasVisibleContent(item: TreeItem) {
  return item.websites.length > 0 || item.children.some(hasVisibleContent);
}

export function buildTreeData({ groups, websites, searchQuery, sortBy, sortOrder }: BuildTreeDataInput): TreeItem[] {
  const query = searchQuery.trim().toLowerCase();
  const filteredWebsites = sortWebsites(websites, sortBy, sortOrder).filter((website) =>
    query ? matchesSearch(website, query) : true
  );

  const visibleGroups = groups
    .filter((group) => group.parentId !== '0' && group.id !== '1')
    .sort((a, b) => a.order - b.order);
  const visibleGroupIds = new Set(visibleGroups.map((group) => group.id));
  const websitesByGroup = new Map<string, Website[]>();

  filteredWebsites.forEach((website) => {
    const groupWebsites = websitesByGroup.get(website.groupId) || [];
    groupWebsites.push(website);
    websitesByGroup.set(website.groupId, groupWebsites);
  });

  const buildNode = (group: Group): TreeItem => {
    const websitesInGroup = websitesByGroup.get(group.id) || [];
    const childGroups = visibleGroups
      .filter((child) => child.parentId === group.id)
      .map(buildNode);
    const entries: TreeEntry[] = [
      ...childGroups.map((child) => ({ type: 'group' as const, order: child.group.order, item: child })),
      ...websitesInGroup.map((website) => ({ type: 'website' as const, order: website.order || 0, item: website }))
    ].sort((a, b) => a.order - b.order);

    return {
      group,
      websites: websitesInGroup,
      children: childGroups,
      entries
    };
  };

  return visibleGroups
    .filter((group) => !group.parentId || !visibleGroupIds.has(group.parentId))
    .map(buildNode)
    .filter((item) => !query || hasVisibleContent(item));
}
