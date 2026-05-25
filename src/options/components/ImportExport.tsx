import { Download, Upload, CheckCircle, Info } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import * as storage from '@/shared/storage/storage';

export function ImportExport() {
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await storage.exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `website-manager-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage({ type: 'success', text: '导出成功！' });
    } catch (err) {
      setMessage({ type: 'error', text: '导出失败: ' + (err as Error).message });
    } finally {
      setExporting(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      await storage.importData(text);
      setMessage({ type: 'success', text: '导入成功！' });
    } catch (err) {
      setMessage({ type: 'error', text: '导入失败: ' + (err as Error).message });
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Download className="w-4 h-4" />
              导出数据
            </CardTitle>
            <CardDescription>
              将所有数据导出为JSON文件
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleExport}
              disabled={exporting}
              className="w-full"
            >
              {exporting ? '导出中...' : '导出'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Upload className="w-4 h-4" />
              导入数据
            </CardTitle>
            <CardDescription>
              从JSON文件导入数据
            </CardDescription>
          </CardHeader>
          <CardContent>
            <label className="block w-full cursor-pointer">
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                disabled={importing}
                className="hidden"
                id="import-file"
              />
              <Button
                variant="outline"
                className="w-full"
                disabled={importing}
              >
                {importing ? '导入中...' : '选择文件'}
              </Button>
            </label>
          </CardContent>
        </Card>
      </div>

      {message && (
        <Card className={message.type === 'success' ? 'border-green-500' : 'border-destructive'}>
          <CardContent className="p-3 flex items-center gap-2">
            <CheckCircle className={`w-4 h-4 ${message.type === 'success' ? 'text-green-500' : 'text-destructive'}`} />
            <span className={message.type === 'success' ? 'text-green-600' : 'text-destructive'}>
              {message.text}
            </span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setMessage(null)}
              className="ml-auto"
            >
              关闭
            </Button>
          </CardContent>
        </Card>
      )}

      <Card className="bg-muted/50">
        <CardContent className="p-4 flex gap-3">
          <Info className="w-5 h-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            数据直接存储在浏览器书签中，账号密码等敏感信息单独存储。
            导入数据会在书签栏创建新的文件夹和书签。
          </p>
        </CardContent>
      </Card>
    </div>
  );
}