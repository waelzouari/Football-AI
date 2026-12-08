"""Paths and verified model configuration from the final notebook."""
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
NOTEBOOK = PROJECT_ROOT / "notebooks" / "football_ai_.ipynb"
PLAYER_DETECTION_MODEL_ID = "football-players-detection-3zvbc/11"
FIELD_DETECTION_MODEL_ID = "football-field-detection-f07vi/14"
SIGLIP_MODEL_ID = "google/siglip-base-patch16-224"
DETECTION_CONFIDENCE = 0.3
KEYPOINT_CONFIDENCE = 0.5
NMS_THRESHOLD = 0.5
BASIC_VIDEOS = ("player_detection.mp4","player_tracking.mp4","team_classification.mp4","ball_tracking.mp4","field_detection.mp4","homography.mp4","radar.mp4","voronoi.mp4","pitch_control.mp4")
ADVANCED_VIDEOS = ("ball_trajectory.mp4","direction.mp4","speed.mp4","distance.mp4","speed_distance_all.mp4","speed_distance_spotlight.mp4","goal_shading.mp4","pass_network.mp4","pass_alternatives.mp4","pass_complete.mp4")
DATA_FILES = ("metadata.json","tracking.json","ball_tracking.json","pitch_positions.json","player_stats.json","team_stats.json","match_stats.json")
ADVANCED_DATA_FILES = ("movement_frames.json","movement_summary.json","ball_trajectory.json","possession.json","pass_events.json","pass_network.json","pass_alternatives.json","goal_assignments.json","advanced_summary.json","advanced_videos.json")
WEB_VIDEO_DIR = PROJECT_ROOT / "videos" / "web"
