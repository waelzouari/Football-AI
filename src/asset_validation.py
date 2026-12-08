"""Validate exported assets without loading AI models or running inference."""
import json
from pathlib import Path
from .config import ADVANCED_DATA_FILES, ADVANCED_VIDEOS, BASIC_VIDEOS, DATA_FILES, NOTEBOOK, PROJECT_ROOT, WEB_VIDEO_DIR

def expected_paths() -> list[Path]:
    paths = [NOTEBOOK, PROJECT_ROOT / "videos/original/121364_0.mp4"]
    paths += [PROJECT_ROOT / "videos/generated" / name for name in BASIC_VIDEOS]
    paths += [PROJECT_ROOT / "videos/generated/advanced" / name for name in ADVANCED_VIDEOS]
    paths += [PROJECT_ROOT / "data" / name for name in DATA_FILES]
    paths += [PROJECT_ROOT / "data/advanced" / name for name in ADVANCED_DATA_FILES]
    paths += [WEB_VIDEO_DIR / name for name in BASIC_VIDEOS]
    paths += [WEB_VIDEO_DIR / "advanced" / name for name in ADVANCED_VIDEOS]
    return paths

def main() -> int:
    paths = expected_paths()
    missing = [path for path in paths if not path.is_file()]
    malformed = []
    for path in paths:
        if path.suffix == ".json" and path.is_file():
            try:
                with path.open(encoding="utf-8") as handle:
                    json.load(handle)
            except (OSError, json.JSONDecodeError) as exc:
                malformed.append((path, str(exc)))
    print(f"Expected assets: {len(paths)}")
    print(f"Present assets:  {len(paths) - len(missing)}")
    for path in missing:
        print(f"MISSING: {path.relative_to(PROJECT_ROOT)}")
    for path, error in malformed:
        print(f"INVALID: {path.relative_to(PROJECT_ROOT)} ({error})")
    heatmaps = list((PROJECT_ROOT / "heatmaps").glob("*.png"))
    print(f"Heatmap PNGs:   {len(heatmaps)} (analytics expect 38)")
    print("Inference was not run. Use the preserved notebook for the GPU pipeline.")
    return 1 if missing or malformed else 0
