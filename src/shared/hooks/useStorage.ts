import { useState, useEffect, useCallback } from 'react';
import type { Website, Group, Settings, CreateWebsiteInput, CreateGroupInput } from '../types';
import * as storage from '../storage/storage';

interface UseStorageReturn {
  websites: Website[];
  groups: Group[];
  settings: Settings;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createWebsite: (input: CreateWebsiteInput) => Promise<Website>;
  updateWebsite: (id: string, input: Partial<Website>) => Promise<Website | null>;
  deleteWebsite: (id: string) => Promise<boolean>;
  moveWebsite: (id: string, groupId: string) => Promise<Website | null>;
  createGroup: (input: CreateGroupInput) => Promise<Group>;
  updateGroup: (id: string, input: Partial<Group>) => Promise<Group | null>;
  deleteGroup: (id: string) => Promise<boolean>;
  moveGroup: (id: string, parentId: string, index?: number) => Promise<Group | null>;
  updateSettings: (input: Partial<Settings>) => Promise<Settings>;
}

export function useStorage(): UseStorageReturn {
  const [groups, setGroups] = useState<Group[]>([]);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [settings, setSettings] = useState<Settings>(storage.DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const data = await storage.getAllData();
      setGroups(data.groups);
      setWebsites(data.websites);
      setSettings(data.settings);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();

    // 监听书签变化
    const bookmarkListener = () => {
      refresh();
    };

    chrome.bookmarks.onCreated.addListener(bookmarkListener);
    chrome.bookmarks.onRemoved.addListener(bookmarkListener);
    chrome.bookmarks.onChanged.addListener(bookmarkListener);
    chrome.bookmarks.onMoved.addListener(bookmarkListener);

    // 监听存储变化（额外数据和设置）
    const storageListener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes[storage.EXTRA_DATA_KEY] || changes[storage.SETTINGS_KEY]) {
        refresh();
      }
    };
    chrome.storage.onChanged.addListener(storageListener);

    return () => {
      chrome.bookmarks.onCreated.removeListener(bookmarkListener);
      chrome.bookmarks.onRemoved.removeListener(bookmarkListener);
      chrome.bookmarks.onChanged.removeListener(bookmarkListener);
      chrome.bookmarks.onMoved.removeListener(bookmarkListener);
      chrome.storage.onChanged.removeListener(storageListener);
    };
  }, [refresh]);

  const createWebsite = useCallback(async (input: CreateWebsiteInput) => {
    const website = await storage.createWebsite(input);
    return website;
  }, []);

  const updateWebsite = useCallback(async (id: string, input: Partial<Website>) => {
    return await storage.updateWebsite(id, input);
  }, []);

  const deleteWebsite = useCallback(async (id: string) => {
    return await storage.deleteWebsite(id);
  }, []);

  const moveWebsite = useCallback(async (id: string, groupId: string) => {
    return await storage.moveWebsite(id, groupId);
  }, []);

  const createGroup = useCallback(async (input: CreateGroupInput) => {
    const group = await storage.createGroup(input);
    return group;
  }, []);

  const updateGroup = useCallback(async (id: string, input: Partial<Group>) => {
    return await storage.updateGroup(id, input);
  }, []);

  const deleteGroup = useCallback(async (id: string) => {
    return await storage.deleteGroup(id);
  }, []);

  const moveGroup = useCallback(async (id: string, parentId: string, index?: number) => {
    return await storage.moveGroup(id, parentId, index);
  }, []);

  const updateSettings = useCallback(async (input: Partial<Settings>) => {
    return await storage.updateSettings(input);
  }, []);

  return {
    websites,
    groups,
    settings,
    loading,
    error,
    refresh,
    createWebsite,
    updateWebsite,
    deleteWebsite,
    moveWebsite,
    createGroup,
    updateGroup,
    deleteGroup,
    moveGroup,
    updateSettings
  };
}