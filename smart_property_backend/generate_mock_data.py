import json
import random
import os
import time
import pyttsx3
from datetime import datetime, timedelta
try:
    import dashscope
    from dashscope.audio.tts import SpeechSynthesizer
except ImportError:
    dashscope = None

# 配置
DASHSCOPE_API_KEY = os.getenv("DASHSCOPE_API_KEY")
if DASHSCOPE_API_KEY:
    dashscope.api_key = DASHSCOPE_API_KEY

EMPLOYEES = [
    {"name": "张明", "role": "金牌管家"},
    {"name": "李华", "role": "工程专家"},
    {"name": "王芳", "role": "客服专员"},
    {"name": "赵雷", "role": "安全主管"},
    {"name": "孙莉", "role": "环境主管"}
]

TYPES = ["设备报修", "业主投诉", "日常巡检", "安全事件", "环境维护", "业主表扬", "增值服务", "紧急事件"]
SENTIMENTS = ["积极", "中性", "消极"]
PRIORITIES = ["low", "medium", "high"]

SCENARIOS = {
    "积极": [
        ("主动帮助业主推婴儿车", "业主带小孩出门不便，管家主动上前协助，业主表示非常暖心。"),
        ("发现并归还遗失钱包", "巡检时在花园长椅发现钱包，通过监控联系到业主，业主送来锦旗。"),
        ("路灯故障快速修复", "昨晚报修的路灯今天一早就修好了，效率很高。"),
        ("垃圾分类指导耐心", "保洁员耐心教业主如何分类，态度非常好。"),
        ("深夜护送下班业主", "由于园区路灯改造，安保人员主动护送深夜下班的业主回家。")
    ],
    "中性": [
        ("公区绿化修剪", "园林组正在对中庭绿化进行例行修剪，提醒业主注意避让。"),
        ("水质检测公示", "本季度二次供水检测结果合格，已在公告栏公示。"),
        ("电梯例行维保", "3栋客梯今日进行月度例行维保，预计耗时2小时。"),
        ("空调滤网清洗提醒", "通过管家群提醒业主夏季来临前及时清洗空调滤网。"),
        ("外墙清洗作业", "本周将进行外墙清洗，请业主关好窗户。")
    ],
    "消极": [
        ("楼道乱堆乱放投诉", "业主投诉楼道堆放纸箱存在火灾隐患，沟通时邻居态度恶劣。"),
        ("外来车辆占位", "业主私家车位被外来车辆占用，联系安保处理响应较慢。"),
        ("半夜狗吠噪音", "12楼业主养狗深夜狂吠，影响邻居休息，投诉多次未果。"),
        ("地下室漏水反馈", "负一层车库天花板渗水，反馈一周了还没修好。"),
        ("前台态度生硬", "业主咨询车位费调整政策，前台人员回答极不耐烦。")
    ]
}

def generate_dialogue_with_qwen(scenario_title, scenario_content, sentiment):
    """使用通义千问生成模拟对话"""
    if not DASHSCOPE_API_KEY:
        # 离线模拟对话
        dialogues = {
            "积极": [
                f"管家：您好，看到您推着婴儿车不太方便，我来帮您一把吧。\n业主：哎呀太感谢了，正愁这台阶呢。\n管家：不客气，这是我们应该做的。您这是要去散步吗？\n业主：对，带孩子去南门那个小公园。",
                f"管家：您好，请问是王先生吗？我在长椅上捡到了一个钱包，看照片像是您的。\n业主：哎呀，我正急着找呢！太感谢了，里面有很重要的证件。\n管家：没关系，您核对一下财物，下次注意安全。"
            ],
            "消极": [
                f"业主：你们这个楼道堆物到底管不管？我反馈几次了？\n管家：实在抱歉，我们已经下达了整改通知书，但对方不太配合。\n业主：不配合就不管了？万一着火了谁负责？你们效率太低了！\n管家：我们马上联系街道和消防部门一起处理。",
                f"业主：你们前台怎么回事？问个车位费像欠她钱一样。\n管家：非常抱歉给您带来不愉快的体验，我会向主管反馈并加强培训的。\n业主：不用反馈了，直接投诉！"
            ],
            "中性": [
                f"管家：您好，3栋电梯今天例行维保，可能需要1小时，您可以先使用货梯。\n业主：好的知道了，什么时候能修好？\n管家：预计上午11点前恢复正常。",
                f"管家：提醒您一下，本周三会进行外墙清洗，请记得关好窗户。\n业主：好的，谢谢提醒。"
            ]
        }
        return random.choice(dialogues.get(sentiment, dialogues["中性"]))

    # 如果有 API Key，可以调用 Qwen (这里省略具体 API 调用以节省流量和时间，保留结构)
    prompt = f"场景：{scenario_title}。内容：{scenario_content}。情感：{sentiment}。请生成一段物业管家与业主之间的简短对话，格式为角色：内容。"
    try:
        response = dashscope.Generation.call(
            model='qwen-turbo',
            prompt=prompt,
            result_format='message',
        )
        if response.status_code == 200:
            return response.output.choices[0].message.content
    except Exception as e:
        print(f"Qwen API 调用失败: {e}")
    
    return "对话生成失败，请检查网络。"

