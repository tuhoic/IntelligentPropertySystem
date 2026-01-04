from flask import Flask, send_from_directory
from flask_cors import CORS
from flasgger import Swagger
from api.v1.routes import api_v1
import os

app = Flask(__name__)
CORS(app)

# 配置
app.config['DATA_DIR'] = "data"
app.config['AUDIO_DIR'] = "static/audio"
app.config['UPLOAD_DIR'] = "static/uploads"
app.config['SWAGGER'] = {
    'title': 'Smart Property Management API',
    'uiversion': 3
}

# 确保目录存在
for dir_path in [app.config['DATA_DIR'], app.config['AUDIO_DIR'], app.config['UPLOAD_DIR']]:
    os.makedirs(dir_path, exist_ok=True)

# 注册蓝图
app.register_blueprint(api_v1, url_prefix='/api/v1')

# Swagger 初始化
swagger = Swagger(app)

@app.route('/')
def home():
    return "Smart Property Backend API is Running! View docs at <a href='/apidocs'>/apidocs</a>"

# 静态文件服务
@app.route('/static/audio/<path:filename>')
def serve_audio(filename):
    return send_from_directory(app.config['AUDIO_DIR'], filename)

@app.route('/static/uploads/<path:filename>')
def serve_uploads(filename):
    return send_from_directory(app.config['UPLOAD_DIR'], filename)

if __name__ == '__main__':
    print("🔥 后端服务已启动...")
    print("   - API 文档: http://localhost:5000/apidocs")
    # 允许局域网访问
    app.run(debug=True, host='0.0.0.0', port=5000)
