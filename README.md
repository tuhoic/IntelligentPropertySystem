# 智慧物业 AI 数字化管理系统 (Intelligent Property System)

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/Frontend-React%2019-61dafb?logo=react)
![Flask](https://img.shields.io/badge/Backend-Flask-000000?logo=flask)
![AI](https://img.shields.io/badge/AI-DashScope%20%2F%20Gemini-orange)

这是一个端到端的智慧物业数字化管理演示系统。通过集成 **AI 语义监听**、**数字孪生轨迹可视化** 以及 **智能决策引擎**，实现了物业服务从“被动响应”到“主动预判”的数字化转型。

## 🌟 核心功能

### 1. 📊 服务健康大屏 (Dashboard)
- **实时监控**: 动态展示物业服务的整体健康分值。
- **情感分析**: 自动统计业主沟通中的情感分布（积极、中性、消极），及时发现潜在投诉风险。

### 2. 🗺️ 数字孪生轨迹 (Trajectory Map)
- **实时位置**: 可视化一线员工（管家、技师、安保）的实时作业轨迹。
- **智能调度**: 基于地理位置和任务饱和度，模拟高效的人员调度流程。

### 3. 🧠 AI 语义监听 (AI Listening)
- **深度检索**: 支持对完整对话内容（`full_dialogue`）的关键词检索，精准定位服务细节。
- **自动摘要**: AI 自动提取业主诉求，生成标准化的服务简报。
- **分页管理**: 轻松处理海量工单数据。

### 4. 🤖 智能决策终端 (AI Hub)
- **话术复盘**: AI 自动诊断不当话术，并根据 SOP 提供标准改进建议。
- **任务拆解**: 一键将模糊的业主诉求转化为专业的维修/服务工单。
- **合规审计**: 基于政策法规自动分析潜在法律风险。

## 🏗️ 技术架构

系统采用前后端分离架构：

- **前端 (`smart_property_web`)**: 
  - 框架: React 19 + TypeScript + Vite
  - 样式: Tailwind CSS + Framer Motion (动画)
  - 图表: Recharts
- **后端 (`smart_property_backend`)**: 
  - 框架: Flask (Python)
  - 文档: Swagger (Flasgger)
  - AI 能力: 阿里云 DashScope (通义千问), Google Gemini
- **数据流**: 前端通过 Axios 与后端 RESTful API 通信，开发环境下使用 Vite Proxy 解决跨域。

## 🚀 快速启动

### 1. 克隆项目
```bash
git clone git@github.com:tuhoic/IntelligentPropertySystem.git
cd IntelligentPropertySystem
```

### 2. 后端配置与启动
```bash
cd smart_property_backend
# 安装依赖
pip install -r requirements.txt
# 设置 API Key (以 Windows 为例)
$env:DASHSCOPE_API_KEY="您的阿里云API密钥"
# 生成 Mock 数据 (可选)
python generate_mock_data.py
# 启动服务
python app.py
```
后端服务将运行在: `http://localhost:5000`

### 3. 前端配置与启动
```bash
cd ../smart_property_web
# 安装依赖
npm install
# 启动开发服务器
npm run dev
```
前端预览地址: `http://localhost:5173`

## 📁 项目结构
```text
IntelligentPropertySystem/
├── smart_property_backend/    # Python Flask 后端
│   ├── api/                   # API 路由定义
│   ├── services/              # AI 与音频处理核心逻辑
│   ├── static/                # 静态资源 (音频/上传文件)
│   └── generate_mock_data.py  # 数据生成工具
├── smart_property_web/        # React 前端
│   ├── src/
│   │   ├── components/        # UI 组件 (AIHub, Map, Stats 等)
│   │   ├── api/               # 前端服务层
│   │   └── App.tsx            # 全局状态与搜索逻辑
│   └── package.json
└── README.md                  # 项目总览文档
```

## 📄 开源协议
本项目采用 [MIT License](LICENSE) 开源。

---
© 2026 智慧物业数字化实验室
