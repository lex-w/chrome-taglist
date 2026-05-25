import{d as l,G as a,A as e,B as n,c as o,R as i}from"./globals-DJ5llTxn.js";/**
 * @license lucide-react v0.294.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=l("Eraser",[["path",{d:"m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21",key:"182aya"}],["path",{d:"M22 21H7",key:"t4ddhn"}],["path",{d:"m5 11 9 9",key:"1mo9qw"}]]);/**
 * @license lucide-react v0.294.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=l("FileCode2",[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4",key:"702lig"}],["polyline",{points:"14 2 14 8 20 8",key:"1ew0cm"}],["path",{d:"m9 18 3-3-3-3",key:"112psh"}],["path",{d:"m5 12-3 3 3 3",key:"oke12k"}]]),c=`<section style="font-family: system-ui; padding: 32px; line-height: 1.6;">
  <h1 style="margin: 0 0 12px; color: #2563eb;">HTML 预览示例</h1>
  <p>在左侧粘贴 HTML，即可在右侧查看渲染效果。</p>
  <button style="padding: 8px 12px; border: 0; border-radius: 6px; background: #111827; color: white;">
    示例按钮
  </button>
</section>`;function x(t){return`<!doctype html>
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
${t}
</body>
</html>`}function p(){const[t,s]=a.useState(c),r=a.useMemo(()=>x(t),[t]);return e.jsxs("main",{className:"min-h-screen bg-background text-foreground",children:[e.jsx("header",{className:"border-b bg-card",children:e.jsxs("div",{className:"mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4",children:[e.jsxs("div",{children:[e.jsx("h1",{className:"text-xl font-semibold",children:"HTML 预览"}),e.jsx("p",{className:"text-sm text-muted-foreground",children:"输入 HTML 后实时查看渲染内容"})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs(n,{type:"button",variant:"outline",onClick:()=>s(c),children:[e.jsx(h,{className:"w-4 h-4 mr-2"}),"示例"]}),e.jsxs(n,{type:"button",variant:"outline",onClick:()=>s(""),children:[e.jsx(m,{className:"w-4 h-4 mr-2"}),"清空"]})]})]})}),e.jsxs("section",{className:"mx-auto grid max-w-7xl grid-cols-1 gap-4 p-6 lg:grid-cols-2",children:[e.jsxs("div",{className:"min-h-[calc(100vh-132px)] rounded-md border bg-card",children:[e.jsx("div",{className:"border-b px-4 py-3",children:e.jsx("h2",{className:"text-sm font-medium",children:"HTML 输入"})}),e.jsx("textarea",{value:t,onChange:d=>s(d.target.value),spellCheck:!1,className:"h-[calc(100vh-180px)] min-h-[420px] w-full resize-none bg-background p-4 font-mono text-sm outline-none",placeholder:"在这里粘贴 HTML..."})]}),e.jsxs("div",{className:"min-h-[calc(100vh-132px)] overflow-hidden rounded-md border bg-white",children:[e.jsx("div",{className:"border-b bg-card px-4 py-3",children:e.jsx("h2",{className:"text-sm font-medium text-card-foreground",children:"渲染预览"})}),e.jsx("iframe",{title:"HTML 渲染预览",sandbox:"",srcDoc:r,className:"h-[calc(100vh-180px)] min-h-[420px] w-full bg-white"})]})]})]})}o.createRoot(document.getElementById("root")).render(e.jsx(i.StrictMode,{children:e.jsx(p,{})}));
