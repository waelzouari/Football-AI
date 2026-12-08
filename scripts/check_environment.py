#!/usr/bin/env python3
"""Validate the Football-AI Intel macOS environment and CPU backends."""

import argparse
import importlib
import os
import platform
import sys
import time
from pathlib import Path

os.environ.setdefault("ONNXRUNTIME_EXECUTION_PROVIDERS", "[CPUExecutionProvider]")
os.environ.setdefault("NUMBA_THREADING_LAYER", "workqueue")
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
os.environ.setdefault("VECLIB_MAXIMUM_THREADS", "1")

ROOT = Path(__file__).resolve().parents[1]
MODEL = ROOT / "models" / "football-player-detection.pt"


def timed_import(name: str):
    start = time.perf_counter()
    module = importlib.import_module(name)
    print(f"{name:24s} OK  {time.perf_counter() - start:7.3f}s")
    return module


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--full", action="store_true", help="load SigLIP and run YOLO CPU inference")
    args = parser.parse_args()
    print(f"Python:       {sys.version.split()[0]} ({sys.executable})")
    print(f"Platform:     {platform.platform()}")
    print(f"Architecture: {platform.machine()}")

    modules = {"torch": timed_import("torch")}
    torch = modules["torch"]
    torch.backends.mkldnn.enabled = False
    model = None
    if args.full:
        if not MODEL.exists():
            raise FileNotFoundError(f"Missing model: {MODEL}")
        from ultralytics import YOLO
        model = YOLO(MODEL)
        model.fuse()

    for name in (
        "torchvision", "numpy", "cv2", "transformers", "sentencepiece",
        "llvmlite", "numba", "sklearn", "umap",
    ):
        modules[name] = timed_import(name)
    transformers = modules["transformers"]
    if not transformers.is_torch_available():
        raise RuntimeError("Transformers disabled its PyTorch backend")
    from transformers import AutoProcessor, SiglipVisionModel  # noqa: F401
    print("Transformers PyTorch/SigLIP API: OK")

    for name in ("supervision", "sports", "onnxruntime"):
        modules[name] = timed_import(name)
    providers = modules["onnxruntime"].get_available_providers()
    print(f"ONNX Runtime providers: {providers}")
    if "CPUExecutionProvider" not in providers:
        raise RuntimeError("ONNX Runtime CPUExecutionProvider is unavailable")

    import supervision as sv
    from sports.common.team import TeamClassifier
    print(f"ByteTrack API: {'OK' if hasattr(sv, 'ByteTrack') else 'MISSING'}")
    if not hasattr(sv, "ByteTrack"):
        raise RuntimeError("Supervision does not expose ByteTrack")

    if args.full:
        image = modules["numpy"].zeros((320, 320, 3), dtype=modules["numpy"].uint8)
        result = model.predict(image, device="cpu", imgsz=320, verbose=False)[0]
        print(f"YOLO CPU inference: OK ({len(result.boxes)} boxes on blank image)")
        classifier = TeamClassifier(device="cpu", batch_size=2)
        device = next(classifier.features_model.parameters()).device
        print(f"TeamClassifier/SigLIP: OK (device={device})")

    print("Environment validation passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
