import dashscope
from dashscope import Generation
from http import HTTPStatus
import json
import os

# 配置 API Key
dashscope.api_key = "sk-85057d12c6244a56ae025db2d4361e2d"

def call_ai(prompt, system_instruction):
    """
    通用 AI 调用函数，支持不同的系统指令和提示词。
    """
    try:
        messages = [
            {'role': 'system', 'content': system_instruction},
            {'role': 'user', 'content': prompt}
        ]
        response = Generation.call(
            model="qwen-plus",
            messages=messages,
            result_format='message'
        )

        if response.status_code == HTTPStatus.OK:
            result_text = response.output.choices[0].message.content
            print(f"✅ [AI] 模型响应原始数据: {result_text}")
            return result_text
        else:
            print(f"❌ [AI] 请求失败: {response.code} - {response.message}")
            return f"AI 服务响应失败: {response.message}"
            
    except Exception as e:
        print(f"❌ [AI] 调用异常: {e}")
        return f"AI 调用发生异常: {str(e)}"

def analyze_sentiment(text):
    """
    调用阿里云 Qwen-Plus 模型进行情感分析。
    """
    prompt = f"""
    你是一位专业的物业管理AI助手。请对以下物业与业主之间的对话文本进行深度分析。
    
    对话内容：
    "{text}"
    
    请严格按照以下 JSON 格式返回结果（不要包含 markdown 代码块标记）：
    {{
        "sentiment": "积极" 或 "中性" 或 "消极",
        "score": 0-100之间的整数评分,
        "keywords": ["关键词1", "关键词2"],
        "summary": "一句话摘要",
        "analysis": "简短的情感倾向分析理由",
        "roles": {{
            "owner_demand": "业主的核心诉求是什么",
            "property_response": "物业人员是如何回应的"
        }},
        "service_audit": {{
            "score": 0-100,
            "pros": ["优点1", "优点2"],
            "cons": ["缺点1", "缺点2"],
            "suggestion": "改进建议",
            "sop_compliance": {{
                "compliance_score": 0-100,
                "standard_greeting": true/false (是否使用了标准礼貌用语),
                "safety_reminder": true/false (是否进行了安全提示),
                "service_confirmation": true/false (是否进行了服务结果确认)
            }}
        }}
    }}
    """

    try:
        response = Generation.call(
            model="qwen-plus",
            prompt=prompt,
            result_format='message'
        )

        if response.status_code == HTTPStatus.OK:
            result_text = response.output.choices[0].message.content
            print(f"✅ [AI] 模型响应原始数据: {result_text}")
            
            # 清洗可能存在的 markdown 标记
            clean_json = result_text.replace("```json", "").replace("```", "").strip()
            
            # 尝试解析 JSON
            try:
                parsed_result = json.loads(clean_json)
                # 存档分析结果
                save_analysis_to_file(clean_json)
                return parsed_result
            except json.JSONDecodeError:
                # 如果解析失败，尝试从字符串中提取 JSON
                import re
                json_match = re.search(r'\{.*\}', clean_json, re.DOTALL)
                if json_match:
                    parsed_result = json.loads(json_match.group())
                    save_analysis_to_file(json_match.group())
                    return parsed_result
                raise
        else:
            print(f"❌ [AI] 请求失败: {response.code} - {response.message}")
            return _mock_fallback_response()
            
    except Exception as e:
        print(f"❌ [AI] 调用异常: {e}")
        return _mock_fallback_response()

def save_analysis_to_file(content, filename="data/audiotext-analyse.txt"):
    """将分析结果存档到本地"""
    if not os.path.exists("data"):
        os.makedirs("data")
    with open(filename, "w", encoding="utf-8") as f:
        f.write(content)

def _mock_fallback_response():
    """当 AI 服务不可用时的兜底模拟数据"""
    return {
        "sentiment": "消极",
        "score": 45,
        "keywords": ["服务态度", "响应慢"],
        "summary": "业主反馈服务响应不及时",
        "analysis": "检测到用户使用了负面词汇，表达了对处理时效的不满。"
    }