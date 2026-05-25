import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Group } from '@/shared/types';

interface GroupTabsProps {
  groups: Group[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function GroupTabs({ groups, selectedId, onSelect }: GroupTabsProps) {
  return (
    <div className="flex gap-1 p-2 overflow-x-auto border-b">
      <Button
        size="sm"
        variant={selectedId === 'all' ? 'default' : 'secondary'}
        onClick={() => onSelect('all')}
        className="whitespace-nowrap"
      >
        全部
      </Button>
      {groups.map((group) => (
        <Badge
          key={group.id}
          variant={selectedId === group.id ? 'default' : 'secondary'}
          className="cursor-pointer whitespace-nowrap px-3 py-1.5 hover:bg-primary/80"
          onClick={() => onSelect(group.id)}
        >
          {group.name}
        </Badge>
      ))}
    </div>
  );
}