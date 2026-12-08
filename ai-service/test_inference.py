"""Run TimeSformer on a local video, independent of Express and MongoDB.

    python test_inference.py path/to/video.mp4
"""
import sys
import time

from model import ActionRecognizer
from video_processor import extract_frames

if len(sys.argv) != 2:
    sys.exit("Usage: python test_inference.py <video.mp4>")

recognizer = ActionRecognizer("facebook/timesformer-base-finetuned-k400")
frames, info = extract_frames(sys.argv[1], num_frames=recognizer.num_frames)
print("Video info:", info)

start = time.perf_counter()
predictions = recognizer.predict(frames, top_k=5)
print(f"Inference time: {time.perf_counter() - start:.2f}s on {recognizer.device}\n")
for p in predictions:
    print(f"{p['confidence'] * 100:6.2f}%  {p['action']}")
