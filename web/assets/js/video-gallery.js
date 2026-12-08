import { bindVideoErrors } from './app.js?v=20261208-logo';

export function setupVideoGallery(items, basePath) {

    basePath = basePath.replace('../videos/generated', '../videos/web');

    const video = document.querySelector('#analysis-video');
    const title = document.querySelector('#analysis-title');
    const description = document.querySelector('#analysis-description');
    const meta = document.querySelector('#analysis-meta');
    const gallery = document.querySelector('#video-gallery');

    const select = index => {

        const item = items[index];

        title.textContent = item.title;

        description.textContent = item.description;

        meta.innerHTML = item.meta.map(x =>
            `<span class="badge">${x}</span>`
        ).join('');

        video.pause();

        video.removeAttribute('src');

        video.load();

        video.src = `${basePath}/${item.file}`;

        video.load();

        gallery.querySelectorAll('button').forEach((button, i) =>
            button.classList.toggle('active', i === index)
        );

        const err = video.closest('.video-wrap').querySelector('.video-error');

        err.classList.remove('show');

    };

    gallery.innerHTML = items.map((item, i) =>
        `<button class="gallery-button" data-index="${i}"><strong>${item.title}</strong><span>${item.label}</span></button>`
    ).join('');

    gallery.addEventListener('click', event => {

        const button = event.target.closest('button');

        if (button) select(Number(button.dataset.index));

    });

    bindVideoErrors();

    const requested = new URLSearchParams(location.search).get('analysis');

    const requestedIndex = items.findIndex(
        item => item.file.replace('.mp4', '') === requested
    );

    select(requestedIndex >= 0 ? requestedIndex : 0);

}