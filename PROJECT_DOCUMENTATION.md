# Website Manager - Chrome 扩展项目文档报告

## 1. 项目概述

**项目名称**: Website Manager (chrome-website-manager)
**版本**: 1.0.0
**描述**: 网站收藏与账号密码管理 Chrome 扩展

### 1.1 项目定位

Website Manager 是一个基于 Chrome 浏览器的网站收藏与密码管理工具。它将网站数据存储在浏览器原生书签系统中，账号密码等敏感信息则单独加密存储在 Chrome Storage 中。这种设计既保证了数据的安全隔离，又能与浏览器原生功能无缝集成。

### 1.2 技术栈

| 技术 | 用途 |
|------|------|
| React 18 | 前端框架 |
| TypeScript 5.3 | 类型安全的开发语言 |
| Vite 5 | 构建工具 |
| Tailwind CSS 3.3 | 样式框架 |
| shadcn/ui | UI 组件库 |
| Chrome Extension Manifest V3 | 扩展架构 |

---

## 2. 系统架构

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                    Chrome Extension Architecture                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────────┐    ┌───────────────┐    ┌───────────────┐    │
│  │    Popup      │    │   Options     │    │   Content     │    │
│  │   (弹出窗口)   │    │   (设置页)    │    │   (内容脚本)  │    │
│  │               │    │               │    │               │    │
│  │ - WebsiteList │    │ - GroupManager│    │ - Password    │    │
│  │ - Header      │    │ - ImportExport│    │   Detector    │    │
│  │ - TreeList    │    │ - Settings    │    │ - Password    │    │
│  │ - AddModal    │    │   Panel       │    │   PromptUI    │    │
│  └───────┬───────┘    └───────┬───────┘    └───────┬───────┘    │
│          │                    │                    │             │
│          └────────────────────┼────────────────────┘             │
│                               │                                  │
│                    ┌──────────▼──────────┐                       │
│                    │   Service Worker    │                       │
│                    │   (Background)      │                       │
│                    │                     │                       │
│                    │ - Message Handler   │                       │
│                    │ - Context Menu      │                       │
│                    │ - URL Matching      │                       │
│                    └──────────┬──────────┘                       │
│                               │                                  │
│          ┌────────────────────┼────────────────────┐             │
│          │                    │                    │             │
│  ┌───────▼───────┐    ┌───────▼───────┐    ┌───────▼───────┐    │
│  │  Bookmarks    │    │ Chrome Storage │    │  Never Save   │    │
│  │   API         │    │   (Sync)       │    │     List      │    │
│  │               │    │               │    │               │    │
│  │ - Websites    │    │ - ExtraData   │    │ - Origins     │    │
│  │ - Groups      │    │ - Settings    │    │               │    │
│  │               │    │ - GroupData   │    │               │    │
│  └───────────────┘    └───────────────┘    └───────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 数据流向

```
用户操作 → Popup/Options → Message → Service Worker → Storage API → Chrome书签/Storage
         ↓                                                    ↓
    UI更新 ←─────────────────────────────────────────────────┘
```

---

## 3. 核心功能模块

### 3.1 Popup 弹出窗口

**文件位置**: `src/popup/`

**功能描述**:
Popup 是用户点击扩展图标时显示的主界面，提供网站列表的查看、搜索、操作等功能。

#### 3.1.1 主要组件

| 组件 | 文件 | 功能 |
|------|------|------|
| App | `App.tsx` | 主应用入口，主题管理，数据排序 |
| Header | `Header.tsx` | 搜索栏、添加按钮 |
| TreeList | `TreeList.tsx` | 分组树形展示 |
| WebsiteCard | `WebsiteCard.tsx` | 单个网站卡片展示 |
| WebsiteList | `WebsiteList.tsx` | 网站列表容器 |
| AddWebsiteModal | `AddWebsiteModal.tsx` | 添加网站弹窗 |

#### 3.1.2 WebsiteCard 功能详解

```typescript
// 支持的操作:
- 打开网站 (ExternalLink)
- 复制账号 (Copy username)
- 复制密码 (Copy password)
- 在无痕窗口打开 (Open Incognito)
- 在拆分视图打开 (Split View)
- 删除网站 (Delete)
- 显示/隐藏密码 (Eye/EyeOff toggle)
```

### 3.2 Options 设置页面

**文件位置**: `src/options/`

**功能描述**:
Options 页面提供扩展的完整管理功能，包括分组管理、数据导入导出、设置调整。

#### 3.2.1 主要组件

| 组件 | 文件 | 功能 |
|------|------|------|
| App | `App.tsx` | 设置页主框架，Tab导航 |
| GroupManager | `GroupManager.tsx` | 分组CRUD操作 |
| ImportExport | `ImportExport.tsx` | 数据导入导出 |
| SettingsPanel | `SettingsPanel.tsx` | 主题、排序等设置 |

