"""Video validation and frame extraction (OpenCV).

TimeSformer expects a fixed number of frames (8 for the base K400 model)
sampled across the whole clip. We split the video into `num_frames` equal
segments and take the frame at the centre of each segment, so the model
sees the complete action instead of just the first second.
"""
import cv2
import numpy as np


class VideoError(Exception):
    """A problem with the uploaded video that the user can understand."""

    def __init__(self, message: str, status_code: int = 422):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _sample_indices(total_frames: int, num_frames: int) -> np.ndarray:
    # Centre of each of `num_frames` equal segments
    return ((np.arange(num_frames) + 0.5) * total_frames / num_frames).astype(int)


def _count_frames(path: str) -> int:
    """Count frames by decoding. Used only when container metadata is wrong."""
    cap = cv2.VideoCapture(path)
    count = 0
    while cap.grab():
        count += 1
    cap.release()
    return count


def _read_indices(path: str, indices: np.ndarray) -> list:
    """Read only the requested frames. grab() skips the rest without full decoding."""
    wanted = set(int(i) for i in indices)
    last = max(wanted)
    cap = cv2.VideoCapture(path)
    frames, position = [], 0
    while position <= last and cap.grab():
        if position in wanted:
            ok, frame = cap.retrieve()
            if ok:
                frames.append(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))  # model expects RGB
        position += 1
    cap.release()
    return frames


def extract_frames(path: str, num_frames: int = 8, min_duration: float = 0.5):
    """Return (frames, info). Raises VideoError for unusable videos."""
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        cap.release()
        raise VideoError("The video could not be opened. The file may be corrupted or use an unsupported codec.")

    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    fps = float(cap.get(cv2.CAP_PROP_FPS) or 0)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
    cap.release()

    # Some containers report no frame count or fps; fall back to counting.
    if total <= 0:
        total = _count_frames(path)
    if total <= 0:
        raise VideoError("No readable video frames were found in this file.")
    if fps <= 0 or fps > 1000:
        fps = 30.0  # assumption used only for the duration estimate

    if total < num_frames:
        raise VideoError(f"The video is too short. At least {num_frames} frames are required, but it has {total}.")

    frames = _read_indices(path, _sample_indices(total, num_frames))

    # Metadata can overstate the frame count. Re-count and retry once.
    if len(frames) < num_frames:
        total = _count_frames(path)
        if total < num_frames:
            raise VideoError("The video is too short or could not be fully decoded.")
        frames = _read_indices(path, _sample_indices(total, num_frames))
        if len(frames) < num_frames:
            raise VideoError("The video could not be decoded reliably. Try re-encoding it as H.264 MP4.")

    duration = total / fps
    if duration < min_duration:
        raise VideoError(f"The video is too short ({duration:.2f}s). Please upload a clip of at least {min_duration}s.")

    return frames, {
        "duration": round(duration, 2),
        "fps": round(fps, 2),
        "total_frames": total,
        "width": width,
        "height": height,
    }
