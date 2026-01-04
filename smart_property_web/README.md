# 智慧物业 AI 数字化管理中心 - 部署与开发文档

这是一个基于 AI 驱动的智慧物业管理演示系统，集成了实时服务监控、员工轨迹模拟以及基于 Gemini AI 的智能决策引擎。

## 🚀 快速开始

### 环境要求

- Node.js 18.x 或更高版本
- npm 或 yarn

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd property-demo
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置后端连接 (开发环境)**
   - 本项目已通过 `vite.config.ts` 配置了开发代理。
   - 确保 `smart_property_backend` 运行在 `http://localhost:5000`。
   - 所有 `/api/v1` 请求将自动转发至后端。

4. **配置 AI 密钥 (可选)**
   - 打开 `src/constants/mockData.ts`
   - 在 `API_CONFIG.apiKey` 中填入你的 Google Gemini API Key。
   - *注：如果不填 Key，系统将自动进入“演示模式”，使用内置的高质量 Mock 数据模拟 AI 响应。*

5. **启动开发服务器**
   ```bash
   npm run dev
   ```
   访问 `http://localhost:5173` 即可预览。

## 🌐 API 交互架构
本项目采用标准的前后端分离架构：
- **HTTP 客户端**: 使用 Axios 封装，位于 `src/api/client.ts`。
- **拦截器**: 实现了请求（Token 注入）与响应（统一格式处理、错误捕获）拦截器。
- **服务层**: `src/api/services.ts` 定义了所有的业务接口调用。
- **状态管理**: 采用 React Hooks (useState, useMemo) 进行轻量级状态管理，并在 `App.tsx` 中实现了 **全局搜索与分页联动** 逻辑。

## 🎨 UI 渲染特性

本项目针对 AI 生成的内容进行了深度的 UI 美化：
- **多格式渲染**: 自动识别并渲染 AI 生成的 Markdown 标题、HTML 表格、有序/无序列表。
- **交互动画**: 基于 `framer-motion` 实现的卡片展开、列表切换及数据看板加载动画。
- **响应式布局**: 适配大屏监控中心，支持侧边栏统计与中心任务流的无缝切换。

## 📦 部署指南

### 静态构建

执行以下命令生成生产环境构建：
```bash
npm run build
```
构建产物将存放在 `dist` 目录下。

### 托管建议

由于本项目是纯前端应用（Vite + React），您可以将其轻松部署到以下平台：

- **Vercel / Netlify**: 关联 Git 仓库后即可一键自动化部署。
- **GitHub Pages**: 使用 `gh-pages` 插件或 GitHub Actions 部署 `dist` 目录。
- **Nginx**: 将 `dist` 文件夹内容上传至服务器，并配置 Nginx 指向该目录。

**Nginx 示例配置：**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    location / {
        root /path/to/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}
```

## 🛠️ 技术栈

- **框架**: React 19 + Vite
- **语言**: TypeScript
- **样式**: Tailwind CSS (移动优先，暗色模式适配)
- **动画**: Framer Motion
- **图表**: Recharts
- **图标**: Lucide React
- **AI 引擎**: Google Gemini 2.5 (Flash/Pro)

## 💡 核心功能说明

1. **服务健康看板**: 实时展示物业服务的整体健康分值与情感分布。
2. **数字孪生轨迹**: 模拟并可视化一线员工（管家、技师、安保）的实时作业轨迹。
3. **AI 语义监听**: 自动捕获员工与业主的沟通内容，识别服务风险与亮点。
   - **全局搜索**: 支持对 `full_dialogue`（完整对话）的关键词深度检索。
   - **智能分页**: 自动处理大数据量下的流畅展示。
4. **智能决策终端**:
   - **话术复盘**: AI 自动诊断不当话术并提供标准 SOP。
   - **任务拆解**: 一键将业主诉求转化为专业维修工单。
   - **合规审计**: 基于《民法典》自动分析潜在法律风险。
   - **应急公告**: 自动生成专业且温情的社区告示。

---

© 2025 智慧物业数字化实验室
