import type { Group, Website, Settings } from '@/shared/types';
import { buildTreeData } from './treeData';

const settings: Settings = {
  theme: 'system',
  appStyle: 'calm',
  defaultGroupId: '',
  sortBy: 'name',
  sortOrder: 'asc',
  confirmBeforeDelete: true
};

const groups: Group[] = [
  { id: '1', name: 'Bookmarks Bar', parentId: '0', order: 0, createdAt: 1, updatedAt: 1 },
  { id: '10', name: 'Work', parentId: '1', order: 0, createdAt: 1, updatedAt: 1 },
  { id: '11', name: 'Docs', parentId: '10', order: 1, createdAt: 1, updatedAt: 1 }
];

const websites: Website[] = [
  {
    id: '99',
    name: 'Alpha',
    url: 'https://alpha.example.com',
    groupId: '10',
    order: 2,
    createdAt: 1,
    updatedAt: 1,
    visitCount: 0
  },
  {
    id: '100',
    name: 'Example',
    url: 'https://example.com',
    groupId: '11',
    order: 0,
    createdAt: 1,
    updatedAt: 1,
    visitCount: 0
  },
  {
    id: '101',
    name: 'Beta',
    url: 'https://beta.example.com',
    groupId: '10',
    order: 0,
    createdAt: 1,
    updatedAt: 1,
    visitCount: 0
  }
];

const tree = buildTreeData({
  groups,
  websites,
  searchQuery: '',
  sortBy: settings.sortBy,
  sortOrder: settings.sortOrder
});

if (tree.length !== 1) {
  throw new Error(`Expected one top-level folder, got ${tree.length}`);
}

if (tree[0].children.length !== 1) {
  throw new Error(`Expected Work to contain Docs, got ${tree[0].children.length} folders`);
}

if (tree[0].children[0].websites[0]?.id !== '100') {
  throw new Error('Expected nested Docs folder to contain Example website');
}

const entryIds = tree[0].entries.map((entry) => entry.type === 'group' ? entry.item.group.id : entry.item.id);
const expectedEntryIds = ['101', '11', '99'];

if (entryIds.join(',') !== expectedEntryIds.join(',')) {
  throw new Error(`Expected Work entries to follow browser order ${expectedEntryIds.join(',')}, got ${entryIds.join(',')}`);
}
