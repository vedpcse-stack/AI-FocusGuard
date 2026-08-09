# AI-FocusGuard: Intelligent Student Focus & Drowsiness Monitoring System

AI-FocusGuard is a state-of-the-art, multi-role AI-powered monitoring platform designed to help students track and optimize their cognitive focus and productivity during study sessions. Using real-time computer vision and machine learning, it monitors physical indicators (such as eye closure, blink rates, and head posture) to detect drowsiness or distraction. The system immediately alerts the student, maintains detailed analytics, and synchronizes status updates in real-time with linked parents and mentors via WebSockets.

---

## 🛠️ Tech Stack & System Architecture

AI-FocusGuard is built on a distributed microservice architecture consisting of three primary layers:

```mermaid
graph TD
    subgraph Frontend [React Client (Vite + TailwindCSS)]
        UI[User Dashboards: Student, Parent, Mentor]
        Webcam[Webcam Capture Utility]
        WS_Client[Socket.io Client]
    end

    subgraph Backend [Express Server (Node.js + Socket.IO)]
        API[Express REST API]
        WS_Server[Socket.io Server]
        DB[(MongoDB Database)]
    end

    subgraph AI_Service [Django AI Service]
        CV[OpenCV + MediaPipe Face Landmarker]
        ML[Random Forest Regressors / Heuristics]
    end

    %% Flow connections
    Webcam -->|Base64 Image Frame| API
    API -->|Forward Image| CV
    CV -->|Extract: Blinks, Eye Closure, Head Pose| ML
    ML -->|Predict: Focus & Productivity Scores| API
    API -->|Save Session Logs & Update DB| DB
    API -->|Real-Time Broadcast| WS_Server
    WS_Server -->|Live Status / Sleep Alerts| WS_Client
```

### 1. Frontend (Client-side)
*   **Framework**: React (Vite-based boilerplate)
*   **Styling**: TailwindCSS & Vanilla CSS
*   **State & Authentication**: Context API (`AuthContext`, `ThemeContext`)
*   **Real-time Communication**: Socket.io Client for receiving warnings and notifications.

### 2. Backend (Server-side)
*   **Runtime & Server**: Node.js & Express.js
*   **Database**: MongoDB (Object modeling via Mongoose)
*   **Real-time Protocol**: Socket.IO for live dashboard synchronization and instant drowsiness push notifications.
*   **Security**: JSON Web Token (JWT) authentication middleware.

### 3. AI Service (Computer Vision & ML)
*   **Framework**: Django REST Framework (DRF)
*   **Computer Vision**: Google MediaPipe (Face Landmarker task file) with a fallback to OpenCV Haar Cascades for face/eye detection.
*   **Machine Learning**: Scikit-Learn (Random Forest Regressors) saved and loaded via `joblib`.
*   **Adaptive Training**: Automatically generates synthetic high-resolution training data on startup and continually retrains models as students complete sessions.

---

## 📂 Project Directory Structure & File Map

Here is the directory structure of the repository, including descriptions of the role of each file:

