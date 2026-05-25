import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Group, CreateWebsiteInput } from '@/shared/types';
import { getFaviconUrl } from '@/shared/utils/helpers';

interface AddWebsiteModalProps {
  groups: Group[];
  currentTab: { url: string; title: string } | null;
  onClose: () => void;
  onSubmit: (data: CreateWebsiteInput) => Promise<void>;
}

export function AddWebsiteModal({ groups, currentTab, onClose, onSubmit }: AddWebsiteModalProps) {
  const [name, setName] = useState(currentTab?.title || '');
  const [url, setUrl] = useState(currentTab?.url || '');
  const [username, setUsername] = useState('');
  const [notes, setNotes] = useState('');
  const [groupId, setGroupId] = useState(groups[0]?.id || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentTab?.title) setName(currentTab.title);
    if (currentTab?.url) setUrl(currentTab.url);
  }, [currentTab]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !url) return;

    setLoading(true);
    try {
      await onSubmit({
        name,
        url,
        favicon: getFaviconUrl(url),
        groupId,
        username: username || undefined,
        notes: notes || undefined
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>添加网站</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">名称 *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="网站名称"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">网址 *</label>
            <Input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">分组</label>
            <Select value={groupId} onValueChange={(val) => setGroupId(val ?? '')}>
              <SelectTrigger>
                <SelectValue placeholder="选择分组" />
              </SelectTrigger>
              <SelectContent>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id}>
                    {group.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">账号</label>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="账号（可选）"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">备注</label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="备注（可选）"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              取消
            </Button>
            <Button type="submit" disabled={loading || !name || !url}>
              {loading ? '添加中...' : '添加'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
