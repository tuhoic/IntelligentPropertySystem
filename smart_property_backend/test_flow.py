import requests
import os
import time

# 配置
BASE_URL = "http://localhost:5000"
TEST_TEXT = "物业你好，我是5栋的业主。我家厨房的水龙头坏了，一直在漏水，能不能赶紧派个师傅过来看看？"

def test_full_flow():
    print("🌟 开始测试【录音 -> 文本 -> 文本分析】完整流程")
    
    # 1. 模拟生成一段音频文件 (使用已有的 TTS 接口)
    print("\nStep 1: 模拟生成音频文件...")
    response = requests.post(f"{BASE_URL}/api/generate_data", json={"content": TEST_TEXT})
    if response.status_code != 200:
        print("❌ 模拟音频生成失败")
        return
    
    audio_url = response.json()['data']['audio_url']
    audio_filename = audio_url.split('/')[-1]
    audio_path = os.path.join("static/audio", audio_filename)
    
    print(f"✅ 已生成模拟音频: {audio_path}")
    
    # 2. 调用音频处理接口 (STT + Analysis)
    print("\nStep 2: 上传音频并触发 AI 分析...")
    with open(audio_path, 'rb') as f:
        files = {'audio': (audio_filename, f, 'audio/mpeg')}
        response = requests.post(f"{BASE_URL}/api/process_audio", files=files)
        
    if response.status_code == 200:
        result = response.json()['data']
        print("\n🎉 流程测试成功！后端返回数据如下：")
        print(f"---")
        print(f"🆔 工单编号: {result['id']}")
        print(f"📝 转写内容: {result['content']}")
        print(f"😊 情感倾向: {result['sentiment']} (评分: {result['score']})")
        print(f"🏷️ 关键词: {', '.join(result['keywords'])}")
        print(f"📊 AI 摘要: {result['summary']}")
        print(f"🔍 深度分析: {result['analysis']}")
        print(f"---")
    else:
        print(f"❌ 流程测试失败: {response.status_code}")
        print(response.text)

if __name__ == "__main__":
    # 确保后端已启动
    try:
        test_full_flow()
    except Exception as e:
        print(f"❌ 运行测试时出错: {e}")
        print("请确保后端服务 (python app.py) 正在运行中。")
