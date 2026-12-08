# Football-AI

Football-AI is an offline computer-vision analysis of `121364_0.mp4` and a static match-intelligence web platform. The clip contains 750 frames at 1920 × 1080, 25 FPS and 30 seconds. The website reads real exported assets; it never runs inference.

## Run the web platform

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://localhost:8000/web/>. This local server exposes files below the project root and must not be used as a public production server.

Pages: Dashboard, Computer Vision, Advanced Analytics, Player Analytics, Team Analytics, Heatmaps, AI Pipeline and About Project. The frontend uses HTML5, CSS3, vanilla JavaScript, native video, Fetch API, Chart.js and Lucide Icons. No npm install or build is required. Chart.js and Lucide load from jsDelivr, so those enhancements require network access unless local copies are supplied.

The Dashboard is a synchronized tactical replay workspace. The original H.264 video is the master clock for seven muted analytical videos. Play, pause, seek, ±5 seconds, restart and playback-rate changes are propagated by `web/assets/js/video-sync.js`; drift greater than 120 ms is corrected against the master timeline. A performance mode can suspend the two heaviest right-side secondary renders on slower Intel hardware.

## Architecture

```text
notebooks/                     validated six-stage Colab pipeline
src/                           safe configuration and asset validation
models/                        local model files
data/                          basic JSON exports
data/advanced/                 advanced JSON exports
videos/original/               source footage
videos/generated/              nine basic result videos
videos/generated/advanced/     ten advanced result videos
videos/web/                    validated H.264 browser derivatives
heatmaps/                      generated PNG heatmaps
images/                        ball trajectory image
web/                           static analytics application
```

Run the non-inference inventory check with `python3 main.py`.

## Offline AI pipeline

The validated reference is `notebooks/football_ai_.ipynb`. Its final workflow has six stages: environment/model setup, unified GPU pipeline, basic video rendering, statistics/heatmaps/data export, advanced analytics, and advanced video rendering. Do not automatically rerun it: processing is expensive and was validated on an NVIDIA Tesla T4.

Verified notebook configuration:

- Player detection: `football-players-detection-3zvbc/11`
- Field keypoints: `football-field-detection-f07vi/14`
- Team embeddings: `google/siglip-base-patch16-224`
- Detection confidence: `0.3`
- Keypoint confidence: `0.5`
- NMS threshold: `0.5`

The notebook remains the source of truth for algorithms, formulas and coordinate conventions. `src/` deliberately does not replace it with an unvalidated reimplementation.

## Environment and secrets

```bash
conda env create -f environment.yml
conda activate Football-AI
python scripts/check_environment.py
```

Copy `.env.example` to `.env` and set `ROBOFLOW_API_KEY` and `HUGGINGFACE_TOKEN` only when running inference. Never commit keys.

## Asset placement and codecs

Large models and videos are ignored by Git. Obtain them from the project owner or original Colab export and place them at the exact paths above. All 20 expected videos are present. The 19 original generated renders use MPEG-4 Part 2; validated H.264 browser copies live under `videos/web/` and are used throughout the frontend. Recreate them without overwriting originals with:

```bash
scripts/convert_web_videos.sh
```

The JSON reports 38 heatmaps. This workspace contains 36: the ball map, both team maps and 33 player maps. `heatmaps/player_13.png` and `heatmaps/player_28.png` are missing; the UI shows unavailable states for those two files.

## Interpretation and limitations

- Teams are labeled only **Blue Team** and **Pink Team**.
- Tracking IDs are anonymous, not real-world identities.
- Missing values remain unavailable; they are not replaced with invented zeros.
- Advanced ball coverage includes short-gap interpolation.
- Movement metrics use projected, smoothed positions.
- Possession, passing and goal assignments are estimated and unverified.
- Pass-alternative scores are geometric heuristics, not success probabilities.
- Independently normalized heatmaps show relative activity only.
- Ball detections, identity continuity, keypoints and homography are imperfect.
