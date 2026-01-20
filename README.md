# 时光笔记-智能日历

> 腾讯广告大前端菁英班个人作业

一款现代化的智能日历应用，提供完整的日程管理功能。

## ✨ 功能特性

- 📅 **多视图模式** - 支持月视图、周视图、日视图三种展示方式
- ✏️ **事件管理** - 创建、编辑、删除日程事件
- 🔄 **重复事件** - 支持每日、每周、每月、每年重复规则
- ⏰ **智能提醒** - 事件提醒和通知功能
- 📥 **导入导出** - 支持 iCalendar (.ics) 和 JSON 格式
- ⚙️ **个性化设置** - 自定义首日、时间格式等配置

## 🛠 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite
- **UI 图标**: Lucide React
- **日期处理**: date-fns
- **样式方案**: CSS Modules

## 📦 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:5173 启动

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 📁 项目结构

```
src/
├── components/          # React 组件
│   ├── Calendar/       # 日历视图组件
│   ├── EventModal/     # 事件编辑模态框
│   ├── EventDetail/    # 事件详情
│   ├── ImportExport/   # 导入导出功能
│   ├── ReminderPanel/  # 提醒面板
│   └── Settings/       # 设置界面
├── hooks/              # 自定义 Hooks
│   ├── useEvents.ts    # 事件管理逻辑
│   └── useReminders.ts # 提醒管理逻辑
├── types/              # TypeScript 类型定义
├── utils/              # 工具函数
│   ├── dateUtils.ts    # 日期处理工具
│   └── icalUtils.ts    # iCalendar 格式处理
├── App.tsx             # 应用主组件
└── main.tsx            # 应用入口
```

## 🎯 核心功能

### 日历视图

- **月视图**: 查看整月日程安排
- **周视图**: 按周查看详细时间安排
- **日视图**: 查看单日时间表

### 事件管理

- 创建事件（标题、时间、地点、描述等）
- 编辑和删除事件
- 全天事件和定时事件支持
- 事件分类和颜色标记

### 重复事件

- 支持每日、每周、每月、每年重复
- 自定义重复间隔
- 设置重复结束日期

### 数据导入导出

- 支持 iCalendar 格式 (.ics)，与主流日历应用兼容
- 支持 JSON 格式，便于数据备份和迁移

### 本地存储

- 使用 LocalStorage 实现数据持久化
- 支持离线使用
- 数据完全本地化，保护隐私

## 🔧 开发说明

### 类型定义

项目使用 TypeScript 提供完整的类型支持，主要类型定义在 `src/types/index.ts`。

### 状态管理

采用 React Hooks 进行状态管理：
- `useEvents` - 事件数据管理
- `useReminders` - 提醒功能管理

### 数据格式

支持标准 iCalendar (RFC 5545) 格式，可与 Google Calendar、Apple Calendar、Outlook 等主流日历应用互通。

## 📝 License

MIT

## 👤 作者

腾讯广告大前端菁英班学员
