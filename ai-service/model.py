"""TimeSformer model wrapper. The model is loaded once at application start."""
import logging

import torch
from transformers import AutoImageProcessor, TimesformerForVideoClassification

logger = logging.getLogger("ai-service")


class ActionRecognizer:
    def __init__(self, model_name: str):
        self.model_name = model_name
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        logger.info("Loading %s on %s", model_name, self.device)

        # The processor holds the exact resize / crop / normalise settings the model was trained with
        self.processor = AutoImageProcessor.from_pretrained(model_name)
        self.model = TimesformerForVideoClassification.from_pretrained(model_name)
        self.model.to(self.device).eval()

        # 8 for facebook/timesformer-base-finetuned-k400. Read from config, never hardcode.
        self.num_frames = self.model.config.num_frames
        self.id2label = self.model.config.id2label
        logger.info("Model ready: %d classes, %d frames per clip", len(self.id2label), self.num_frames)

    def predict(self, frames: list, top_k: int = 5) -> list[dict]:
        """frames: list of `num_frames` RGB uint8 arrays (H, W, 3)."""
        inputs = self.processor(frames, return_tensors="pt")
        inputs = {k: v.to(self.device) for k, v in inputs.items()}

        with torch.inference_mode():
            logits = self.model(**inputs).logits

        probabilities = torch.softmax(logits, dim=-1)[0]
        scores, indices = torch.topk(probabilities, k=top_k)

        results = []
        for score, idx in zip(scores.tolist(), indices.tolist()):
            label = self.id2label[idx]
            results.append({"action": label[:1].upper() + label[1:], "confidence": round(score, 4)})
        return results
