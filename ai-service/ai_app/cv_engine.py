import os
import sys
import base64
import cv2
import numpy as np
import requests
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

# Define model paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, 'models')
TASK_PATH = os.path.join(MODEL_DIR, 'face_landmarker.task')

# Ensure models directory exists
os.makedirs(MODEL_DIR, exist_ok=True)

# Initialize detector
detector = None

def init_detector():
    global detector
    if detector is not None:
        return True
    try:
        # Download task file if not present
        if not os.path.exists(TASK_PATH):
            print("[FocusGuard AI] Downloading face_landmarker.task...")
            url = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
            response = requests.get(url, stream=True)
            if response.status_code == 200:
                with open(TASK_PATH, "wb") as f:
                    f.write(response.content)
                print("[FocusGuard AI] Download complete!")
            else:
                print(f"[FocusGuard AI] Failed to download model. Status code: {response.status_code}")
                return False
                
        base_options = python.BaseOptions(model_asset_path=TASK_PATH)
        options = vision.FaceLandmarkerOptions(
            base_options=base_options,
            output_face_blendshapes=True,
            output_facial_transformation_matrixes=True,
            num_faces=1
        )
        detector = vision.FaceLandmarker.create_from_options(options)
        print("[FocusGuard AI] FaceLandmarker initialized successfully.")
        return True
    except Exception as e:
        print(f"[FocusGuard AI] Failed to initialize FaceLandmarker: {e}")
        return False

# Initialize on import
init_detector()

# Load highly accurate face and glasses-compatible eye cascades (as a fallback)
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_alt.xml')
eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye_tree_eyeglasses.xml')

def decode_base64_image(base64_string):
    try:
        if "," in base64_string:
            base64_string = base64_string.split(",")[1]
        image_data = base64.b64decode(base64_string) # convert into base64 text
        np_arr = np.frombuffer(image_data, np.uint8) # convert into numpy array
        image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR) # convert array into openCV image
        return image
    except Exception:
        return None

def fallback_haar_cascade(image, width, height):
    if face_cascade.empty() or eye_cascade.empty():
        return {
            "face_detected": False,
            "eyes_closed": False,
            "head_angle": 0.0,
            "head_pose": {"pitch": 0.0, "yaw": 0.0, "roll": 0.0},
            "attention_level": "Low"
        }
        
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    # Apply CLAHE
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    gray = clahe.apply(gray)
    
    # Tighter parameters: minNeighbors=6 (was 3) and minSize=80x80 (was 50x50)
    # to significantly reduce false positives on walls/objects
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.05, minNeighbors=6, minSize=(80, 80))
    if len(faces) == 0:
        return {
            "face_detected": False,
            "eyes_closed": False,
            "head_angle": 0.0,
            "head_pose": {"pitch": 0.0, "yaw": 0.0, "roll": 0.0},
            "attention_level": "Low"
        }
        
    primary_face = max(faces, key=lambda f: f[2] * f[3])
    (x, y, w, h) = primary_face
    
    # Reject the face if it is smaller than 3% of image area (eliminates distant objects)
    face_area = w * h
    image_area = width * height
    if face_area < image_area * 0.03:
        return {
            "face_detected": False,
            "eyes_closed": False,
            "head_angle": 0.0,
            "head_pose": {"pitch": 0.0, "yaw": 0.0, "roll": 0.0},
            "attention_level": "Low"
        }
    
    x1 = max(0, x)
    y1 = max(0, y)
    x2 = min(width, x + w)
    
    eye_region_height = int(h * 0.65)
    y2 = min(height, y + eye_region_height)
    
    if (x2 - x1) < 20 or (y2 - y1) < 20:
        return {
            "face_detected": False,
            "eyes_closed": False,
            "head_angle": 0.0,
            "head_pose": {"pitch": 0.0, "yaw": 0.0, "roll": 0.0},
            "attention_level": "Low"
        }
        
    face_roi = gray[y1:y2, x1:x2]
    eyes = eye_cascade.detectMultiScale(face_roi, scaleFactor=1.05, minNeighbors=2, minSize=(10, 10))
    eyes_closed = len(eyes) == 0
    
    face_center_x = x + w / 2
    face_center_y = y + h / 2
    screen_center_x = width / 2
    screen_center_y = height / 2
    
    yaw_approx = ((face_center_x - screen_center_x) / (width / 2)) * 30.0
    pitch_approx = ((face_center_y - screen_center_y) / (height / 2)) * 30.0
    
    head_angle = float(np.sqrt(yaw_approx**2 + pitch_approx**2))
    
    head_pose = {
        "pitch": float(pitch_approx),
        "yaw": float(yaw_approx),
        "roll": 0.0
    }
    
    if eyes_closed or head_angle > 18.0:
        attention_level = "Low"
    elif head_angle > 10.0:
        attention_level = "Medium"
    else:
        attention_level = "High"
        
    return {
        "face_detected": True,
        "eyes_closed": bool(eyes_closed),
        "ear": 0.15 if eyes_closed else 0.28,
        "head_angle": float(head_angle),
        "head_pose": head_pose,
        "attention_level": attention_level
    }

