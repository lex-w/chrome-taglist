import { useMemo, useState } from 'react';
import { Eraser, FileCode2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const SAMPLE_HTML = `<section style="font-family: system-ui; padding: 32px; line-height: 1.6;">
  <h1 style="margin: 0 0 12px; color: #2563eb;">HTML 预览示例</h1>
  <p>在左侧粘贴 HTML，即可在右侧查看渲染效果。</p>
  <button style="padding: 8px 12px; border: 0; border-radius: 6px; background: #111827; color: white;">
    示例按钮
  </button>
</section>`;

function buildPreviewDocument(html: string) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    html, body {
      min-height: 100%;
      margin: 0;
      background: #ffffff;
      color: #111827;
    }
  </style>
</head>
<body>
${html}
</body>
</html>`;
}

export default function App() {
  const [html, setHtml] = useState(SAMPLE_HTML);
  const previewDocument = useMemo(() => buildPreviewDocument(html), [html]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <h1 className="text-xl font-semibold">HTML 预览</h1>
            <p className="text-sm text-muted-foreground">输入 HTML 后实时查看渲染内容</p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={() => setHtml(SAMPLE_HTML)}>
              <FileCode2 className="w-4 h-4 mr-2" />
              示例
            </Button>
            <Button type="button" variant="outline" onClick={() => setHtml('')}>
              <Eraser className="w-4 h-4 mr-2" />
              清空
            </Button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-4 p-6 lg:grid-cols-2">
        <div className="min-h-[calc(100vh-132px)] rounded-md border bg-card">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-medium">HTML 输入</h2>
          </div>
          <textarea
            value={html}
            onChange={(event) => setHtml(event.target.value)}
            spellCheck={false}
            className="h-[calc(100vh-180px)] min-h-[420px] w-full resize-none bg-background p-4 font-mono text-sm outline-none"
            placeholder="在这里粘贴 HTML..."
          />
        </div>

        <div className="min-h-[calc(100vh-132px)] overflow-hidden rounded-md border bg-white">
          <div className="border-b bg-card px-4 py-3">
            <h2 className="text-sm font-medium text-card-foreground">渲染预览</h2>
          </div>
          <iframe
            title="HTML 渲染预览"
            sandbox=""
            srcDoc={previewDocument}
            className="h-[calc(100vh-180px)] min-h-[420px] w-full bg-white"
          />
        </div>
      </section>
    </main>
  );
}
