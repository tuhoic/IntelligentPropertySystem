import pyttsx3
import os
import time
import dashscope
from dashscope import Generation, MultiModalConversation
from http import HTTPStatus

# 配置 API Key
dashscope.api_key = "sk-85057d12c6244a56ae025db2d4361e2d"

def generate_audio_file(text, output_dir="static/audio", filename=None):
    """
    使用 pyttsx3 将文本转换为语音文件 (TTS)。
    """
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    if not filename:
        filename = f"voice_{int(time.time())}.mp3"
    
    output_path = os.path.join(output_dir, filename)
    
    try:
        engine = pyttsx3.init()
        
        # 尝试设置中文语音
        voices = engine.getProperty('voices')
        for v in voices:
            # 兼容不同操作系统的中文语音标识
            if "Chinese" in v.name or "ZH" in v.id or "Sinji" in v.name:
                engine.setProperty('voice', v.id)
                break
        
        # 语速微调
        engine.setProperty('rate', 170) 
        
        engine.save_to_file(text, output_path)
        engine.runAndWait()
        
        print(f"✅ [Audio] 语音文件已生成: {output_path}")
        return output_path
    except Exception as e:
        print(f"❌ [Audio] 生成失败: {e}")
        return None

def speech_to_text(audio_file_path):
    """
    调用通义千问 Qwen-Audio 模型将音频转换为文本。
    支持更长音频和更精准的角色识别。
    """
    if not os.path.exists(audio_file_path):
        print(f"❌ [Audio] 音频文件不存在: {audio_file_path}")
        return None

    try:
        # 获取绝对路径并转换为 file:// 格式
        abs_path = os.path.abspath(audio_file_path)
        # Windows 路径转换处理：DashScope SDK 在 Windows 上通常需要 file://C:/path/to/file 格式
        if os.name == 'nt':
            formatted_path = abs_path.replace('\\', '/')
            file_url = f"file://{formatted_path}"
        else:
            file_url = f"file://{abs_path}"

        print(f"🔍 [Audio] 正在调用 Qwen-Audio 处理: {file_url}")

        messages = [
            {
                "role": "user",
                "content": [
                    {"audio": file_url},
                    {"text": "请将这段物业管理场景下的对话内容完整转写为文字。要求：1. 必须区分‘业主’和‘物业人员’角色；2. 每一句对话必须以‘业主：’或‘物业人员：’开头并换行；3. 不要包含任何开场白、解释或总结文字，仅输出对话内容本身。"}
                ]
            }
        ]

        # 对于多模态模型，使用 MultiModalConversation.call
        response = MultiModalConversation.call(
            model='qwen-audio-turbo',
            messages=messages
        )

        if response.status_code == HTTPStatus.OK:
            # MultiModalConversation 的响应结构与 Generation 略有不同
            # 结果通常在 output.choices[0].message.content[0]['text'] 或类似位置
            content = response.output.choices[0].message.content
            if isinstance(content, list):
                full_text = next((item['text'] for item in content if 'text' in item), "")
            else:
                full_text = content
            
            print(f"✅ [Audio] Qwen-Audio 转写成功: {full_text}")
            return full_text
        else:
            print(f"❌ [Audio] Qwen-Audio 转写失败: {response.code} - {response.message}")
            return None
            
    except Exception as e:
        print(f"❌ [Audio] Qwen-Audio 转写异常: {e}")
        return None

if __name__ == "__main__":
    # 测试 TTS
    text = "您好，这里是智慧物业监控中心，检测到3号楼电梯运行数据异常。"
    # path = generate_audio_file(text)
    
    # 测试 STT
    # test_file = "path/to/your/test/audio.mp3"
    # print(speech_to_text(test_file))