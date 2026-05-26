export interface Website {
  id: string;
  name: string;
  url: string;
  favicon?: string;
  groupId: string;
  order?: number;
  username?: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
  visitCount: number;
  lastVisitedAt?: number;
}

export interface Group {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  parentId?: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  appStyle: 'calm' | 'night' | 'forest' | 'graphite' | 'tech';
  defaultGroupId: string;
  sortBy: 'browser' | 'name' | 'createdAt' | 'updatedAt' | 'visitCount';
  sortOrder: 'asc' | 'desc';
  confirmBeforeDelete: boolean;
}

export type CreateWebsiteInput = {
  name: string;
  url: string;
  groupId?: string;
  favicon?: string;
  username?: string;
  notes?: string;
};

export type UpdateWebsiteInput = Partial<CreateWebsiteInput> & { groupId?: string };

export type CreateGroupInput = {
  name: string;
  icon?: string;
  color?: string;
  parentId?: string;
  order?: number;
};

export type UpdateGroupInput = Partial<CreateGroupInput>;
