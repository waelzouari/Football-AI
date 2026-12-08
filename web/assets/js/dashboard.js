import {
    getJSON,
    format,
    teamName,
    VIDEO_BASE_URL
} from './app.js?v=20261208-logo';
import { VideoSyncController } from './video-sync.js';

const page = document.querySelector('#page-content');

const panel = (id, title, media, details, extra = '') => `
    <article class="analysis-panel ${extra}" data-panel="${id}">

        <header class="panel-head">

            <span class="panel-title">${title}</span>

            <span class="panel-actions">

                <a class="detail-link" href="${details}">
                    View details
                </a>

                <button class="expand-panel" aria-label="Expand ${title}">
                    <i data-lucide="maximize-2"></i>
                </button>

            </span>

        </header>

        <div class="panel-media">
            ${media}
        </div>

        <div class="panel-unavailable">
            Media unavailable
        </div>

    </article>
`;

const video = (id, src, master = false) => `
    <video
        id="${id}"
        ${master ? '' : 'muted'}
        playsinline
        preload="metadata"
        disablepictureinpicture
        tabindex="-1"
        src="${src}">
    </video>
`;

page.innerHTML = `
    <div id="dashboard-loading" class="empty">
        Loading tactical workspace…
    </div>
`;

try {

    const [
        match,
        teams,
        advanced,
        tracking,
        ball,
        possession,
        passes,
        alternatives
    ] = await Promise.all([
        getJSON('data/match_stats.json'),
        getJSON('data/team_stats.json'),
        getJSON('data/advanced/advanced_summary.json'),
        getJSON('data/tracking.json'),
        getJSON('data/advanced/ball_trajectory.json'),
        getJSON('data/advanced/possession.json'),
        getJSON('data/advanced/pass_events.json'),
        getJSON('data/advanced/pass_alternatives.json')
    ]);

    const kpis = [
        [
            'Ball coverage',
            format(advanced.ball_coverage_percentage, 1, '%'),
            ''
        ],
        [
            'Tracked IDs',
            format(match.total_tracked_player_ids),
            ''
        ],
        [
            'Estimated passes',
            format(advanced.estimated_completed_passes),
            ''
        ],
        [
            'Analyzed frames',
            format(match.total_frames),
            ''
        ],
        [
            'Blue control',
            format(teams[0].spatial_control_percentage, 1, '%'),
            'blue'
        ],
        [
            'Pink control',
            format(teams[1].spatial_control_percentage, 1, '%'),
            'pink'
        ],
        [
            'Possession coverage',
            format(advanced.possession_coverage_percentage, 1, '%'),
            ''
        ],
        [
            'Homography',
            format(match.homography_success_percentage, 1, '%'),
            ''
        ]
    ];

    page.innerHTML = `

        <div class="dashboard-scroll-region">

            <header class="tactical-head">

                <div style="display:flex;align-items:center;gap:8px">

                    <button id="sidebar-toggle" class="dashboard-toggle">
                        Collapse sidebar
                    </button>

                    <h2>Football-AI — Tactical Analysis</h2>

                </div>

                <div class="matchup">

                    <span class="blue">Blue Team</span>

                    <span style="color:var(--muted)">vs</span>

                    <span class="pink">Pink Team</span>

                </div>

                <div class="replay-label">
                    Analysis Replay · 121364_0.mp4
                </div>

            </header>


            <section class="kpi-strip">

                ${
                    kpis.map(([label, value, color]) => `
                        <div class="compact-kpi">

                            <span>${label} · full clip</span>

                            <strong class="${color}">
                                ${value}
                            </strong>

                        </div>
                    `).join('')
                }

            </section>


            <section class="event-strip">

                <strong>Replay status</strong>

                <div class="event-items">

                    <span>
                        Frame <b id="current-frame">0</b>
                    </span>

                    <span>
                        Visible IDs <b id="visible-count">—</b>
                    </span>

                    <span>
                        Possession <b id="possession-state">Unknown</b>
                    </span>

                    <span>
                        Ball <b id="ball-state">—</b>
                    </span>

                    <span>
                        Passes so far <b id="pass-count">0</b>
                    </span>

                    <span id="event-message">Ready</span>

                </div>

            </section>


            <section class="tactical-grid">

                <div class="tactical-column">

                    ${
                        panel(
                            'trajectory',
                            'Ball trajectory',
                            video(
                                'trajectory-video',
                                `${VIDEO_BASE_URL}/web/advanced/ball_trajectory.mp4`
                            ),
                            'advanced-analytics.html?analysis=ball_trajectory'
                        )
                    }

                    ${
                        panel(
                            'network',
                            'Pass network',
                            video(
                                'network-video',
                                `${VIDEO_BASE_URL}/web/advanced/pass_network.mp4`
                            ),
                            'advanced-analytics.html?analysis=pass_network'
                        )
                    }

                    ${
                        panel(
                            'blue-heatmap',
                            'Blue Team heatmap',
                            '<img loading="lazy" src="../heatmaps/team_0.png" alt="Blue Team heatmap">',
                            'heatmaps.html?team=0',
                            'heatmap-panel'
                        )
                    }

                </div>


                <div class="center-column">

                    ${
                        panel(
                            'main',
                            'Team classification',
                            video(
                                'main-video',
                                `${VIDEO_BASE_URL}/web/team_classification.mp4`
                            ),
                            'computer-vision.html?analysis=team_classification',
                            'main-panel'
                        )
                    }

                    <div class="bottom-views">

                        ${
                            panel(
                                'original',
                                'Original match',
                                video(
                                    'master-video',
                                    `${VIDEO_BASE_URL}/original/121364_0.mp4`,
                                    true
                                ),
                                'computer-vision.html'
                            )
                        }

                        ${
                            panel(
                                'radar',
                                'Radar view',
                                video(
                                    'radar-video',
                                    `${VIDEO_BASE_URL}/web/radar.mp4`
                                ),
                                'computer-vision.html?analysis=radar'
                            )
                        }

                        ${
                            panel(
                                'control',
                                'Pitch control',
                                video(
                                    'control-video',
                                    `${VIDEO_BASE_URL}/web/pitch_control.mp4`
                                ),
                                'computer-vision.html?analysis=pitch_control'
                            )
                        }

                    </div>

                </div>


                <div class="tactical-column">

                    ${
                        panel(
                            'alternatives',
                            'Pass alternatives',
                            video(
                                'alternatives-video',
                                `${VIDEO_BASE_URL}/web/advanced/pass_alternatives.mp4`
                            ),
                            'advanced-analytics.html?analysis=pass_alternatives'
                        )
                    }

                    ${
                        panel(
                            'movement',
                            'Speed and distance',
                            video(
                                'movement-video',
                                `${VIDEO_BASE_URL}/web/advanced/speed_distance_all.mp4`
                            ),
                            'advanced-analytics.html?analysis=speed_distance_all'
                        )
                    }

                    ${
                        panel(
                            'pink-heatmap',
                            'Pink Team heatmap',
                            '<img loading="lazy" src="../heatmaps/team_1.png" alt="Pink Team heatmap">',
                            'heatmaps.html?team=1',
                            'heatmap-panel'
                        )
                    }

                </div>

            </section>

        </div>


        <section
            class="sync-controls"
            aria-label="Synchronized playback controls">

            <button
                class="control-icon"
                id="play-toggle"
                aria-label="Play">

                <i data-lucide="play"></i>

            </button>

            <button
                class="control-icon"
                id="restart"
                aria-label="Restart">

                <i data-lucide="rotate-ccw"></i>

            </button>

            <button
                class="control-icon"
                id="back-five"
                aria-label="Back five seconds">

                <i data-lucide="rewind"></i>

            </button>

            <button
                class="control-icon"
                id="forward-five"
                aria-label="Forward five seconds">

                <i data-lucide="fast-forward"></i>

            </button>

            <input
                class="timeline"
                id="timeline"
                type="range"
                min="0"
                max="30"
                step="0.01"
                value="0"
                aria-label="Replay timeline">

            <span class="time-readout">

                <span id="current-time">00:00.00</span> /
                <span id="duration">00:30.00</span>

            </span>

            <select
                class="speed-select"
                id="playback-rate"
                aria-label="Playback speed">

                <option value="0.25">0.25×</option>
                <option value="0.5">0.5×</option>
                <option value="1" selected>1×</option>
                <option value="1.5">1.5×</option>
                <option value="2">2×</option>

            </select>

            <button
                class="control-icon"
                id="mute-toggle"
                aria-label="Mute original audio">

                <i data-lucide="volume-2"></i>

            </button>

            <button
                class="control-icon"
                id="fullscreen"
                aria-label="Fullscreen dashboard">

                <i data-lucide="maximize"></i>

            </button>

            <button
                class="dashboard-toggle"
                id="performance-mode">

                Performance mode

            </button>

            <span class="sync-state" id="sync-state">

                <i></i>

                <span>Loading media</span>

            </span>

        </section>

    `;


    document.body.classList.add('dashboard-page');

    window.lucide?.createIcons();

    const master = document.querySelector('#master-video');

    const secondaries = [
        ...document.querySelectorAll('.analysis-panel video')
    ].filter(item => item !== master);

    const sync = new VideoSyncController({
        master,
        secondaries,
        driftThreshold: .12
    });


    const formatTime = seconds => {

        const safe = Number.isFinite(seconds) ? seconds : 0;

        return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${(safe % 60).toFixed(2).padStart(5, '0')}`;

    };


    const updateFrame = () => {

        const frame = Math.min(
            match.total_frames - 1,
            Math.max(
                0,
                Math.floor(master.currentTime * match.fps)
            )
        );

        const trackingFrame = tracking[frame],
            ballFrame = ball[frame],
            possessionFrame = possession[frame],
            alternativeFrame = alternatives[frame];

        const completed = passes.filter(
            pass => pass.end_frame <= frame
        );

        document.querySelector('#current-frame').textContent =
            frame;

        document.querySelector('#visible-count').textContent =
            trackingFrame?.players?.length ?? 'Unavailable';

        document.querySelector('#possession-state').textContent =
            possessionFrame?.team_id == null
                ? 'Unknown'
                : `${teamName(possessionFrame.team_id)} · ID ${possessionFrame.player_id}`;

        document.querySelector('#ball-state').textContent =
            ballFrame?.source === 'observed'
                ? 'Observed'
                : ballFrame?.source === 'interpolated'
                    ? 'Interpolated'
                    : 'Unavailable';

        document.querySelector('#pass-count').textContent =
            completed.length;

        const activePass = passes.find(
            pass =>
                frame >= pass.start_frame &&
                frame <= pass.end_frame
        );

        const messages = [];

        const previousPossession =
            frame > 0 ? possession[frame - 1] : null;

        if (
            possessionFrame?.team_id != null &&
            previousPossession?.team_id !== possessionFrame.team_id
        ) {
            messages.push(
                `Estimated possession change: ${teamName(possessionFrame.team_id)}`
            );
        }

        if (activePass) {
            messages.push(
                `Estimated pass: ID ${activePass.sender_id} → ID ${activePass.receiver_id}`
            );
        }

        if (ballFrame?.source === 'interpolated') {
            messages.push('Ball position interpolated');
        }

        if (!ballFrame?.position) {
            messages.push('Ball position unavailable');
        }

        if (alternativeFrame?.alternatives?.length) {
            messages.push(
                `${alternativeFrame.alternatives.length} geometric pass options`
            );
        }

        document.querySelector('#event-message').textContent =
            messages.join(' · ') || 'No estimated event at this frame';

    };


    let lastAnalytics = 0;

    const updateUI = () => {

        document.querySelector('#timeline').value =
            master.currentTime;

        document.querySelector('#current-time').textContent =
            formatTime(master.currentTime);

        const now = performance.now();

        if (now - lastAnalytics > 100) {

            updateFrame();

            lastAnalytics = now;

        }

    };


    master.addEventListener('loadedmetadata', () => {

        document.querySelector('#timeline').max =
            master.duration;

        document.querySelector('#duration').textContent =
            formatTime(master.duration);

        updateUI();

    });

    master.addEventListener('timeupdate', updateUI);

    master.addEventListener('seeking', updateUI);


    const playButton = document.querySelector('#play-toggle');

    const setPlayIcon = () => {

        playButton.innerHTML =
            `<i data-lucide="${master.paused ? 'play' : 'pause'}"></i>`;

        window.lucide?.createIcons();

    };

    master.addEventListener('play', setPlayIcon);

    master.addEventListener('pause', setPlayIcon);

    playButton.addEventListener('click', () =>
        master.paused
            ? master.play().catch(() => {})
            : master.pause()
    );


    document.querySelector('#restart').addEventListener('click', () =>
        sync.restart()
    );

    document.querySelector('#back-five').addEventListener('click', () =>
        sync.seek(master.currentTime - 5)
    );

    document.querySelector('#forward-five').addEventListener('click', () =>
        sync.seek(master.currentTime + 5)
    );

    document.querySelector('#timeline').addEventListener('input', event =>
        sync.seek(Number(event.target.value))
    );

    document.querySelector('#playback-rate').addEventListener('change', event =>
        sync.setRate(Number(event.target.value))
    );


    document.querySelector('#mute-toggle').addEventListener('click', event => {

        master.muted = !master.muted;

        event.currentTarget.innerHTML =
            `<i data-lucide="${master.muted ? 'volume-x' : 'volume-2'}"></i>`;

        window.lucide?.createIcons();

    });


    document.querySelector('#sidebar-toggle').addEventListener('click', event => {

        document.body.classList.toggle('sidebar-collapsed');

        event.target.textContent =
            document.body.classList.contains('sidebar-collapsed')
                ? 'Expand sidebar'
                : 'Collapse sidebar';

    });


    document.querySelector('#fullscreen').addEventListener('click', async () => {

        document.body.classList.toggle('full-analysis');

        if (!document.fullscreenElement) {

            await document.documentElement.requestFullscreen?.().catch(() => {});

        } else {

            await document.exitFullscreen?.();

        }

    });


    document.querySelectorAll('.expand-panel').forEach(button =>

        button.addEventListener('click', () =>

            button.closest('.analysis-panel').classList.toggle('expanded')

        )

    );


    document.querySelectorAll('video').forEach(item =>

        item.addEventListener('error', () =>

            item.closest('.analysis-panel').classList.add('has-error')

        )

    );


    document.querySelectorAll('.heatmap-panel img').forEach(item =>

        item.addEventListener('error', () =>

            item.closest('.analysis-panel').classList.add('has-error')

        )

    );


    sync.addEventListener('status', event => {

        const el = document.querySelector('#sync-state');

        el.classList.toggle(
            'ready',
            event.detail.ready === event.detail.total &&
            event.detail.errors === 0
        );

        el.querySelector('span').textContent =
            `${event.detail.ready}/${event.detail.total} synchronized`;

    });


    let performanceMode = false;

    document.querySelector('#performance-mode').addEventListener('click', event => {

        performanceMode = !performanceMode;

        ['alternatives-video', 'movement-video'].forEach(id => {

            const item = document.querySelector(`#${id}`);

            sync.setSecondaryEnabled(item, !performanceMode);

            item.closest('.analysis-panel').classList.toggle(
                'performance-off',
                performanceMode
            );

        });

        event.target.textContent =
            performanceMode
                ? 'Restore all panels'
                : 'Performance mode';

    });


    window.addEventListener(
        'beforeunload',
        () => sync.destroy(),
        { once: true }
    );

    updateFrame();

} catch (error) {

    document.querySelector('#dashboard-loading').innerHTML =
        `<div class="notice error">Dashboard data unavailable: ${error.message}</div>`;

}
