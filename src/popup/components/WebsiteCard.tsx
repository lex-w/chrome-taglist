import { Globe, Copy, ExternalLink, MoreVertical, Trash2, Ghost, Columns } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Website, Group } from '@/shared/types';
import { formatUrl } from '@/shared/utils/helpers';

interface WebsiteCardProps {
  website: Website;
  group?: Group;
  onDelete?: (id: string) => void;
}

export function WebsiteCard({ website, group, onDelete }: WebsiteCardProps) {
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleOpen = () => {
    chrome.tabs.create({ url: website.url });
  };

  const handleOpenIncognito = () => {
    chrome.windows.create({ url: website.url, incognito: true });
  };

  const handleOpenSplitView = async () => {
    const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentIndex = currentTab?.index ?? 0;
    chrome.tabs.create({ url: website.url, index: currentIndex + 1 });
  };

  return (
    <Card className="group hover:bg-accent/50 transition-colors">
      <CardContent className="p-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
            {website.favicon ? (
              <img
                src={website.favicon}
                alt=""
                className="w-6 h-6"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <Globe className="w-5 h-5 text-muted-foreground" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-sm truncate">{website.name}</h3>
            <p className="text-xs text-muted-foreground truncate">{formatUrl(website.url)}</p>
            {group && (
              <p className="text-xs text-muted-foreground">{group.name}</p>
            )}
            {website.username && (
              <p className="text-xs text-muted-foreground truncate">账号: {website.username}</p>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Tooltip>
              <TooltipTrigger>
                <Button size="icon" variant="ghost" onClick={handleOpen}>
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>打开网站</TooltipContent>
            </Tooltip>

            {website.username && (
              <Tooltip>
                <TooltipTrigger>
                  <Button size="icon" variant="ghost" onClick={() => handleCopy(website.username!)}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>复制账号</TooltipContent>
              </Tooltip>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button size="icon" variant="ghost">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleOpenIncognito}>
                  <Ghost className="w-4 h-4 mr-2" />
                  在无痕窗口中打开
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleOpenSplitView}>
                  <Columns className="w-4 h-4 mr-2" />
                  在相邻标签页打开
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => onDelete?.(website.id)}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  删除
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
