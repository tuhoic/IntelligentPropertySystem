import os
from http import HTTPStatus
import dashscope
from dashscope import MultiModalConversation
import wave
import struct
import math

# 使用与服务一致的 API Key
dashscope.api_key = "sk-85057d12c6244a56ae025db2d4361e2d"

def find_latest_upload():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    uploads_dir = os.path.join(base_dir, "static", "uploads")
    if not os.path.isdir(uploads_dir):
        return None
    files = [os.path.join(uploads_dir, f) for f in os.listdir(uploads_dir) if f.lower().endswith(".mp3")]
    if not files:
        return None
    files.sort(key=lambda p: os.path.getmtime(p), reverse=True)
    return files[0]

def run_test_with_local_path(audio_path: str):
    audio_path = "D:\Downloads\中性.mp3"

    print(f"📄 使用本地音频路径: {audio_path}")
    if not os.path.exists(audio_path):
        print("❌ 本地文件不存在")
        return
    messages = [
        {
            "role": "user",
            "content": [
                {"audio": audio_path},
                {"text": "请将这段语音转写为文本"}
            ]
        }
    ]
    print("⏳ 调用 Qwen-Audio-Turbo ...")
    resp = MultiModalConversation.call(model="qwen-audio-turbo", messages=messages)
    print(f"DEBUG: Response: {resp}")
    if resp.status_code == HTTPStatus.OK:
        content = resp.output.choices[0].message.content
        text = ""
        if isinstance(content, list):
            for item in content:
                if isinstance(item, dict) and "text" in item:
                    text += item["text"]
        elif isinstance(content, str):
            text = content
        print(f"✅ 转写成功: {text}")
    else:
        print(f"❌ 请求失败: {resp.code} - {resp.message}")

if __name__ == "__main__":
    # latest = find_latest_upload()

    # if latest:
    #     run_test_with_local_path(latest)
    # else:
    #     print("⚠️ 未找到上传的 mp3 文件，请先通过接口上传语音后再运行此测试。")
    #     # 生成一个 16kHz 单声道 WAV 测试文件
    # # 如果上传的文件调用失败，可以回退生成一个有效的 WAV 再测
    # test_wav = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "audio", "test_16k.wav")
    # os.makedirs(os.path.dirname(test_wav), exist_ok=True)
    # if not os.path.exists(test_wav):
    #     print("🔧 生成测试 WAV 文件 ...")
    #     duration = 1.0
    #     sample_rate = 16000
    #     freq = 440.0
    #     n_samples = int(duration * sample_rate)
    #     with wave.open(test_wav, "w") as wf:
    #         wf.setnchannels(1)
    #         wf.setsampwidth(2)
    #         wf.setframerate(sample_rate)
    #         for i in range(n_samples):
    #             value = int(32767.0 * math.sin(2.0 * math.pi * freq * (i / sample_rate)))
    #             wf.writeframes(struct.pack("<h", value))
    #     print(f"✅ 测试 WAV 已生成: {test_wav}")
    # print("⏳ 使用本地 WAV 进行调用 ...")
    run_test_with_local_path("D:\Downloads\积极.mp3")
