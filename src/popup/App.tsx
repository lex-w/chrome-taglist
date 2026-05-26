import { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { TreeList } from './components/TreeList';
import { useStorage } from '@/shared/hooks/useStorage';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';
import { applyAppearance } from '@/shared/styles/appStyle';
import { buildTreeData } from './treeData';

export default function App() {
  const { websites, groups, settings, loading, deleteWebsite } = useStorage();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    applyAppearance(settings.theme, settings.appStyle);
  }, [settings.theme, settings.appStyle]);

  const treeData = useMemo(() => {
    return buildTreeData({
      groups,
      websites,
      searchQuery,
      sortBy: settings.sortBy,
      sortOrder: settings.sortOrder
    });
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
      <div className="flex h-[500px] w-[375px] flex-col overflow-hidden rounded-xl border border-border/80 bg-background/95 shadow-2xl shadow-primary/10">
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
