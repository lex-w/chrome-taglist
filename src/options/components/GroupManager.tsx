import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import type { Group, CreateGroupInput } from '@/shared/types';

interface GroupManagerProps {
  groups: Group[];
  onCreateGroup: (input: CreateGroupInput) => Promise<Group>;
  onUpdateGroup: (id: string, input: Partial<Group>) => Promise<Group | null>;
  onDeleteGroup: (id: string) => Promise<boolean>;
}

export function GroupManager({ groups, onCreateGroup, onUpdateGroup, onDeleteGroup }: GroupManagerProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📁');
  const [color, setColor] = useState('#3b82f6');
  const [loading, setLoading] = useState(false);

  const icons = ['📁', '🏠', '💼', '🎮', '📚', '🛒', '🌐', '📱', '💰', '🔒', '📧', '🎬'];
  const colors = [
    { value: '#3b82f6', name: '蓝色' },
    { value: '#10b981', name: '绿色' },
    { value: '#f59e0b', name: '橙色' },
    { value: '#ef4444', name: '红色' },
    { value: '#8b5cf6', name: '紫色' },
    { value: '#ec4899', name: '粉色' },
    { value: '#06b6d4', name: '青色' },
    { value: '#84cc16', name: '黄绿' },
  ];

  const handleAdd = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      await onCreateGroup({ name, icon, color, order: groups.length });
      resetForm();
      setShowAddDialog(false);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingId || !name.trim()) return;
    setLoading(true);
    try {
      await onUpdateGroup(editingId, { name, icon, color });
      resetForm();
      setEditingId(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除此分组？')) return;
    await onDeleteGroup(id);
  };

  const startEdit = (group: Group) => {
    setEditingId(group.id);
    setName(group.name);
    setIcon(group.icon || '📁');
    setColor(group.color || '#3b82f6');
  };

  const resetForm = () => {
    setName('');
    setIcon('📁');
    setColor('#3b82f6');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">分组列表</h2>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          新建分组
        </Button>
      </div>

      <ScrollArea className="h-[400px]">
        <div className="space-y-2 pr-4">
          {groups.map((group) => (
            <Card key={group.id} className="hover:bg-accent/50 transition-colors">
              <CardContent className="p-4 flex items-center gap-3">
                <span className="text-2xl">{group.icon || '📁'}</span>
                <div className="flex-1">
                  <span className="font-medium">{group.name}</span>
                </div>
                <span
                  className="w-5 h-5 rounded-full border-2 border-white shadow"
                  style={{ backgroundColor: group.color || '#3b82f6' }}
                />
                {group.parentId !== '0' && group.id !== '1' && (
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" onClick={() => startEdit(group)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(group.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {/* 新建分组弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={(open) => {
        setShowAddDialog(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="sm:max-w-[350px]">
          <DialogHeader>
            <DialogTitle>新建分组</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>名称</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="分组名称"
              />
            </div>
            <div className="space-y-2">
              <Label>图标</Label>
              <div className="grid grid-cols-6 gap-2">
                {icons.map((i) => (
                  <Button
                    key={i}
                    size="sm"
                    variant={icon === i ? 'default' : 'outline'}
                    onClick={() => setIcon(i)}
                    className="text-lg h-10 w-10 p-0"
                  >
                    {i}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>颜色</Label>
              <div className="grid grid-cols-4 gap-2">
                {colors.map((c) => (
                  <Button
                    key={c.value}
                    size="sm"
                    variant={color === c.value ? 'default' : 'outline'}
                    onClick={() => setColor(c.value)}
                    className="h-10 gap-1"
                  >
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: c.value }}
                    />
                    {c.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              取消
            </Button>
            <Button onClick={handleAdd} disabled={loading || !name}>
              {loading ? '创建中...' : '创建'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑分组弹窗 */}
      <Dialog open={!!editingId} onOpenChange={(open) => {
        if (!open) {
          setEditingId(null);
          resetForm();
        }
      }}>
        <DialogContent className="sm:max-w-[350px]">
          <DialogHeader>
            <DialogTitle>编辑分组</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>名称</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="分组名称"
              />
            </div>
            <div className="space-y-2">
              <Label>图标</Label>
              <div className="grid grid-cols-6 gap-2">
                {icons.map((i) => (
                  <Button
                    key={i}
                    size="sm"
                    variant={icon === i ? 'default' : 'outline'}
                    onClick={() => setIcon(i)}
                    className="text-lg h-10 w-10 p-0"
                  >
                    {i}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>颜色</Label>
              <div className="grid grid-cols-4 gap-2">
                {colors.map((c) => (
                  <Button
                    key={c.value}
                    size="sm"
                    variant={color === c.value ? 'default' : 'outline'}
                    onClick={() => setColor(c.value)}
                    className="h-10 gap-1"
                  >
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: c.value }}
                    />
                    {c.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingId(null)}>
              取消
            </Button>
            <Button onClick={handleUpdate} disabled={loading || !name}>
              {loading ? '保存中...' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}