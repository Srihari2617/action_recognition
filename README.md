# ActionLens: AI Human Action Recognition Platform

Upload a video and identify the human activity in it using the pretrained
`facebook/timesformer-base-finetuned-k400` model. No training is done; this is pure inference.

```
React (Vite)  ->  Express + MongoDB  ->  FastAPI + TimeSformer
```

React never talks to the Python service. Express handles auth, storage and results.

## Features

- Sign up, log in, JWT-protected routes, profile and password change
- Drag-and-drop MP4 upload with preview, client and server validation, upload/processing status
- Top-5 predictions with confidence scores and a horizontal bar chart
- Dashboard: totals, most frequent action, average processing time, distribution chart, recent analyses
- History with search, pagination, detail view and delete
- Light and dark themes, responsive layout
- Users can only see their own analyses

## Important: what the predictions mean

TimeSformer here is fine-tuned on **Kinetics-400**: 400 fixed action classes (for example "jogging",
"playing basketball", "walking the dog"). Plain "sitting" or "standing" are **not** classes. The model always
picks from its 400 classes, so an unrelated activity is matched to the closest one. Results are model
predictions, not verified facts, and the UI says so. Predictions below 40% confidence are flagged as low confidence.

## Project structure

```
frontend/    React, Vite, Tailwind, Recharts      (port 5173)
backend/     Express, Mongoose, JWT, Multer       (port 5000)
ai-service/  FastAPI, PyTorch, Transformers       (port 8000)
```

## Prerequisites

- Node.js 18+, Python 3.10+, MongoDB (local or Atlas)
- About 2 GB disk for PyTorch plus about 500 MB for the model, downloaded on first start (needs internet once)
- A GPU is optional. On CPU expect roughly 2 to 10 seconds per video.

## Setup

Run each service in its own terminal.

### 1. AI service
```bash
cd ai-service
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt    # CPU-only PyTorch is smaller: see pytorch.org
cp .env.example .env
uvicorn main:app --port 8000
```
The first start downloads the model. Wait for `Model ready` in the log, then check
http://localhost:8000/health (`model_loaded: true`).

**Test inference on its own** (no Express or MongoDB needed):
```bash
python test_inference.py path/to/sample.mp4
```

### 2. Backend
```bash
cd backend
cp .env.example .env     # set JWT_SECRET
npm install
npm run dev
```
Check http://localhost:5000/api/health

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open http://localhost:5173, create an account and upload an MP4.

## Environment variables

| Service | Variable | Purpose |
|---|---|---|
| backend | `PORT`, `MONGODB_URI`, `JWT_SECRET` | server, database, token signing (required) |
| backend | `AI_SERVICE_URL` | FastAPI address, default `http://localhost:8000` |
| backend | `MAX_VIDEO_SIZE` | upload limit in bytes (default 100 MB) |
| backend | `CLIENT_URL` | allowed CORS origin |
| frontend | `VITE_API_URL`, `VITE_MAX_VIDEO_MB` | backend URL, client-side size limit |
| ai-service | `MODEL_NAME`, `MAX_VIDEO_SIZE` | model id, upload limit |

## API reference

All routes except `/auth/*` and `/health` need `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | `{name, email, password}` -> `{token, user}` |
| POST | `/api/auth/login` | `{email, password}` -> `{token, user}` |
| GET | `/api/auth/me` | current user |
| GET / PUT | `/api/users/profile` | PUT accepts `name` and/or `currentPassword` + `newPassword` |
| POST | `/api/videos/analyze` | multipart, field `video` (MP4) -> `{analysis}` |
| GET | `/api/videos?page=&limit=&search=` | paginated history |
| GET / DELETE | `/api/videos/:id` | one analysis / delete it and its file |
| GET | `/api/videos/:id/file` | stream the video (also accepts `?token=`) |
| GET | `/api/dashboard/stats` | totals, distribution, recent |

AI service: `GET /health`, `POST /predict` (multipart field `file`).

## How a request flows

1. React posts the MP4 to `/api/videos/analyze`.
2. Express checks the JWT, file type, size and the MP4 signature, saves the file, creates a `PENDING` record.
3. Status becomes `PROCESSING` and Express forwards the file to FastAPI `/predict`.
4. FastAPI samples 8 frames evenly across the video, applies the model's own processor, runs inference
   in `torch.inference_mode()`, applies softmax and returns the top 5.
5. Express stores the result as `COMPLETED` (or `FAILED` with an error message) and returns it.

Processing is synchronous. `backend/src/services/aiService.js` is the only place that calls the AI service,
so a job queue (BullMQ, for example) can replace it later without changing controllers.

## Design notes and trade-offs

- **Video streaming with `?token=`:** `<video>` tags cannot send an Authorization header, so only the file route
  accepts the JWT as a query parameter. Tokens can appear in server logs and browser history. For production,
  use short-lived signed URLs or cookies.
- **JWT in localStorage:** simple and fine for a project, but exposed to XSS. HttpOnly cookies are safer.
- **Uploads on local disk** (`backend/uploads`). Use S3 or similar for production.
- No rate limiting yet. Add `express-rate-limit` on `/auth` before exposing this publicly.

## Troubleshooting

| Problem | Fix |
|---|---|
| Upload says AI service unavailable | Start the AI service and confirm `AI_SERVICE_URL` |
| `/health` shows `model_loaded: false` | The model is still downloading or loading. Check the AI service log. |
| "video could not be opened" | Re-encode as H.264: `ffmpeg -i in.mov -c:v libx264 out.mp4` |
| 413 error | Raise `MAX_VIDEO_SIZE` in both backend and ai-service, and `VITE_MAX_VIDEO_MB` |
| Backend exits at start | `MONGODB_URI` or `JWT_SECRET` missing, or MongoDB not running |
