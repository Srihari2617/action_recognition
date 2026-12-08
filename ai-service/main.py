"""FastAPI service: receives a video, runs TimeSformer, returns top-5 predictions."""
import logging
import os
import tempfile
import time
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile

load_dotenv()

from model import ActionRecognizer  # noqa: E402  (after load_dotenv)
from video_processor import VideoError, extract_frames  # noqa: E402

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("ai-service")

MODEL_NAME = os.getenv("MODEL_NAME", "facebook/timesformer-base-finetuned-k400")
MAX_VIDEO_SIZE = int(os.getenv("MAX_VIDEO_SIZE", 100 * 1024 * 1024))
ALLOWED_EXTENSIONS = {".mp4"}


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Loaded once here, not per request
    app.state.recognizer = ActionRecognizer(MODEL_NAME)
    yield


app = FastAPI(title="Action Recognition AI Service", version="1.0.0", lifespan=lifespan)


@app.get("/health")
def health():
    recognizer = getattr(app.state, "recognizer", None)
    return {
        "status": "ok" if recognizer else "loading",
        "model_name": MODEL_NAME,
        "model_loaded": recognizer is not None,
        "device": str(recognizer.device) if recognizer else None,
    }


@app.post("/predict")
def predict(file: UploadFile = File(...)):
    # Plain `def` so FastAPI runs this in a worker thread and the event loop stays free.
    recognizer = getattr(app.state, "recognizer", None)
    if recognizer is None:
        raise HTTPException(status_code=503, detail="Model is not loaded yet")

    extension = os.path.splitext(file.filename or "")[1].lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Unsupported file type. Only MP4 videos are accepted.")

    started = time.perf_counter()
    tmp_path = None
    try:
        # OpenCV needs a real file path, so stream the upload to disk in chunks
        with tempfile.NamedTemporaryFile(suffix=extension, delete=False) as tmp:
            tmp_path = tmp.name
            size = 0
            while chunk := file.file.read(1024 * 1024):
                size += len(chunk)
                if size > MAX_VIDEO_SIZE:
                    raise HTTPException(status_code=413, detail="Video exceeds the maximum allowed size.")
                tmp.write(chunk)
        if size == 0:
            raise HTTPException(status_code=400, detail="The uploaded file is empty.")

        frames, info = extract_frames(tmp_path, num_frames=recognizer.num_frames)
        predictions = recognizer.predict(frames, top_k=5)

        return {
            "predictions": predictions,
            "processing_time": round(time.perf_counter() - started, 2),
            "duration": info["duration"],
            "video_info": info,
            "model": MODEL_NAME,
        }
    except VideoError as err:
        raise HTTPException(status_code=err.status_code, detail=err.message)
    except HTTPException:
        raise
    except Exception:
        logger.exception("Inference failed")
        raise HTTPException(status_code=500, detail="Inference failed unexpectedly. Check the AI service logs.")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)