#### 3.2.2 分组管理功能

- 创建分组：自定义名称、图标(emoji)、颜色
- 编辑分组：修改名称、图标、颜色
- 删除分组：连同其中所有网站书签
- 预设图标：📁 🏠 💼 🎮 📚 🛒 🌐 📱 💰 🔒 📧 🎬
- 预设颜色：蓝、绿、橙、红、紫、粉、青、黄绿

#### 3.2.3 设置项

```typescript
interface Settings {
  theme: 'light' | 'dark' | 'system';      // 主题模式
  defaultGroupId: string;                   // 默认分组ID
  sortBy: 'name' | 'createdAt' | 'updatedAt' | 'visitCount';  // 排序方式
  sortOrder: 'asc' | 'desc';               // 排序顺序
  showPasswordOnHover: boolean;            // 悬停显示密码
  confirmBeforeDelete: boolean;            // 删除前确认
}
```

### 3.3 Content Script 内容脚本

**文件位置**: `src/content/`

**功能描述**:
内容脚本注入到所有网页中，负责检测登录表单提交并提示用户保存密码。

#### 3.3.1 PasswordDetector (密码检测器)

**文件**: `password-detector.ts`

**工作原理**:
1. 扫描页面中的密码输入框 (`input[type="password"]`)
2. 通过 MutationObserver 监听动态添加的表单元素
3. 查找关联的用户名输入框：
   - 表单内类型为 email 的输入框
   - autocomplete 属性为 username/email 的输入框
   - name/id 包含 user/email/login 关键词的输入框
4. 监听以下事件触发检测：
   - 表单提交 (form submit)
   - Enter 键按下
   - 登录按钮点击
5. 防抖处理（500ms）避免重复检测

#### 3.3.2 PasswordPromptUI (密码保存提示)

**文件**: `password-prompt.ts`

**功能**:
- 在页面右上角显示保存密码提示卡片
- 支持深色/浅色模式自适应
- 提供三个操作按钮：保存、暂时不存、永不保存此站点
- 30秒自动消失
- 使用 Shadow DOM 隔离样式

**触发条件**:
| 场景 | 提示内容 |
|------|----------|
| 新网站 | "保存密码？" - 显示保存按钮 |
| 已存在网站 | "更新密码？" - 显示更新按钮 |

### 3.4 Service Worker 后台服务

**文件位置**: `src/background/service-worker.ts`

**功能描述**:
Service Worker 是扩展的核心消息处理中心，协调各模块间的通信。

#### 3.4.1 消息类型处理

| 消息类型 | 功能 | 返回数据 |
|----------|------|----------|
| GET_CURRENT_TAB | 获取当前标签页信息 | tab对象 |
| CHECK_URL_EXISTS | 检查URL是否已存在 | exists, website |
| SAVE_CREDENTIALS | 保存新凭证 | success, website |
| UPDATE_CREDENTIALS | 更新现有凭证 | success, website |
| NEVER_SAVE_FOR_SITE | 添加到永不保存列表 | success |
| IS_NEVER_SAVE_URL | 检查是否在永不保存列表 | isNeverSave |

#### 3.4.2 URL 匹配策略

```typescript
// 优先级：
1. 精确匹配: normalizeUrl(url) === normalizeUrl(target)
   - 去除URL末尾斜杠，比较完整路径

2. Origin匹配: new URL(url).origin === targetOrigin
   - 仅比较域名部分，用于同站点不同页面
```

#### 3.4.3 右键菜单

```typescript
// 创建右键菜单项
chrome.contextMenus.create({
  id: 'add-to-manager',
  title: '添加到网站管理器',
  contexts: ['page']
});
// 点击后打开Popup弹窗
```

---

## 4. 数据存储架构

### 4.1 存储策略设计

本项目采用**混合存储策略**，将不同类型的数据存储在最适合的位置：

| 数据类型 | 存储位置 | 原因 |
|----------|----------|------|
| 网站（书签） | Chrome Bookmarks API | 与浏览器书签系统原生集成 |
| 分组（文件夹） | Chrome Bookmarks API | 与浏览器书签文件夹对应 |
| 账号密码 | Chrome Storage Sync | 安全隔离，跨设备同步 |
| 设置项 | Chrome Storage Sync | 跨设备同步 |
| 永不保存列表 | Chrome Storage Sync | 跨设备同步 |
| 分组图标颜色 | Chrome Storage Sync | 书签文件夹不支持扩展属性 |

### 4.2 存储键定义

