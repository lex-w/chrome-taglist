import { useState } from 'react';
import { Eraser } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function App() {
  const [html, setHtml] = useState('');

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <h1 className="text-xl font-semibold">HTML 预览</h1>
            <p className="text-sm text-muted-foreground">输入 HTML 后实时查看渲染内容</p>
          </div>
          <div className="flex items-center gap-2">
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
          <div
            className="h-[calc(100vh-180px)] min-h-[420px] w-full overflow-auto bg-white"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </section>
    </main>
  );
}
