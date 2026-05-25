import { Code2, Search, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function Header({ searchQuery, onSearchChange }: HeaderProps) {
  const openHtmlPreview = () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('src/html-preview/index.html') });
  };

  return (
    <div className="p-3 border-b">
      <div className="flex items-center gap-2 mb-3">
        <h1 className="text-lg font-semibold">网站管理器</h1>
        <div className="flex-1" />
        <Tooltip>
          <TooltipTrigger>
            <Button size="sm" variant="outline" onClick={openHtmlPreview}>
              <Code2 className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>HTML 预览</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger>
            <Button size="sm" variant="outline" onClick={() => chrome.runtime.openOptionsPage()}>
              <Settings className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>设置</TooltipContent>
        </Tooltip>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="搜索网站..."
          className="pl-9"
        />
      </div>
    </div>
  );
}