```typescript
// 存储键常量
EXTRA_DATA_KEY = 'websiteManagerExtraData'      // 网站额外数据
GROUP_DATA_KEY = 'websiteManagerGroupData'      // 分组额外数据
SETTINGS_KEY = 'websiteManagerSettings'         // 设置项
NEVER_SAVE_KEY = 'websiteManagerNeverSave'      // 永不保存列表
```

### 4.3 数据模型

#### 4.3.1 Website (网站)

```typescript
interface Website {
  id: string;                    // 书签ID
  name: string;                  // 书签标题
  url: string;                   // 书签URL
  favicon?: string;              // 网站图标
  groupId: string;               // 所属分组ID
  username?: string;             // 账号（额外存储）
  password?: string;             // 密码（额外存储）
  notes?: string;                // 备注（额外存储）
  createdAt: number;             // 创建时间
  updatedAt: number;             // 更新时间
  visitCount: number;            // 访问次数
  lastVisitedAt?: number;        // 最后访问时间
}
```

#### 4.3.2 Group (分组)

```typescript
interface Group {
  id: string;                    // 书签文件夹ID
  name: string;                  // 文件夹名称
  icon?: string;                 // 图标emoji
  color?: string;                // 颜色十六进制
  parentId?: string;             // 父文件夹ID
  order: number;                 // 排序索引
  createdAt: number;             // 创建时间
  updatedAt: number;             // 更新时间
}
```

#### 4.3.3 ExtraDataItem (额外数据项)

```typescript
interface ExtraDataItem {
  username?: string;
  password?: string;
  notes?: string;
  favicon?: string;
  visitCount?: number;
  lastVisitedAt?: number;
}
```

---

## 5. 通信机制

### 5.1 消息类型定义

**文件**: `src/shared/types/messages.ts`

```typescript
// Content -> Background 消息
type ContentToBackgroundMessage =
  | { type: 'PASSWORD_DETECTED'; payload: DetectedCredentials }
  | { type: 'CHECK_URL_EXISTS'; payload: { url: string } }
  | { type: 'SAVE_CREDENTIALS'; payload: SaveCredentialsPayload }
  | { type: 'UPDATE_CREDENTIALS'; payload: UpdateCredentialsPayload }
  | { type: 'NEVER_SAVE_FOR_SITE'; payload: { url: string } }
  | { type: 'IS_NEVER_SAVE_URL'; payload: { url: string } };

// Background -> Content 响应
type BackgroundToContentMessage =
  | { type: 'URL_CHECK_RESULT'; payload: { exists: boolean; website?: Website } }
  | { type: 'SAVE_SUCCESS'; payload: { website: Website } }
  | { type: 'SAVE_ERROR'; payload: { error: string } }
  | { type: 'NEVER_SAVE_RESULT'; payload: { isNeverSave: boolean } };
```

### 5.2 通信流程

```
┌─────────────┐                    ┌─────────────┐
│ Content     │                    │ Background  │
│ Script      │                    │ Service     │
│             │                    │ Worker      │
└──────┬──────┘                    └──────┬──────┘
       │                                  │
       │  chrome.runtime.sendMessage      │
       │─────────────────────────────────▶│
       │                                  │
       │                                  │ 处理消息
       │                                  │ 调用 Storage API
       │                                  │
       │           sendResponse           │
       │◀─────────────────────────────────│
       │                                  │
```

---

## 6. 权限配置

### 6.1 Manifest V3 配置

**文件**: `public/manifest.json`

```json
{
  "manifest_version": 3,
  "permissions": [
    "storage",       // 存储API
    "activeTab",     // 当前标签页访问
    "tabs",          // 标签页操作
    "contextMenus",  // 右键菜单
    "bookmarks"      // 书签API
  ],
  "host_permissions": [
    "<all_urls>"     // 所有URL访问
  ]
}
```

### 6.2 Content Scripts 配置

```json
{
  "content_scripts": [{
    "matches": ["<all_urls>"],
    "js": ["content.js"],
    "run_at": "document_idle",
    "all_frames": false
  }]
}
```

---

## 7. 构建与开发

### 7.1 项目结构

```
chrome-website/
├── public/
│   ├── manifest.json          # 扩展配置文件
│   └── icons/                 # 扩展图标
├── src/
│   ├── background/
│   │   └── service-worker.ts  # 后台服务
│   ├── content/
│   │   ├── index.ts           # 内容脚本入口
│   │   ├── password-detector.ts  # 密码检测
│   │   └── password-prompt.ts    # 保存提示UI
│   ├── popup/
│   │   ├── App.tsx            # Popup主应用
│   │   ├── main.tsx           # Popup入口
│   │   ├── index.html         # Popup HTML
│   │   └── components/        # Popup组件
│   ├── options/
│   │   ├── App.tsx            # Options主应用
│   │   ├── main.tsx           # Options入口
│   │   ├── index.html         # Options HTML
│   │   └── components/        # Options组件
│   ├── components/
│   │   └ ui/                  # shadcn/ui组件
│   ├── shared/
│   │   ├── types/             # 类型定义
│   │   ├── storage/           # 存储操作
│   │   ├── hooks/             # React Hooks
│   │   └ utils/               # 工具函数
│   └── styles/
│       └ globals.css          # 全局样式
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

### 7.2 开发命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview

# 代码检查
npm run lint
```