```text
AI-FocusGuard/
│
├── Code Flow/                       # Diagrams & flow documents
│   ├── 1_AuthContext_jsx.txt        # Detailed auth pipeline flow
│   └── 2_DashBoardLayout_jsx.txt    # Navigation & notification layout flow
│
├── ai-service/                      # Python Django AI Microservice
│   ├── ai_app/
│   │   ├── cv_engine.py             # Computer Vision engine (MediaPipe, face/eye landmarks)
│   │   ├── ml_engine.py             # Machine learning estimators (Random Forest/Heuristics)
│   │   ├── urls.py                  # AI service routing
│   │   └── views.py                 # DRF views (detect-sleep, predict-focus, predict-productivity)
│   ├── ai_project/                  # Django project configurations (settings, urls)
│   ├── models/                      # Saved .joblib model files & Face Landmarker assets
│   ├── requirements.txt             # Python dependencies
│   ├── manage.py                    # Django administration script
│   └── db.sqlite3                   # Internal AI SQLite database (configuration cache)
│
├── backend/                         # Node.js + Express.js API & Socket Gateway
│   ├── config/
│   │   └── db.js                    # MongoDB Atlas connection helper
│   ├── middleware/
│   │   └── auth.js                  # JWT authorization middleware
│   ├── models/                      # Mongoose Database schemas
│   │   ├── user.js                  # User profile schema (Student/Parent/Mentor)
│   │   ├── session.js               # Study session log schema (individual session snapshots)
│   │   ├── goal.js                  # Student learning and focus time goals
│   │   ├── report.js                # Aggregated daily focus reports
│   │   ├── leaderboard.js           # Student ranking and study hours leaderboard
│   │   ├── settings.js              # User-specific application preferences
│   │   ├── notification.js          # In-app alarm and warning logs
│   │   └── linkRequest.js           # Parent/Mentor student linkage tracking schema
│   ├── scripts/                     # Utility scripts
│   ├── server.js                    # Primary entry point & controller of Express + Socket.IO API
│   └── package.json                 # Node dependencies
│
└── frontend/                        # React.js SPA Frontend
    ├── public/                      # Static assets
    ├── src/
    │   ├── assets/                  # CSS, Icons, Fonts
    │   ├── context/
    │   │   ├── AuthContext.jsx      # Global Authentication state and Axios interceptors
    │   │   └── ThemeContext.jsx     # Dark/Light/Custom system theme preferences
    │   ├── components/
    │   │   └── DashboardLayout.jsx  # Primary app shell containing the Navbar and Sidebar
    │   ├── pages/                   # Main page layouts
    │   │   ├── LandingPage.jsx      # Welcome marketing page
    │   │   ├── Login.jsx            # User authentication screen (Login)
    │   │   ├── Register.jsx         # User registration screen (Register)
    │   │   ├── StudentDashboard.jsx # Dashboard for student metrics, history, and study launcher
    │   │   ├── LiveStudy.jsx        # Webcam interface tracking eye & posture activity
    │   │   ├── Analytics.jsx        # Interactive graphs, charts, and metric breakdown
    │   │   ├── Leaderboard.jsx      # Competitive leaderboard with study hour rankings and badges
    │   │   ├── ParentDashboard.jsx  # Parent monitoring panel with real-time student activity feed
    │   │   ├── MentorDashboard.jsx  # Mentor monitoring panel with student rosters and analysis
    │   │   ├── Profile.jsx          # Profile details page
    │   │   └── Settings.jsx         # Alarm volume, duration, and preferences settings
    │   ├── App.css                  # Core component styles
    │   ├── App.jsx                  # Main application routes & Protected Routes declarations
    │   └── main.jsx                 # Vite startup script
    ├── vite.config.js               # Vite configurations
    └── package.json                 # Frontend dependencies
```

---

## 🔄 Core Core System Flows

### 1. Authentication Flow
1. **Initial Mount**: `AuthContext.jsx` boots, checks `localStorage` for a JWT. If found, sets authorization headers and loads user profile (`GET /api/auth/profile`).
2. **Registration / Login**: User registers/logins through the UI. The backend (`backend/server.js`) signs a JWT token valid for 30 days.
3. **Response Cache**: Client stores token and role in `localStorage` and redirects user to their role-specific dashboard.
4. **Token Expiry (401 Response)**: Axios interceptors in `AuthContext` intercept unauthorized errors, clear local state, and push the client to `/login`.

### 2. Live Study Session Tracking (The Heart of FocusGuard)

```text
[Webcam Interface (LiveStudy.jsx)]
          │ (Captures canvas frame every ~200ms)
          ▼
[Express Server (server.js: /api/sessions/log)]
          │ (Forwards base64 image data)
          ▼
[Django AI Service (views.py: /detect-sleep/)]
    ├─► [cv_engine.py] ──► Decodes image and processes landmark extraction
    │                      using Google MediaPipe. Detects EAR (Eye Aspect Ratio),
    │                      blinks, head pitch/yaw/roll.
    │
    └─► [ml_engine.py] ──► Infers Focus & Productivity Score (ML Model or Heuristic).
          │
          ▼
[Express Server (server.js)]
    ├─► Saves timestamped logs to MongoDB Session
    ├─► Checks drowsiness thresholds (if eyes closed >= 2s, triggers sleep alert)
    ├─► Emits Live Status Update via Socket.IO room (`student_[studentId]`)
    │
    ▼
[Dashboards]
    ├─► Student receives immediate audio/visual alert on LiveStudy page.
    └─► Parents & Mentors receive instant WebSockets notification on their panels.
```

---

## 📡 API Endpoints Directory

### 🟢 Node.js Express Backend
| Method | Endpoint | Protection | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | Registers a new user and sets up default configurations. |
| **POST** | `/api/auth/login` | Public | Validates login and returns JWT with user profile details. |
| **GET** | `/api/auth/profile` | JWT Auth | Retrieves authenticated user context. |
| **GET** | `/api/sessions` | JWT Auth | Fetches the student's 20 most recent study sessions. |
| **POST** | `/api/sessions/start`| JWT Auth | Starts a new study session in the database. |
| **POST** | `/api/sessions/log` | JWT Auth | Receives base64 frames, calls AI server, saves logs, emits socket alerts. |
| **POST** | `/api/sessions/end` | JWT Auth | Computes aggregates, updates daily reports, leaderboard, and goals. |
| **GET** | `/api/leaderboard` | JWT Auth | Fetches top 10 students ranked by study hours. |
| **GET** | `/api/notifications`| JWT Auth | Gets student notification/alert logs. |
| **GET** | `/api/goals` | JWT Auth | Gets focus/study target goals. |
| **POST**| `/api/parent/link` | Parent Only | Sends a linking request from parent to a student email. |
| **POST**| `/api/mentor/link` | Mentor Only | Sends a linking request from mentor to a student email. |
| **GET** | `/api/reports/student/:studentId` | JWT Auth (Linked) | Aggregated daily reports, warnings, goals, and sessions for dashboard charts. |

