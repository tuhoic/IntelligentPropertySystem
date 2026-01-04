# 智慧物业后台系统 (Smart Property Backend)

基于 Flask + DashScope + pyttsx3 构建的轻量级演示后端。

## 🛠️ 安装依赖

请在项目根目录下运行：

```bash
pip install -r requirements.txt
```

## ⚙️ 配置说明

### 阿里云 API Key
在运行前，请确保设置了环境变量 `DASHSCOPE_API_KEY`，或者在 `services/ai_service.py` 中直接填入您的 Key。

#### Linux/Mac
```bash
export DASHSCOPE_API_KEY="sk-your-key-here"
```

#### Windows (PowerShell)
```powershell
$env:DASHSCOPE_API_KEY="sk-your-key-here"
```

### 音频驱动
`pyttsx3` 依赖系统 TTS 引擎。
- **Windows**: 通常自带 SAPI5，无需额外安装。
- **Linux**: 可能需要 `sudo apt-get install espeak`。

## 🚀 启动服务

```bash
python app.py
```

服务将启动在 `http://localhost:5000`。

## � 数据生成工具

本项目包含一个强大的 Mock 数据生成脚本，用于生成工单、音频文件及 AI 分析结果。

```bash
python generate_mock_data.py
```
- **功能**: 生成 60 条模拟工单数据。
- **产物**: 
  - `data/generated_mock_orders.json`: 存储所有工单元数据。
  - `static/audio/`: 自动生成配套的 MP3 语音文件。
  - **AI 模拟**: 自动生成情感分析、数字化运营周报、SOP 合规性审计等数据。

## �🔌 API 接口 (RESTful v1)

本系统采用 RESTful 架构，所有接口前缀为 `/api/v1`。

### 交互文档 (Swagger)
启动服务后访问：[http://localhost:5000/apidocs](http://localhost:5000/apidocs) 查看完整交互式文档。

### 核心接口概览
- **GET `/api/v1/health`**: 健康检查。
- **GET `/api/v1/dashboard/stats`**: 获取大屏统计数据（情感分布、工单概况）。
- **GET `/api/v1/employees`**: 获取实时在岗成员列表及坐标。
- **GET `/api/v1/work_orders`**: 获取 AI 语义倾听工单列表（支持分页与全局搜索）。
- **POST `/api/v1/process_audio`**: 上传音频文件并触发 STT + AI 情感分析。

## 📦 技术栈
- **后端**: Flask, Flasgger (Swagger), DashScope (通义千问), pyttsx3
- **AI 能力**: 阿里云 DashScope (Qwen-Audio-Asr, Qwen-Max)
- **前端对接**: Axios, Vite Proxy

---
© 2025 智慧物业数字化实验室