import { WebsiteCard } from './WebsiteCard';
import type { Website, Group } from '@/shared/types';

interface WebsiteListProps {
  websites: Website[];
  groups: Group[];
  loading: boolean;
  onDelete?: (id: string) => void;
}

export function WebsiteList({ websites, groups, loading, onDelete }: WebsiteListProps) {
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  if (websites.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center text-muted-foreground">
          <p>暂无网站</p>
          <p className="text-sm mt-1">点击右上角添加按钮开始</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 space-y-2">
      {websites.map((website) => (
        <WebsiteCard
          key={website.id}
          website={website}
          group={groups.find(g => g.id === website.groupId)}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}