### 7.3 依赖清单

**生产依赖**:
- `react` / `react-dom`: 前端框架
- `@base-ui/react`: Base UI组件
- `lucide-react`: 图标库
- `shadcn`: UI组件库
- `tailwind-merge` / `clsx`: 样式工具
- `class-variance-authority`: 样式变体管理

**开发依赖**:
- `typescript`: 类型系统
- `vite` / `@vitejs/plugin-react`: 构建工具
- `tailwindcss` / `postcss` / `autoprefixer`: CSS处理
- `@types/chrome` / `@types/react`: 类型定义

---

## 8. 安全考量

### 8.1 数据安全

1. **密码隔离存储**: 账号密码不存储在书签中，而是存储在 Chrome Storage Sync
2. **Shadow DOM隔离**: PasswordPromptUI 使用 Shadow DOM 防止样式污染
3. **永不保存列表**: 提供用户可控的隐私选项

### 8.2 潜在风险

⚠️ **注意**: 当前密码存储在 Chrome Storage Sync 中，以明文形式存储。建议改进方向：
- 使用 Web Crypto API 加密密码
- 实现主密码机制
- 考虑使用 Chrome Storage Local + 加密而非 Sync

---

## 9. 功能总结

### 9.1 核心功能列表

| 功能 | 描述 | 实现状态 |
|------|------|----------|
| 网站收藏 | 添加网站到书签 | ✅ 完成 |
| 分组管理 | 创建/编辑/删除分组 | ✅ 完成 |
| 密码保存 | 自动检测并保存密码 | ✅ 完成 |
| 密码更新 | 已存在网站时更新密码 | ✅ 完成 |
| 永不保存 | 添加站点到永不保存列表 | ✅ 完成 |
| 搜索功能 | 搜索网站名称/URL/账号 | ✅ 完成 |
| 数据导入导出 | JSON格式备份恢复 | ✅ 完成 |
| 主题切换 | 浅色/深色/跟随系统 | ✅ 完成 |
| 无痕打开 | 在无痕窗口打开网站 | ✅ 完成 |
| 拆分视图 | 在相邻标签页打开 | ✅ 完成 |
| 右键菜单 | 快速添加当前页面 | ✅ 完成 |
| 密码显示隐藏 | 切换密码可见性 | ✅ 完成 |

### 9.2 用户体验特性

- **自动主题适配**: 支持浅色、深色、跟随系统三种模式
- **响应式搜索**: 实时搜索网站列表
- **灵活排序**: 支持名称、创建时间、更新时间、访问次数排序
- **一键复制**: 快速复制账号/密码
- **悬停显示**: 鼠标悬停显示操作按钮
- **防抖检测**: 防止重复密码检测提示

---

## 10. 未来改进建议

### 10.1 功能增强

1. **密码加密**: 使用 Web Crypto API 加密存储密码
2. **自动填充**: 实现登录表单自动填充功能
3. **密码生成器**: 提供随机密码生成功能
4. **两步验证**: 支持 TOTP 二步验证码存储
5. **数据同步**: 改进跨设备同步机制

### 10.2 UI/UX改进

1. **拖拽排序**: 支持网站和分组的拖拽排序
2. **批量操作**: 支持多选批量删除/移动
3. **快捷键**: 添加键盘快捷键支持
4. **国际化**: 支持多语言界面

---

## 附录

### A. 文件清单

| 文件路径 | 功能描述 |
|----------|----------|
| `src/background/service-worker.ts` | 后台消息处理服务 |
| `src/content/index.ts` | 内容脚本入口 |
| `src/content/password-detector.ts` | 登录表单检测 |
| `src/content/password-prompt.ts` | 保存密码提示UI |
| `src/popup/App.tsx` | Popup主应用 |
| `src/options/App.tsx` | Options主应用 |
| `src/shared/storage/storage.ts` | 存储操作封装 |
| `src/shared/storage/never-save.ts` | 永不保存列表 |
| `src/shared/types/index.ts` | 核心类型定义 |
| `src/shared/types/messages.ts` | 消息类型定义 |

---

**文档版本**: 1.0
**生成日期**: 2026-05-22
**项目版本**: 1.0.0