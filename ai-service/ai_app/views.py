from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .cv_engine import process_frame
from .ml_engine import predict_focus_score, predict_productivity_score, train_ml_models

@api_view(['POST'])
def detect_sleep(request):
    """
    POST /detect-sleep/
    Processes a base64 encoded camera frame to detect eyes closed status,
    blink, and head pose.
    """
    try:
        image_base64 = request.data.get('image')
        if not image_base64:
            return Response({"error": "Missing 'image' parameter with base64 data"}, status=status.HTTP_400_BAD_REQUEST)
            
        result = process_frame(image_base64)
        if result is None:
            with open("django_error.log", "a") as f:
                f.write("process_frame returned None\n")
            return Response({"error": "process_frame returned None"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
        if "error" in result:
            with open("django_error.log", "a") as f:
                f.write(f"process_frame returned error: {result['error']}\n")
            return Response(result, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
        return Response(result, status=status.HTTP_200_OK)
    except Exception as e:
        import traceback
        with open("django_error.log", "a") as f:
            f.write("Exception in detect_sleep view:\n")
            traceback.print_exc(file=f)
            f.write("\n")
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def predict_focus(request):
    """
    POST /predict-focus/
    Predicts focus score and maps attention level based on historical metrics.
    """
    try:
        study_time = float(request.data.get('study_time', 0.0))
        blink_rate = float(request.data.get('blink_rate', 0.0))
        eye_closure_time = float(request.data.get('eye_closure_time', 0.0))
        head_angle = float(request.data.get('head_angle', 0.0))
        alert_count = float(request.data.get('alert_count', 0.0))
        face_detection_ratio = float(request.data.get('face_detection_ratio', 100.0))
    except (ValueError, TypeError) as e:
        return Response({"error": f"Invalid numerical inputs: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

    score, method = predict_focus_score(study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio)
    
    # Categorize attention level
    if score >= 80:
        attention_level = "High"
    elif score >= 55:
        attention_level = "Medium"
    else:
        attention_level = "Low"
        
    return Response({
        "focus_score": round(score, 2),
        "attention_level": attention_level,
        "calculation_method": method
    }, status=status.HTTP_200_OK)

@api_view(['POST'])
def predict_productivity(request):
    """
    POST /predict-productivity/
    Predicts productivity score and recommends breaks.
    """
    try:
        study_time = float(request.data.get('study_time', 0.0))
        blink_rate = float(request.data.get('blink_rate', 0.0))
        eye_closure_time = float(request.data.get('eye_closure_time', 0.0))
        head_angle = float(request.data.get('head_angle', 0.0))
        alert_count = float(request.data.get('alert_count', 0.0))
        face_detection_ratio = float(request.data.get('face_detection_ratio', 100.0))
    except (ValueError, TypeError) as e:
        return Response({"error": f"Invalid numerical inputs: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

    score, break_recommended, method = predict_productivity_score(study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio)
    
    return Response({
        "productivity_score": round(score, 2),
        "recommended_break": break_recommended,
        "calculation_method": method
    }, status=status.HTTP_200_OK)

@api_view(['POST'])
def train_model(request):
    """
    POST /train-model/
    Fits a new model instance on historical session parameters.
    """
    data = request.data.get('data')
    if not data or not isinstance(data, list):
        return Response({"error": "Missing 'data' parameter or not a list"}, status=status.HTTP_400_BAD_REQUEST)
        
    success, message = train_ml_models(data)
    if not success:
        return Response({"error": message}, status=status.HTTP_400_BAD_REQUEST)
        
    return Response({"success": True, "message": message}, status=status.HTTP_200_OK)
