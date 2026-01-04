from flask import Blueprint, request, current_app, Response
import os
import json
import werkzeug
import random
import datetime
from utils.response import ApiResponse
from services.ai_service import analyze_sentiment, call_ai, Generation
from services.audio_service import speech_to_text, generate_audio_file
from http import HTTPStatus

api_v1 = Blueprint('api_v1', __name__)

# 性能优化：员工数据缓存
_cached_employees = None
_last_orders_mtime = 0

def load_mock_orders():
    """从生成的 JSON 文件加载模拟工单数据"""
    mock_file = os.path.join(current_app.root_path, 'data', 'generated_mock_orders.json')
    if os.path.exists(mock_file):
        try:
            with open(mock_file, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading mock orders: {e}")
    return []

def get_all_work_orders():
    """合并初始数据和生成的模拟数据"""
    # 初始 hardcoded 数据
    # initial_orders = [
    #     {
    #         "id": 1,
    #         "employeeName": "李华",
    #         "type": "设备报修",
    #         "title": "水龙头漏水修复",
    #         "content": "3栋502业主报修水龙头漏水，已更换垫圈。顺便帮业主检查了角阀，提醒业主注意水压波动。",
    #         "sentiment": "积极",
    #         "score": 95,
    #         "keywords": ["专业高效", "主动检查", "服务态度好"],
    #         "audio": "audio_stream_001.mp3",
    #         "priority": "low",
    #         "time": "10:25"
    #     },
    #     {
    #         "id": 2,
    #         "employeeName": "王芳",
    #         "type": "业主投诉",
    #         "title": "电梯异响投诉",
    #         "content": "2栋业主投诉电梯有异响。管家王芳回应说：'我也没办法，师傅都忙，这电梯老掉牙了，响两声正常。'",
    #         "sentiment": "消极",
    #         "score": 25,
    #         "keywords": ["态度推诿", "缺乏专业性", "引发焦虑"],
    #         "audio": "audio_stream_002.mp3",
    #         "priority": "high",
    #         "time": "11:40"
    #     }
    # ]
    initial_orders = []
    return initial_orders + load_mock_orders()

@api_v1.route('/ai/generate', methods=['POST'])
def ai_generate():
    """
    支持流式输出的 AI 生成接口
    """
    data = request.json
    prompt = data.get('prompt')
    system_instruction = data.get('system_instruction')
    stream_mode = data.get('stream', True)
    
    if not prompt or not system_instruction:
        return ApiResponse.error("缺少提示词或系统指令", 400)
    
    if not stream_mode:
        result = call_ai(prompt, system_instruction)
        return ApiResponse.success({"result": result})

    def generate():
        messages = [
            {'role': 'system', 'content': system_instruction},
            {'role': 'user', 'content': prompt}
        ]
        responses = Generation.call(
            model="qwen-plus",
            messages=messages,
            result_format='message',
            stream=True,
            incremental_output=True
        )
        
        for response in responses:
            if response.status_code == HTTPStatus.OK:
                content = response.output.choices[0].message.content
                if content:
                    # SSE 格式: data: <content>\n\n
                    yield f"data: {json.dumps({'content': content})}\n\n"
            else:
                yield f"data: {json.dumps({'error': response.message})}\n\n"

    return Response(generate(), mimetype='text/event-stream')

@api_v1.route('/stats', methods=['GET'])
def get_stats():
    """
    获取全局统计数据
    """
    stats = {
        "health_score": 88.5,
        "health_trend": "+12.4%",
        "active_nodes": 12,
        "system_load": "低"
    }
    return ApiResponse.success(stats)

def _calculate_emotion_stats():
    """
    内部辅助函数：计算情感统计百分比
    """
    orders = get_all_work_orders()
    total = len(orders)
    if total == 0:
        return []
    
    counts = {"积极": 0, "中性": 0, "消极": 0}
    for order in orders:
        sentiment = order.get('sentiment', '中性')
        if sentiment in counts:
            counts[sentiment] += 1
            
    return [
                {"name": "积极", "value": round(counts["积极"] / total * 100, 1), "color": "#10b981"},
                {"name": "中性", "value": round(counts["中性"] / total * 100, 1), "color": "#f59e0b"},
                {"name": "消极", "value": round(counts["消极"] / total * 100, 1), "color": "#f43f5e"}
            ]

@api_v1.route('/stats/emotions', methods=['GET'])
def get_emotion_stats():
    """
    获取情感分析统计数据
    """
    stats = _calculate_emotion_stats()
    return ApiResponse.success(stats)

@api_v1.route('/health', methods=['GET'])
def health_check():
    """
    健康检查接口
    ---
    responses:
      200:
        description: 服务运行正常
    """
    return ApiResponse.success(message="API v1 is healthy")

@api_v1.route('/process_audio', methods=['POST'])
def process_audio():
    """
    上传音频并进行 AI 分析
    ---
    parameters:
      - name: audio
        in: formData
        type: file
        required: true
        description: 录音文件 (mp3/wav)
    responses:
      200:
        description: 分析成功
      400:
        description: 文件缺失或格式错误
    """
    if 'audio' not in request.files:
        return ApiResponse.error("未找到音频文件", 400)
    
    audio_file = request.files['audio']
    if audio_file.filename == '':
        return ApiResponse.error("文件名为空", 400)

    UPLOAD_DIR = current_app.config['UPLOAD_DIR']
    filename = werkzeug.utils.secure_filename(audio_file.filename)
    filepath = os.path.join(UPLOAD_DIR, filename)
    audio_file.save(filepath)
    
    # 1. STT
    text_content = speech_to_text(filepath)
    if not text_content:
        # 演示模式兜底
        text_content = "（演示模式）业主反映3栋电梯有异响，请核查。"

    # 2. AI Analysis (模拟 SOP 和 行为分析)
    ai_result = analyze_sentiment(text_content)
    
    # 模拟 SOP 检测结果
    sop_check = {
        "standard_greeting": True,
        "safety_reminder": "电梯异响" in text_content,
        "service_confirmation": True,
        "compliance_score": 85 if "电梯异响" in text_content else 60
    }

    # 模拟地理位置校验
    location_verification = {
        "status": "verified",
        "distance_error": "1.2m",
        "stay_duration": "12min"
    }
    
    data = {
        "id": f"SN-{os.urandom(2).hex().upper()}",
        "content": text_content,
        "audio_url": f"/static/uploads/{filename}",
        "sop_analysis": sop_check,
        "location_verification": location_verification,
        **ai_result
    }
    
    return ApiResponse.success(data)

@api_v1.route('/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    """
    获取仪表盘统计数据
    ---
    responses:
      200:
        description: 返回统计数据
    """
    orders = get_all_work_orders()
    mock_stats = {
        "emotion_data": _calculate_emotion_stats(),
        "summary": {
            "total_orders": len(orders),
            "completed_orders": len([o for o in orders if o.get('sentiment') == '积极']),
            "pending_orders": len([o for o in orders if o.get('sentiment') != '积极']),
            "customer_satisfaction": 92.5
        },
        "health_score": 88.5,
        "health_trend": "+2.4%"
    }
    return ApiResponse.success(mock_stats)

@api_v1.route('/employees', methods=['GET'])
def get_employees():
    """
    获取员工列表
    ---
    responses:
      200:
        description: 返回员工列表
    """
    global _cached_employees, _last_orders_mtime
    
    mock_file = os.path.join(current_app.root_path, 'data', 'generated_mock_orders.json')
    current_mtime = os.path.getmtime(mock_file) if os.path.exists(mock_file) else 0

    # 如果缓存存在且文件未修改，直接返回缓存数据
    if _cached_employees is not None and current_mtime <= _last_orders_mtime:
        return ApiResponse.success(_cached_employees)

    orders = load_mock_orders()
    # 从工单中提取所有出现过的员工姓名
    names_in_json = list(set([o.get('employeeName') for o in orders if o.get('employeeName')]))
    
    # 如果 JSON 为空，使用默认名单确保界面有数据
    if not names_in_json:
        names_in_json = ["张明", "李华", "王芳", "赵雷"]

    # 预设的员工信息模板
    employee_metadata = {
        "张明": { "id": "P-8821", "role": "金牌管家", "color": "#3b82f6", "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix", "phone": "138****0001" },
        "李华": { "id": "E-1024", "role": "工程专家", "color": "#f59e0b", "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Aria", "phone": "139****0002" },
        "王芳": { "id": "C-2048", "role": "客服专员", "color": "#ec4899", "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka", "phone": "137****0003" },
        "赵雷": { "id": "S-996", "role": "安全主管", "color": "#10b981", "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack", "phone": "136****0004" }
    }

    labels = ["1号岗亭", "3栋地下室", "5栋202", "游泳池", "办公区", "工程部", "配电房", "水泵房", "客服中心", "大堂", "北门", "南门", "东门", "西门", "中庭"]
    statuses = ["巡检中", "维修中", "值守中", "巡逻中", "处理中"]

    employees = []
    for name in names_in_json:
        # 获取预设信息或生成随机信息
        meta = employee_metadata.get(name, {
            "id": f"GEN-{random.randint(1000, 9999)}",
            "role": "物业人员",
            "color": f"#{random.randint(0, 0xFFFFFF):06x}",
            "avatar": f"https://api.dicebear.com/7.x/avataaars/svg?seed={name}",
            "phone": f"135****{random.randint(1000, 9999)}"
        })

        # 生成随机轨迹数据
        num_points = random.randint(3, 6)
        trajectory = []
        # 模拟从早上 8 点开始的轨迹
        base_time = datetime.datetime.now().replace(hour=8, minute=0, second=0, microsecond=0)
        
        for i in range(num_points):
            time_offset = i * random.randint(15, 60)
            point_time = (base_time + datetime.timedelta(minutes=time_offset)).strftime("%H:%M")
            trajectory.append({
                "x": random.randint(5, 95),
                "y": random.randint(5, 95),
                "time": point_time,
                "label": random.choice(labels)
            })
        
        # 计算该员工在 mock 数据中的工单数
        employee_orders_count = len([o for o in orders if o.get('employeeName') == name])
        
        employees.append({
            **meta,
            "name": name,
            "status": random.choice(statuses),
            "orders": employee_orders_count if employee_orders_count > 0 else random.randint(20, 150),
            "rating": round(random.uniform(4.6, 5.0), 1),
            "trajectory": trajectory,
            "currentPos": { "x": trajectory[-1]["x"], "y": trajectory[-1]["y"] },
            "distance": f"{random.uniform(0.5, 5.0):.2f} KM"
        })

    # 更新缓存
    _cached_employees = employees
    _last_orders_mtime = current_mtime
    
    return ApiResponse.success(employees)

def save_order_to_json(order_data):
    """将新工单保存到 JSON 文件实现持久化"""
    mock_file = os.path.join(current_app.root_path, 'data', 'generated_mock_orders.json')
    orders = []
    if os.path.exists(mock_file):
        try:
            with open(mock_file, 'r', encoding='utf-8') as f:
                orders = json.load(f)
        except Exception as e:
            print(f"Error reading mock file: {e}")
    
    orders.insert(0, order_data) # 新工单放在最前面
    
    try:
        with open(mock_file, 'w', encoding='utf-8') as f:
            json.dump(orders, f, ensure_ascii=False, indent=2)
        print(f"✅ [Persistence] 工单已持久化到 JSON")
    except Exception as e:
        print(f"❌ [Persistence] 持久化失败: {e}")

@api_v1.route('/upload/voice', methods=['POST'])
def upload_voice():
    """
    上传语音文件并自动调用 ASR 转写为文本
    """
    if 'file' not in request.files:
        return ApiResponse.error("未找到文件", 400)
    
    file = request.files['file']
    if file.filename == '':
        return ApiResponse.error("文件名为空", 400)
    
    try:
        # 生成唯一文件名
        timestamp = int(datetime.datetime.now().timestamp())
        original_filename = file.filename or "recording.mp3"
        secure_name = werkzeug.utils.secure_filename(original_filename)
        
        # 统一扩展名处理，避免 .mp3.mp3 这种双重扩展名
        base_name, ext = os.path.splitext(secure_name)
        if not ext:
            ext = '.mp3'
            
        filename = f"upload_{timestamp}{ext}"
        save_path = os.path.join(current_app.config['UPLOAD_DIR'], filename)
        
        # 确保上传目录存在
        os.makedirs(current_app.config['UPLOAD_DIR'], exist_ok=True)
        
        # 保存文件
        file.save(save_path)
        print(f"✅ [Upload] 文件已保存: {save_path}")
        
        # 调用 ASR 服务转写
        transcript = speech_to_text(save_path)
        
        # 实时 AI 语义分析 (情感、评分、关键词)
        analysis_result = {
            "sentiment": "中性",
            "score": 50,
            "keywords": ["语音导入"],
            "summary": "正在进行深度语义分析...",
            "analysis": "系统正在处理中"
        }
        
        if transcript:
            try:
                # 调用 Qwen-Plus 进行情感分析
                ai_analysis = analyze_sentiment(transcript)
                if isinstance(ai_analysis, dict):
                    analysis_result.update(ai_analysis)
                
                # 持久化到 JSON 文件，防止刷新丢失
                new_order = {
                    "id": timestamp,
                    "employeeName": "AI 助手",
                    "type": "语音导入",
                    "title": analysis_result.get("summary", "新导入语音分析"),
                    "content": transcript,
                    "full_dialogue": transcript,
                    "sentiment": analysis_result.get("sentiment", "中性"),
                    "score": analysis_result.get("score", 50),
                    "keywords": analysis_result.get("keywords", ["语音导入"]),
                    "audio": f"/static/uploads/{filename}",
                    "priority": "high" if analysis_result.get("score", 50) < 40 else "medium",
                    "time": datetime.datetime.now().strftime("%H:%M"),
                    "sop_analysis": analysis_result.get("service_audit", {}).get("sop_compliance", {
                        "compliance_score": analysis_result.get("service_audit", {}).get("score", 0),
                        "standard_greeting": False,
                        "safety_reminder": False,
                        "service_confirmation": False
                    })
                }
                save_order_to_json(new_order)
            except Exception as ai_err:
                print(f"⚠️ [AI Analysis] 情感分析失败: {ai_err}")

            return ApiResponse.success({
                "filename": filename,
                "url": f"/static/uploads/{filename}",
                "transcript": transcript,
                "analysis": analysis_result
            })
        else:
            return ApiResponse.success({
                "filename": filename,
                "url": f"/static/uploads/{filename}",
                "transcript": "",
                "warning": "转写失败，请检查 AI 服务配置"
            })
            
    except Exception as e:
        print(f"❌ [Upload] 处理异常: {e}")
        return ApiResponse.error(f"处理上传语音时发生错误: {str(e)}", 500)

@api_v1.route('/work_orders', methods=['GET'])
def get_work_orders():
    """
    获取工单列表
    ---
    responses:
      200:
        description: 返回工单列表
    """
    return ApiResponse.success(get_all_work_orders())
