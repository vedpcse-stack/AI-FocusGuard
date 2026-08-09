import os
import joblib
import numpy as np
from pathlib import Path
from sklearn.ensemble import RandomForestRegressor

BASE_DIR = Path(__file__).resolve().parent.parent
FOCUS_MODEL_PATH = BASE_DIR / 'models' / 'focus_model.joblib'
PRODUCTIVITY_MODEL_PATH = BASE_DIR / 'models' / 'productivity_model.joblib'

# Ensure models directory exists
os.makedirs(BASE_DIR / 'models', exist_ok=True)

def train_ml_models(data_list):
    """
    Trains Scikit-Learn models using a list of dictionaries with student metrics.
    Expects keys: study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio, focus_score, productivity_score
    """
    if len(data_list) < 30:
        return False, "Not enough data points to train an industry-grade model (need at least 30 samples)."
        
    X = []
    y_focus = []
    y_productivity = []
    
    for sample in data_list:
        X.append([
            float(sample.get('study_time', 0.0)),
            float(sample.get('blink_rate', 0.0)),
            float(sample.get('eye_closure_time', 0.0)),
            float(sample.get('head_angle', 0.0)),
            float(sample.get('alert_count', 0.0)),
            float(sample.get('face_detection_ratio', 100.0)),
        ])
        y_focus.append(float(sample.get('focus_score', 80.0)))
        y_productivity.append(float(sample.get('productivity_score', 80.0)))
        
    X = np.array(X)
    y_focus = np.array(y_focus)
    y_productivity = np.array(y_productivity)
    
    # Train focus model
    focus_model = RandomForestRegressor(n_estimators=10, random_state=42)
    focus_model.fit(X, y_focus)
    joblib.dump(focus_model, FOCUS_MODEL_PATH)
    
    # Train productivity model
    prod_model = RandomForestRegressor(n_estimators=10, random_state=42)
    prod_model.fit(X, y_productivity)
    joblib.dump(prod_model, PRODUCTIVITY_MODEL_PATH)
    
    return True, "Models successfully trained and saved."

def calculate_heuristic_focus(study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio):
    """
    Algorithmic calculation when ML models are not yet trained.
    """
    import random
    score = 100.0
    
    # 1. Impact of face not being detected (sign of student leaving)
    face_miss_percent = max(0.0, 100.0 - face_detection_ratio)
    score -= face_miss_percent * 0.8
    
    # 2. Impact of drowsiness/closed eyes
    if eye_closure_time > 0.5:
        score -= (eye_closure_time - 0.5) * 15
        
    # 3. Impact of Alerts triggered
    score -= alert_count * 6.0
    
    # 4. Continuous impact of head posture (distracted looking away)
    # Scales proportionally so looking slightly away changes the score instantly
    score -= head_angle * 0.5
    
    # 5. Impact of blink rate (normal is 10-20 blinks/min)
    if blink_rate < 4:
        score -= 5.0
    elif blink_rate > 24:
        score -= min(15.0, (blink_rate - 24) * 0.5)
        
    # 6. Micro-fluctuations to simulate real-time cognitive state shifts
    score += random.uniform(-1.5, 1.5)
        
    return float(np.clip(score, 0.0, 100.0))

def calculate_heuristic_productivity(study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio, focus_score):
    """
    Algorithmic calculation for productivity.
    """
    import random
    # Productivity scales with focus score but decreases if session is too long without breaks
    score = focus_score * 0.95
    
    # Over 45 mins (2700s) without break, productivity decreases
    if study_time > 2700:
        overtime_mins = (study_time - 2700) / 60
        score -= min(25.0, overtime_mins * 0.5)
        
    # Frequent alerts decrease productivity
    score -= alert_count * 3.0
    
    # Micro-fluctuations
    score += random.uniform(-1.0, 1.0)
    
    return float(np.clip(score, 0.0, 100.0))

def predict_focus_score(study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio):
    # Try loading ML model
    if os.path.exists(FOCUS_MODEL_PATH):
        try:
            model = joblib.load(FOCUS_MODEL_PATH)
            features = np.array([[study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio]])
            prediction = float(model.predict(features)[0])
            return prediction, "ML Model"
        except Exception:
            pass # Fallback to heuristic
            
    # Fallback
    heuristic = calculate_heuristic_focus(study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio)
    return heuristic, "Heuristic Baseline"

def predict_productivity_score(study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio):
    focus_score, _ = predict_focus_score(study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio)
    
    if os.path.exists(PRODUCTIVITY_MODEL_PATH):
        try:
            model = joblib.load(PRODUCTIVITY_MODEL_PATH)
            features = np.array([[study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio]])
            prediction = float(model.predict(features)[0])
            # Recommended break if productivity falls below 50% or study time > 50 mins
            recommended_break = prediction < 55.0 or study_time > 3000
            return prediction, recommended_break, "ML Model"
        except Exception:
            pass
            
    # Fallback
    heuristic = calculate_heuristic_productivity(study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio, focus_score)
    recommended_break = heuristic < 55.0 or study_time > 3000
    return heuristic, recommended_break, "Heuristic Baseline"

def generate_synthetic_training_data():
    import random
    data = []
    for _ in range(250):
        study_time = random.uniform(300, 7200) # 5 mins to 2 hours
        blink_rate = random.uniform(2.0, 35.0)
        eye_closure_time = random.uniform(0.0, 5.0)
        head_angle = random.uniform(0.5, 30.0)
        alert_count = random.randint(0, 5)
        face_detection_ratio = random.uniform(70.0, 100.0)
        
        # Calculate continuous, realistic focus score
        focus = 100.0
        focus -= (100.0 - face_detection_ratio) * 0.75
        focus -= eye_closure_time * 8.0
        focus -= alert_count * 5.0
        focus -= head_angle * 0.6
        if blink_rate < 5 or blink_rate > 25:
            focus -= 8.0
        focus += random.uniform(-2.0, 2.0)
        focus = np.clip(focus, 10.0, 100.0)
        
        # Calculate continuous, realistic productivity score
        prod = focus * 0.95
        if study_time > 3000:
            prod -= (study_time - 3000) / 120.0
        prod -= alert_count * 2.0
        prod += random.uniform(-1.5, 1.5)
        prod = np.clip(prod, 5.0, 100.0)
        
        data.append({
            'study_time': study_time,
            'blink_rate': blink_rate,
            'eye_closure_time': eye_closure_time,
            'head_angle': head_angle,
            'alert_count': alert_count,
            'face_detection_ratio': face_detection_ratio,
            'focus_score': focus,
            'productivity_score': prod
        })
    return data

# Auto-generate a continuous, high-resolution dataset and train models on server startup if not present
try:
    if not os.path.exists(FOCUS_MODEL_PATH) or not os.path.exists(PRODUCTIVITY_MODEL_PATH):
        print("[FocusGuard AI] Model files not found. Training ML Random Forest Regressors on high-resolution continuous data...")
        synthetic_dataset = generate_synthetic_training_data()
        success, msg = train_ml_models(synthetic_dataset)
        print(f"[FocusGuard AI] Model Initialization: {msg}")
    else:
        print("[FocusGuard AI] ML Random Forest models already exist. Skipping startup training to optimize load time.")
except Exception as err:
    print(f"[FocusGuard AI] Failed to auto-initialize ML models: {err}")