def generate_audio_file(text, filename):
    """生成音频文件"""
    audio_dir = os.path.join(os.path.dirname(__file__), "static", "audio")
    os.makedirs(audio_dir, exist_ok=True)
    file_path = os.path.join(audio_dir, filename)
    
    try:
        # 尝试使用 pyttsx3 本地生成（无需 API Key）
        engine = pyttsx3.init()
        engine.save_to_file(text, file_path)
        engine.runAndWait()
        return filename
    except Exception as e:
        print(f"音频生成失败: {e}")
        return None

def generate_data(count=20):
    data = []
    base_time = datetime.now()
    
    for i in range(13, count + 1):
        sentiment = random.choice(SENTIMENTS)
        scenario_title, scenario_content = random.choice(SCENARIOS[sentiment])
        employee = random.choice(EMPLOYEES)
        
        # 模拟评分
        if sentiment == "积极":
            score = random.randint(85, 100)
        elif sentiment == "消极":
            score = random.randint(10, 50)
        else:
            score = random.randint(51, 84)
            
        # 生成对话文本
        full_dialogue = generate_dialogue_with_qwen(scenario_title, scenario_content, sentiment)
        
        # 生成音频文件
        audio_filename = f"order_audio_{i}_{int(time.time())}.mp3"
        audio_path = generate_audio_file(full_dialogue, audio_filename)
            
        order = {
            "id": i + 200, # 避免与初始数据冲突
            "employeeName": employee["name"],
            "type": random.choice(TYPES),
            "title": scenario_title,
            "content": scenario_content,
            "full_dialogue": full_dialogue, # 新增完整对话字段
            "sentiment": sentiment,
            "score": score,
            "keywords": ["智能工牌", "语音识别", "AI生成"],
            "audio": f"/static/audio/{audio_filename}" if audio_path else f"mock_audio_{i}.mp3",
            "priority": random.choice(PRIORITIES),
            "time": (base_time - timedelta(minutes=random.randint(0, 1440))).strftime("%H:%M"),
            "sop_analysis": {
                "standard_greeting": "管家：" in full_dialogue and any(word in full_dialogue for word in ["您好", "早上好", "下午好"]),
                "safety_reminder": any(word in full_dialogue for word in ["注意", "安全", "小心"]),
                "service_confirmation": True,
                "compliance_score": random.randint(60, 100),
                "pros": ["响应及时", "沟通专业"],
                "cons": ["暂无明显缺点"],
                "suggestion": "继续保持高水平服务"
            },
            "location_verification": {
                "status": "verified",
                "distance_error": f"{random.uniform(0.5, 4.5):.1f}m",
                "stay_duration": f"{random.randint(5, 45)}min"
            }
        }
        data.append(order)
        print(f"已生成第 {i}/{count} 条数据及其音频...")
    
    return data

if __name__ == "__main__":
    # 生成 13 到 60 的模拟工单数据
    mock_data = generate_data(60)
    output_path = os.path.join(os.path.dirname(__file__), "data", "generated_mock_orders.json")
    
    # 确保目录存在
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(mock_data, f, ensure_ascii=False, indent=4)
        
    print(f"\n✅ 成功生成 13-60 条带真实音频的模拟工单数据至: {output_path}")
    print("💡 音频文件已保存在 smart_property_backend/static/audio/ 目录下。")

