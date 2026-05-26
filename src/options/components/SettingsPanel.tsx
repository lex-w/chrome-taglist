import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { APP_STYLES } from '@/shared/styles/appStyle';
import type { Settings } from '@/shared/types';

interface SettingsPanelProps {
  settings: Settings;
  onUpdateSettings: (input: Partial<Settings>) => Promise<Settings>;
}

export function SettingsPanel({ settings, onUpdateSettings }: SettingsPanelProps) {
  const handleChange = async (key: keyof Settings, value: string | boolean | null) => {
    if (value !== null) {
      await onUpdateSettings({ [key]: value as string | boolean });
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">界面风格</CardTitle>
          <CardDescription>选择插件的整体配色和视觉质感</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={settings.appStyle}
            onValueChange={(val) => handleChange('appStyle', val)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {APP_STYLES.map(style => (
                <SelectItem key={style.value} value={style.value}>
                  {style.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="mt-2 text-sm text-muted-foreground">
            {APP_STYLES.find(style => style.value === settings.appStyle)?.description}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">主题模式</CardTitle>
          <CardDescription>控制浅色、深色或跟随系统显示</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={settings.theme}
            onValueChange={(val) => handleChange('theme', val)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">浅色</SelectItem>
              <SelectItem value="dark">深色</SelectItem>
              <SelectItem value="system">跟随系统</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">排序方式</CardTitle>
          <CardDescription>网站列表默认排序字段</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={settings.sortBy}
            onValueChange={(val) => handleChange('sortBy', val)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="browser">浏览器书签顺序</SelectItem>
              <SelectItem value="name">名称</SelectItem>
              <SelectItem value="createdAt">创建时间</SelectItem>
              <SelectItem value="updatedAt">更新时间</SelectItem>
              <SelectItem value="visitCount">访问次数</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">排序顺序</CardTitle>
          <CardDescription>网站列表按升序或降序排列</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={settings.sortOrder}
            onValueChange={(val) => handleChange('sortOrder', val)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">升序</SelectItem>
              <SelectItem value="desc">降序</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center justify-between p-4">
          <div className="space-y-0.5">
            <Label className="text-base">删除前确认</Label>
            <p className="text-sm text-muted-foreground">删除网站前显示确认对话框</p>
          </div>
          <Switch
            checked={settings.confirmBeforeDelete}
            onCheckedChange={(checked) => handleChange('confirmBeforeDelete', checked)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