### 🔵 Django AI Service
| Method | Endpoint | Input Parameters | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/detect-sleep/` | `image` (base64) | Uses MediaPipe to calculate facial landmarks, EAR, and head angles. |
| **POST** | `/predict-focus/` | `study_time`, `blink_rate`, `eye_closure_time`, `head_angle`, `alert_count`, `face_detection_ratio` | Predicts focus score using ML Random Forest model (Heuristic fallback). |
| **POST** | `/predict-productivity/` | Same parameters | Predicts productivity score and outputs recommended break recommendation. |
| **POST** | `/train-model/` | `data` (JSON array of metrics) | Retrains the Random Forest Regressors based on session history. |

---

## 🧠 AI Tracking & Prediction Logic (How it works under the hood)

### 🎥 Eye Aspect Ratio (EAR) & Blink Tracking
The CV engine uses **Google MediaPipe Face Landmarker** to identify 3D eye coordinates. 
*   **EAR Calculation**: The distance between vertical eyelids is divided by the horizontal eyelid width.
    $$\text{EAR} = \frac{\|p_2 - p_6\| + \|p_3 - p_5\|}{2 \cdot \|p_1 - p_4\|}$$
*   **Drowsiness**: If the EAR remains below `0.2` for more than `2.0 seconds`, the view triggers a drowsiness event.
*   **Blink Count**: A blink is registered when the EAR falls below a threshold and then climbs back up.

### 📐 Head Posture & Distraction (Yaw, Pitch, Roll)
The rotation matrix of the head is calculated from the landmarks of the nose, chin, eyes, and mouth corners. If the student turns their head away (yaw or pitch angle exceeds `20 degrees`), it represents distraction, reducing focus score.

### 🌲 Focus & Productivity Models
The system uses Scikit-Learn **RandomForestRegressor** models.
*   **Features Used**: `[study_time, blink_rate, eye_closure_time, head_angle, alert_count, face_detection_ratio]`
*   **Heuristic Fallback**: If the models are not yet trained, the system implements linear algorithms:
    *   **Focus** starts at `100.0` and decreases based on:
        *   Time face is missing (`-0.8` per %)
        *   Eye closure duration (`-15.0` per second)
        *   Alerts triggered (`-6.0` per alert)
        *   Head angle deviation (`-0.5` per degree)
    *   **Productivity** scales with Focus but drops over time if a study session lasts longer than 45 minutes without breaks.

---

## 🚀 How to Run the Project Locally

Follow these instructions to start the services in your development environment:

### Prerequisites
*   Node.js (v16+)
*   Python (v3.10+)
*   MongoDB Instance (Local database or cloud Atlas cluster)

---

### Step 1: Set Up Environment Variables

#### Backend Configuration
Create a `.env` file in the `/backend` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
DJANGO_URL=http://127.0.0.1:8000
NODE_ENV=development
```

---

### Step 2: Start the Django AI Service
1. Navigate to `/ai-service`:
   ```bash
   cd ai-service
   ```
2. Create and activate a python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On MacOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run Django migrations and start the server:
   ```bash
   python manage.py migrate
   python manage.py runserver 127.0.0.1:8000
   ```
*(Note: On first startup, the service automatically downloads Google's `face_landmarker.task` file into `/ai-service/models` and fits the Random Forest models).*

---

### Step 3: Start the Backend Server
1. Navigate to `/backend`:
   ```bash
   cd ../backend
   ```
2. Install package dependencies:
   ```bash
   npm install
   ```
3. Start the node express gateway:
   ```bash
   npm run dev
   ```

---

### Step 4: Start the Frontend Application
1. Navigate to `/frontend`:
   ```bash
   cd ../frontend
   ```
2. Install package dependencies:
   ```bash
   npm install
   ```
3. Boot the development dev-server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`. You can register as a student, start a live study session, and watch the AI dashboard update in real-time!
#   - A I - F o c u s G u a r d  
 #   A I - F o c u s G u a r d  
 #   A I - F o c u s G u a r d  
 