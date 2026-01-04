from flask import jsonify

class ApiResponse:
    @staticmethod
    def success(data=None, message="Success", code=200):
        return jsonify({
            "status": "success",
            "code": code,
            "message": message,
            "data": data
        }), code

    @staticmethod
    def error(message="Error", code=400, errors=None):
        response = {
            "status": "error",
            "code": code,
            "message": message
        }
        if errors:
            response["errors"] = errors
        return jsonify(response), code
