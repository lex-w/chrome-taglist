# Website Manager Chrome Extension

一个基于 Chrome 书签能力的网站管理扩展。扩展提供弹出式首页、分组管理、导入导出、界面风格配置，以及独立的 HTML 实时预览工具。

## 功能特性

- 网站管理：读取并管理浏览器书签中的网站数据。
- 分组管理：基于 Chrome 书签文件夹创建、编辑、删除分组。
- 网站添加：从当前页面快速添加网站，可保存网站名称、URL、账号和备注。
- 搜索与排序：在 popup 首页按名称、URL、账号搜索，并支持按名称、创建时间、更新时间、访问次数排序。
- 快捷打开：在 popup 中打开网站、无痕打开或相邻标签页打开。
- 导入导出：在设置页导入或导出网站、分组和设置数据。
- 界面风格：设置页支持 4 套内置风格。
  - 清爽办公
  - 夜间高对比
  - 森林柔和
  - 石墨极简
- HTML 预览：popup 首页提供按钮，可打开独立页面输入 HTML 并实时查看渲染内容。

## 技术栈

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Base UI / shadcn 风格组件
- lucide-react 图标
- Chrome Extension Manifest V3

## 项目结构

```text
src/
  background/
    service-worker.ts        # 扩展后台脚本，处理右键菜单和当前标签页查询
  html-preview/
    App.tsx                  # 独立 HTML 实时预览页面
    index.html
    main.tsx
  options/
    App.tsx                  # 扩展设置页
    components/
      GroupManager.tsx       # 分组管理
      ImportExport.tsx       # 导入导出
      SettingsPanel.tsx      # 设置和界面风格配置
  popup/
    App.tsx                  # 扩展 popup 首页
    components/
      AddWebsiteModal.tsx    # 添加网站弹窗
      Header.tsx             # 首页头部、设置和 HTML 预览入口
      TreeList.tsx           # 分组树形网站列表
      WebsiteCard.tsx
      WebsiteList.tsx
  shared/
    hooks/useStorage.ts      # 统一数据 Hook
    storage/storage.ts       # Chrome bookmarks/storage 数据访问层
    styles/appStyle.ts       # 主题和 4 套界面风格配置
    types/index.ts           # 共享类型
    utils/helpers.ts
  styles/
    globals.css              # 全局样式和主题变量
public/
  manifest.json              # Chrome 扩展清单
  icons/                     # 扩展图标
vite.config.ts               # 多页面扩展构建配置
```

## 安装依赖

```bash
npm install
```

## 开发

```bash
npm run dev
```

开发模式主要用于调试 React 页面。Chrome 扩展实际加载建议使用构建后的 `dist` 目录。

## 构建

```bash
npm run build
```

构建完成后会生成：

```text
dist/
  manifest.json
  background.js
  src/popup/index.html
  src/options/index.html
  src/html-preview/index.html
  assets/
  icons/
```

## 在 Chrome 中加载扩展

1. 打开 Chrome。
2. 进入 `chrome://extensions/`。
3. 打开右上角“开发者模式”。
4. 点击“加载已解压的扩展程序”。
5. 选择项目下的 `dist` 目录。

修改代码后需要重新执行：

```bash
npm run build
```

然后在 `chrome://extensions/` 中点击扩展的“重新加载”。

## 使用说明

### Popup 首页

点击浏览器工具栏中的扩展图标，会打开网站管理首页。

首页支持：

- 搜索网站。
- 按分组查看网站。
- 打开网站。
- 复制账号。
- 删除网站。
- 打开设置页。
- 打开 HTML 预览页。

### 添加网站

通过 popup 中的添加入口，可以保存：

- 网站名称
- URL
- 分组
- 账号
- 备注

当前版本不包含密码保存、密码解锁或网页密码自动侦测功能。

### 设置页

设置页包含：

- 分组管理
- 导入导出
- 界面风格配置
- 主题模式配置
- 排序方式和排序顺序配置
- 删除前确认配置

### HTML 预览

在 popup 首页点击 `HTML 预览` 按钮，会打开独立页面：

- 左侧输入 HTML。
- 右侧实时渲染预览。
- 支持加载示例和清空内容。
- 预览使用 `iframe sandbox` 隔离渲染，不开放脚本执行权限。

## 权限说明

`public/manifest.json` 中使用的权限：

- `storage`：保存扩展设置、网站额外信息和分组额外信息。
- `activeTab`：读取当前活动标签页信息，用于快速添加网站。
- `tabs`：打开网站、打开 HTML 预览页、查询当前标签页。
- `contextMenus`：创建右键菜单入口。
- `bookmarks`：读取和管理 Chrome 书签及书签文件夹。
- `host_permissions: <all_urls>`：支持对任意 URL 进行站点匹配和书签管理。

## 常用命令

```bash
npm install
npm run dev
npm run build
```

`package.json` 中也定义了 `npm run lint`，但当前项目未显式配置 ESLint 依赖和配置文件，使用前需要补齐 lint 配置。

## 注意事项

- 扩展数据主要来自 Chrome 书签。删除分组或网站会影响浏览器书签。
- 导入数据会创建新的书签文件夹和书签。
- HTML 预览输入内容不会持久化保存。
- 当前版本不提供密码管理功能。
