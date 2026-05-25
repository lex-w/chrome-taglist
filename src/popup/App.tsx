import { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { TreeList } from './components/TreeList';
import { useStorage } from '@/shared/hooks/useStorage';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';
import { applyAppearance } from '@/shared/styles/appStyle';
import type { Website, Settings } from '@/shared/types';

export default function App() {
  const { websites, groups, settings, loading, deleteWebsite } = useStorage();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    applyAppearance(settings.theme, settings.appStyle);
  }, [settings.theme, settings.appStyle]);

  const sortWebsites = (list: Website[], sortBy: Settings['sortBy'], sortOrder: Settings['sortOrder']) => {
    return [...list].sort((a, b) => {
      let compare = 0;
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
      return sortOrder === 'desc' ? -compare : compare;
    });
  };

  const treeData = useMemo(() => {
    let filteredWebsites = sortWebsites(websites, settings.sortBy, settings.sortOrder);

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filteredWebsites = filteredWebsites.filter(w =>
        w.name.toLowerCase().includes(query) ||
        w.url.toLowerCase().includes(query) ||
        w.username?.toLowerCase().includes(query)
      );
    }

    const filteredGroups = groups.filter(g => g.parentId !== '0' && g.id !== '1');

    return filteredGroups.map(group => ({
      group,
      websites: filteredWebsites.filter(w => w.groupId === group.id)
    })).filter(item => item.websites.length > 0 || !searchQuery);
  }, [websites, groups, searchQuery, settings.sortBy, settings.sortOrder]);

  if (loading) {
    return (
      <div className="w-[375px] h-[500px] bg-background flex items-center justify-center">
        <div className="text-muted-foreground">加载中...</div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="w-[375px] h-[500px] bg-background flex flex-col overflow-hidden rounded-xl">
        <div className="flex-shrink-0">
          <Header
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </div>

        <ScrollArea className="flex-1 min-h-0">
          <TreeList
            data={treeData}
            loading={loading}
            onDelete={deleteWebsite}
            settings={settings}
          />
        </ScrollArea>
      </div>
    </TooltipProvider>
  );
}
