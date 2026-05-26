import { ChevronDown, ChevronRight, FolderOpen, Globe, Copy, MoreVertical, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Settings, Website } from '@/shared/types';
import { formatUrl } from '@/shared/utils/helpers';
import type { TreeItem } from '../treeData';

interface TreeListProps {
  data: TreeItem[];
  loading: boolean;
  onDelete?: (id: string) => void;
  settings: Settings;
}

export function TreeList({ data, loading, onDelete, settings }: TreeListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center text-muted-foreground">
          <p>暂无网站</p>
          <p className="text-sm mt-1">点击右上角添加按钮开始</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 space-y-1">
      {data.map((item) => (
        <TreeGroup
          key={item.group.id}
          item={item}
          onDelete={onDelete}
          settings={settings}
        />
      ))}
    </div>
  );
}

interface TreeGroupProps {
  item: TreeItem;
  level?: number;
  onDelete?: (id: string) => void;
  settings: Settings;
}

function getWebsiteCount(item: TreeItem): number {
  return item.websites.length + item.children.reduce((sum, child) => sum + getWebsiteCount(child), 0);
}

function TreeGroup({ item, level = 0, onDelete, settings }: TreeGroupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const websiteCount = getWebsiteCount(item);
  const hasContent = item.websites.length > 0 || item.children.length > 0;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 h-9 hover:bg-accent"
          style={{ paddingLeft: `${level * 12 + 8}px` }}
        >
          {isOpen ? (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          )}
          <FolderOpen className="w-4 h-4 text-primary" />
          <span className="font-medium truncate">{item.group.name}</span>
          <span className="text-xs text-muted-foreground ml-auto shrink-0">
            {websiteCount} 个网站
          </span>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-1">
        {item.entries.map((entry) => (
          entry.type === 'group' ? (
            <TreeGroup
              key={entry.item.group.id}
              item={entry.item}
              level={level + 1}
              onDelete={onDelete}
              settings={settings}
            />
          ) : (
            <WebsiteItem
              key={entry.item.id}
              website={entry.item}
              level={level + 1}
              onDelete={onDelete}
              settings={settings}
            />
          )
        ))}
        {!hasContent && (
          <p className="text-sm text-muted-foreground py-2" style={{ paddingLeft: `${(level + 1) * 12 + 8}px` }}>
            该分组暂无网站
          </p>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}

interface WebsiteItemProps {
  website: Website;
  level: number;
  onDelete?: (id: string) => void;
  settings: Settings;
}

function WebsiteItem({ website, level, onDelete, settings }: WebsiteItemProps) {
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleOpen = () => {
    chrome.tabs.create({ url: website.url });
  };

  const handleDelete = () => {
    if (settings.confirmBeforeDelete) {
      if (confirm(`确定删除 "${website.name}" 吗？`)) {
        onDelete?.(website.id);
      }
    } else {
      onDelete?.(website.id);
    }
  };

  return (
    <div
      className="group flex items-center gap-2 py-1.5 pr-2 rounded-md hover:bg-accent/50 transition-colors relative"
      style={{ paddingLeft: `${level * 12 + 8}px` }}
    >
      <div className="w-6 h-6 rounded bg-muted flex items-center justify-center overflow-hidden">
        {website.favicon ? (
          <img
            src={website.favicon}
            alt=""
            className="w-4 h-4"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <Globe className="w-3.5 h-3.5 text-muted-foreground" />
        )}
      </div>

      <div className="flex-1 min-w-0 cursor-pointer" onClick={handleOpen}>
        <p className="text-sm font-medium truncate hover:text-primary">{website.name}</p>
        <p className="text-xs text-muted-foreground truncate">{formatUrl(website.url)}</p>
      </div>

      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {website.username && (
          <Tooltip>
            <TooltipTrigger>
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleCopy(website.username!)}>
                <Copy className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>复制账号</TooltipContent>
          </Tooltip>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button size="icon" variant="ghost" className="h-7 w-7">
              <MoreVertical className="w-3.5 h-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32">
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={handleDelete}
            >
              <Trash2 className="w-3.5 h-3.5 mr-2" />
              删除
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {website.username && (
        <div className="absolute right-8 top-full mt-1 hidden group-hover:block bg-popover border rounded-md p-2 shadow-md z-10 text-xs">
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground">账号:</span>
            <span>{website.username}</span>
          </div>
        </div>
      )}
    </div>
  );
}
