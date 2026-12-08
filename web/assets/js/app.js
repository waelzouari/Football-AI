const ROOT = '..';
const cache = new Map();

export const VIDEO_BASE_URL =
    'https://pub-4c293fb76d4f4c7788265283e35b0357.r2.dev/football-ai-videos';


export async function getJSON(path) {

    if (cache.has(path)) return cache.get(path);

    const promise = fetch(`${ROOT}/${path}`).then(async response => {

        if (!response.ok)
            throw new Error(`${response.status} ${response.statusText}`);

        return response.json();

    });

    cache.set(path, promise);

    return promise;

}


const pages = {

    'index.html': [
        'Dashboard',
        '30-second match intelligence overview'
    ],

    'computer-vision.html': [
        'Computer Vision',
        'Detection, tracking and pitch projection'
    ],

    'advanced-analytics.html': [
        'Advanced Analytics',
        'Estimated movement, possession and passing'
    ],

    'players.html': [
        'Player Analytics',
        'Tracking-ID level performance'
    ],

    'teams.html': [
        'Team Analytics',
        'Blue Team and Pink Team comparison'
    ],

    'heatmaps.html': [
        'Heatmaps',
        'Relative spatial activity gallery'
    ],

    'pipeline.html': [
        'AI Pipeline',
        'Six-stage offline computer vision workflow'
    ],

    'about.html': [
        'About Project',
        'Architecture, limitations and reproducibility'
    ]

};


const nav = [

    [
        'Overview',
        [
            ['index.html', 'layout-dashboard', 'Dashboard']
        ]
    ],

    [
        'Analysis',
        [
            ['computer-vision.html', 'scan-line', 'Computer Vision'],
            ['advanced-analytics.html', 'activity', 'Advanced Analytics'],
            ['players.html', 'users', 'Player Analytics'],
            ['teams.html', 'shield', 'Team Analytics'],
            ['heatmaps.html', 'map', 'Heatmaps']
        ]
    ],

    [
        'Project',
        [
            ['pipeline.html', 'workflow', 'AI Pipeline'],
            ['about.html', 'info', 'About Project']
        ]
    ]

];


function shell() {

    if (!document.querySelector('link[data-football-ai-brand]')) {

        document.head.insertAdjacentHTML(
            'beforeend',
            `
                <link
                    rel="stylesheet"
                    href="assets/css/brand.css?v=20261208-logo"
                    data-football-ai-brand>
            `
        );

    }

    const file = location.pathname.split('/').pop() || 'index.html';

    const [title, context] = pages[file] || pages['index.html'];


    const links = nav.map(([group, items]) => `

        <div class="nav-label">${group}</div>

        ${
            items.map(([href, icon, label]) => `

                <a
                    class="nav-link ${href === file ? 'active' : ''}"
                    href="${href}">

                    <i data-lucide="${icon}"></i>${label}

                </a>

            `).join('')
        }

    `).join('');


    document.body.insertAdjacentHTML(

        'afterbegin',

        `
            <div class="app">

                <aside class="sidebar">

                    <a
                        class="brand"
                        href="index.html"
                        aria-label="Football-AI Dashboard">

                        <img
                            class="brand-logo brand-logo-full"
                            src="assets/images/football-ai-logo.webp"
                            alt="Football-AI">

                        <img
                            class="brand-logo brand-logo-icon"
                            src="assets/images/football-ai-icon.webp"
                            alt="">

                    </a>

                    <nav>
                        ${links}
                    </nav>

                </aside>


                <div class="nav-scrim"></div>


                <main class="main">

                    <header class="topbar">

                        <div style="display:flex;align-items:center;gap:12px">

                            <button
                                class="menu-button"
                                aria-label="Open navigation">

                                <i data-lucide="menu"></i>

                            </button>

                            <div>

                                <h1>${title}</h1>

                                <div class="context">${context}</div>

                            </div>

                        </div>

                        <span class="badge">
                            <i></i> Offline results
                        </span>

                    </header>


                    <div
                        class="content"
                        id="page-content">
                    </div>

                </main>

            </div>
        `

    );


    document.querySelector('.menu-button').addEventListener('click', () =>

        document.body.classList.toggle('nav-open')

    );


    document.querySelector('.nav-scrim').addEventListener('click', () =>

        document.body.classList.remove('nav-open')

    );


    window.lucide?.createIcons();

}


export function format(value, digits = 0, suffix = '') {

    if (
        value === null ||
        value === undefined ||
        Number.isNaN(Number(value))
    ) {
        return 'Unavailable';
    }

    return `${Number(value).toLocaleString(undefined, {
        maximumFractionDigits: digits,
        minimumFractionDigits: digits
    })}${suffix}`;

}


export function teamName(id) {

    return id === 0
        ? 'Blue Team'
        : id === 1
            ? 'Pink Team'
            : 'Unavailable';

}


export function teamColor(id) {

    return id === 0
        ? '#00bfff'
        : '#ff1493';

}


export function showError(container, error, label = 'Data') {

    container.innerHTML = `

        <div class="notice error">

            <strong>${label} unavailable.</strong> ${error.message}

        </div>

    `;

}


export function bindVideoErrors(root = document) {

    root.querySelectorAll('video').forEach(video => {

        video.addEventListener('error', () => {

            const error = video
                .closest('.video-wrap')
                ?.querySelector('.video-error');

            if (error) error.classList.add('show');

        });

    });

}


export function createChart(canvas, config) {

    if (!window.Chart) {

        canvas.parentElement.innerHTML = `

            <div class="empty">
                Chart.js could not be loaded. Check the network connection used for the library CDN.
            </div>

        `;

        return null;

    }

    Chart.defaults.color = '#9bb0aa';
    Chart.defaults.borderColor = '#20352f';

    return new Chart(canvas, config);

}


shell();