import math

def sanitize_json_value(val):
    if isinstance(val, dict):
        return {k: sanitize_json_value(v) for k, v in val.items()}
    elif isinstance(val, list):
        return [sanitize_json_value(v) for v in val]
    elif isinstance(val, float):
        if math.isnan(val) or math.isinf(val):
            return 0.0
        return val
    elif isinstance(val, (np.float32, np.float64)):
        f = float(val)
        if math.isnan(f) or math.isinf(f):
            return 0.0
        return f
    return val

def process_frame(image_base64):
    raw_result = _process_frame_raw(image_base64)
    return sanitize_json_value(raw_result)

def _process_frame_raw(image_base64):
    try:
        image = decode_base64_image(image_base64)
        if image is None:
            return {"error": "Invalid image data"}
            
        height, width, _ = image.shape
        # Safety check: if image is too small (placeholder pings), return offline parameters
        if width < 80 or height < 80:
            return {
                "face_detected": False,
                "eyes_closed": False,
                "head_angle": 0.0,
                "head_pose": {"pitch": 0.0, "yaw": 0.0, "roll": 0.0},
                "attention_level": "Low"
            }
            
        # Try MediaPipe FaceLandmarker
        global detector
        if detector is None:
            init_detector()
            
        if detector is not None:
            # Convert BGR to RGB
            rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_image)
            
            detection_result = detector.detect(mp_image)
            
            if detection_result.face_landmarks:
                landmarks = detection_result.face_landmarks[0]
                
                # Helper to get coordinate point in pixel space
                def get_point(idx):
                    lm = landmarks[idx]
                    return np.array([lm.x * width, lm.y * height])
                
                # Validate face bounding box: compute span across all landmarks
                # Reject detections where face is too small (distant objects, reflections, etc.)
                all_xs = [lm.x * width for lm in landmarks]
                all_ys = [lm.y * height for lm in landmarks]
                face_span_x = max(all_xs) - min(all_xs)
                face_span_y = max(all_ys) - min(all_ys)
                # Face must occupy at least 5% of image width and height
                if face_span_x < width * 0.05 or face_span_y < height * 0.05:
                    return {
                        "face_detected": False,
                        "eyes_closed": False,
                        "head_angle": 0.0,
                        "head_pose": {"pitch": 0.0, "yaw": 0.0, "roll": 0.0},
                        "attention_level": "Low"
                    }
                
                # 1. EAR (Eye Aspect Ratio) calculation for left and right eyes
                # Left eye horizontal: 33, 133. Left eye vertical pairs: (159, 145), (158, 153)
                p33 = get_point(33)
                p133 = get_point(133)
                p159 = get_point(159)
                p145 = get_point(145)
                p158 = get_point(158)
                p153 = get_point(153)
                
                left_horizontal = np.linalg.norm(p33 - p133)
                left_vertical = (np.linalg.norm(p159 - p145) + np.linalg.norm(p158 - p153)) / 2.0
                left_ear = left_vertical / left_horizontal if left_horizontal > 0 else 0.0
                
                # Right eye horizontal: 362, 263. Right eye vertical pairs: (386, 374), (385, 380)
                p362 = get_point(362)
                p263 = get_point(263)
                p386 = get_point(386)
                p374 = get_point(374)
                p385 = get_point(385)
                p380 = get_point(380)
                
                right_horizontal = np.linalg.norm(p362 - p263)
                right_vertical = (np.linalg.norm(p386 - p374) + np.linalg.norm(p385 - p380)) / 2.0
                right_ear = right_vertical / right_horizontal if right_horizontal > 0 else 0.0
                
                ear = float((left_ear + right_ear) / 2.0)
                
                # Sleep state threshold (EAR < 0.20 indicates eyes closed)
                eyes_closed = ear < 0.20
                
                # 2. Head Pose estimation using solvePnP
                # Standard 3D model points
                model_points = np.array([
                    (0.0, 0.0, 0.0),             # Nose tip
                    (0.0, -330.0, -65.0),        # Chin
                    (-225.0, 170.0, -135.0),     # Left eye outer corner
                    (225.0, 170.0, -135.0),      # Right eye outer corner
                    (-150.0, -150.0, -125.0),    # Left mouth corner
                    (150.0, -150.0, -125.0)      # Right mouth corner
                ], dtype=np.float64)
                
                # Corresponding 2D landmark coordinates on the image
                # MediaPipe indices: Nose (4), Chin (152), Left Eye Outer (263), Right Eye Outer (33), Left Mouth (291), Right Mouth (61)
                image_points = np.array([
                    get_point(4),
                    get_point(152),
                    get_point(263),
                    get_point(33),
                    get_point(291),
                    get_point(61)
                ], dtype=np.float64)
                
                focal_length = width
                center = (width / 2, height / 2)
                camera_matrix = np.array([
                    [focal_length, 0, center[0]],
                    [0, focal_length, center[1]],
                    [0, 0, 1]
                ], dtype=np.float64)
                dist_coeffs = np.zeros((4, 1))
                
                success, rotation_vector, translation_vector = cv2.solvePnP(
                    model_points, image_points, camera_matrix, dist_coeffs, flags=cv2.SOLVEPNP_ITERATIVE
                )
                
                if success:
                    rvec_matrix, _ = cv2.Rodrigues(rotation_vector)
                    proj_matrix = np.hstack((rvec_matrix, translation_vector))
                    eulerAngles = cv2.decomposeProjectionMatrix(proj_matrix)[6]
                    pitch_approx = float(eulerAngles[0][0])
                    yaw_approx = float(eulerAngles[1][0])
                    roll_approx = float(eulerAngles[2][0])
                    
                    # Normalize Euler angles
                    if pitch_approx > 90:
                        pitch_approx -= 180
                    elif pitch_approx < -90:
                        pitch_approx += 180
                        
                    if yaw_approx > 90:
                        yaw_approx -= 180
                    elif yaw_approx < -90:
                        yaw_approx += 180
                else:
                    # Fallback geometrical calculations if solvePnP fails
                    face_center_x = (image_points[2][0] + image_points[3][0]) / 2.0
                    face_center_y = (image_points[0][1] + image_points[1][1]) / 2.0
                    yaw_approx = ((face_center_x - center[0]) / center[0]) * 30.0
                    pitch_approx = ((face_center_y - center[1]) / center[1]) * 30.0
                    roll_approx = 0.0
                    
                head_angle = float(np.sqrt(yaw_approx**2 + pitch_approx**2))
                
                head_pose = {
                    "pitch": float(pitch_approx),
                    "yaw": float(yaw_approx),
                    "roll": float(roll_approx)
                }
                
                # 3. Attention levels thresholding
                if eyes_closed or head_angle > 18.0:
                    attention_level = "Low"
                elif head_angle > 10.0:
                    attention_level = "Medium"
                else:
                    attention_level = "High"
                    
                return {
                    "face_detected": True,
                    "eyes_closed": bool(eyes_closed),
                    "ear": float(ear),
                    "head_angle": float(head_angle),
                    "head_pose": head_pose,
                    "attention_level": attention_level
                }
                
        # Fallback to Haar Cascades if MediaPipe is not initialized or fails
        return fallback_haar_cascade(image, width, height)
            
    except Exception as e:
        # General exception safety check fallback
        try:
            return fallback_haar_cascade(image, width, height)
        except Exception as cascade_err:
            return {"error": f"MediaPipe failed: {str(e)}. Fallback failed: {str(cascade_err)}"}
