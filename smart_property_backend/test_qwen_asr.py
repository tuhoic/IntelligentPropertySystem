
import os
import sys
from dashscope import MultiModalConversation, Files

# 添加父目录到 path 以便导入模块
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.audio_service import generate_audio_file

# 配置 API Key (确保与 audio_service.py 一致)
import dashscope
dashscope.api_key = "sk-85057d12c6244a56ae025db2d4361e2d"

def test_qwen_asr():
    print("🚀 开始测试 Qwen-Audio ASR...")
    
    # 0. 测试 API Key
    print("🔍 测试 API Key...")
    from dashscope import Generation
    try:
        resp = Generation.call(model='qwen-turbo', prompt='hi')
        if resp.status_code == 200:
            print("✅ API Key 有效")
        else:
            print(f"❌ API Key 无效: {resp.code} - {resp.message}")
            return
    except Exception as e:
        print(f"❌ API Key 测试异常: {e}")
        return

    # 使用现有的文件进行测试
    # existing_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "uploads", "upload_1767515675_mp3.mp3")
    existing_file = "non_existent_file_to_force_generate.mp3"
    
    if os.path.exists(existing_file):
        audio_path = existing_file
        print(f"📂 使用现有音频文件: {audio_path}")
    else:
        # 1. 生成测试音频
        text = "测试"
        print(f"🔊 生成语音: {text}")
        audio_path = generate_audio_file(text, filename="test_qwen_small.mp3")
    
    if not audio_path:
        print("❌ 语音文件不存在且生成失败，跳过测试")
        return

    print(f"📂 音频文件路径: {audio_path}")
    
    # 2. 上传文件到 DashScope
    print("⏳ 正在上传文件到 DashScope...")
    try:
        # 尝试使用 Files.upload(file_path=...)
        # 注意：这里我们直接传路径
        file_obj = Files.upload(file_path=audio_path, purpose='file-extract')
        print(f"✅ 文件上传成功: {file_obj}")
        
        # 假设返回对象包含 id 或 url
        # 检查 file_obj 的属性
        print(f"DEBUG: File object keys: {file_obj}")
        
        file_id = None
        if hasattr(file_obj, 'output') and hasattr(file_obj.output, 'file_id'):
             file_id = file_obj.output.file_id
        elif hasattr(file_obj, 'id'):
             file_id = file_obj.id
        
        if file_id:
             # DashScope 多模态通常使用 oss://{file_id} 或者 fileid://{file_id}
             # 根据 Qwen-VL 文档，通常是 oss://{file_id}
             # 但为了保险，我们尝试 oss://
             file_ref = f"oss://{file_id}"
        else:
            file_ref = str(file_obj)
            
        print(f"DEBUG: Using file_ref: {file_ref}")
        
        messages = [
            {
                "role": "user",
                "content": [
                    {"audio": file_ref},
                    {"text": "请将这段语音转写为文本"}
                ]
            }
        ]
        
        print("⏳ 正在调用 Qwen-Audio 转写...")
        response = MultiModalConversation.call(model='qwen-audio-turbo',
                                             messages=messages)
        
        print(f"DEBUG: DashScope Response: {response}")
        
    except Exception as e:
        print(f"❌ 上传或调用失败: {e}")

if __name__ == "__main__":
    test_qwen_asr()
