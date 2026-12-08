export class VideoSyncController extends EventTarget {

    constructor({ master, secondaries = [], driftThreshold = 0.12 }) {

        super();

        this.master = master;
        this.secondaries = [...secondaries];
        this.driftThreshold = driftThreshold;
        this.listeners = [];
        this.frameHandle = 0;
        this.destroyed = false;

        this.state = {
            ready: 0,
            errors: 0,
            maxDrift: 0
        };

        this.bind();

    }

    on(target, type, handler) {

        target.addEventListener(type, handler);

        this.listeners.push([target, type, handler]);

    }

    activeVideos() {

        return this.secondaries.filter(
            video => video.dataset.syncDisabled !== 'true'
        );

    }

    bind() {

        this.secondaries.forEach(video => {

            video.muted = true;
            video.playsInline = true;

            this.on(video, 'loadedmetadata', () =>
                this.reportStatus()
            );

            this.on(video, 'error', () => {

                this.state.errors += 1;

                this.reportStatus();

            });

            this.on(video, 'waiting', () =>
                this.dispatchEvent(
                    new CustomEvent('buffering', {
                        detail: video
                    })
                )
            );

        });

        this.on(this.master, 'loadedmetadata', () =>
            this.syncAll(true)
        );

        this.on(this.master, 'play', () =>
            this.playSecondaries()
        );

        this.on(this.master, 'pause', () =>
            this.pauseSecondaries()
        );

        this.on(this.master, 'seeking', () =>
            this.syncAll(true)
        );

        this.on(this.master, 'seeked', () =>
            this.syncAll(true)
        );

        this.on(this.master, 'ratechange', () =>
            this.applyRate()
        );

        this.on(this.master, 'ended', () =>
            this.pauseSecondaries()
        );

        this.on(this.master, 'waiting', () =>
            this.pauseSecondaries()
        );

        this.on(this.master, 'playing', () =>
            this.playSecondaries()
        );

        this.applyRate();

        this.monitor();

    }

    async playSecondaries() {

        this.syncAll(true);

        const results = await Promise.allSettled(
            this.activeVideos().map(video => video.play())
        );

        const rejected = results.filter(
            result => result.status === 'rejected'
        ).length;

        if (rejected)
            this.dispatchEvent(
                new CustomEvent('playbackrejected', {
                    detail: rejected
                })
            );

    }

    pauseSecondaries() {

        this.secondaries.forEach(video => video.pause());

    }

    applyRate() {

        this.secondaries.forEach(video => {

            video.playbackRate = this.master.playbackRate;

        });

    }

    syncAll(force = false) {

        const time = this.master.currentTime || 0;

        this.activeVideos().forEach(video => {

            if (video.readyState < 1) return;

            const drift = Math.abs(video.currentTime - time);

            this.state.maxDrift = Math.max(
                this.state.maxDrift,
                drift
            );

            if (force || drift > this.driftThreshold)
                video.currentTime = Math.min(
                    time,
                    video.duration || time
                );

        });

        this.reportStatus();

    }

    monitor = () => {

        if (this.destroyed) return;

        if (!this.master.paused && !this.master.seeking)
            this.syncAll(false);

        this.frameHandle = requestAnimationFrame(this.monitor);

    };

    reportStatus() {

        const active = this.activeVideos();

        this.state.ready = active.filter(
            video => video.readyState >= 2
        ).length;

        this.dispatchEvent(
            new CustomEvent('status', {
                detail: {
                    ...this.state,
                    total: active.length
                }
            })
        );

    }

    seek(time) {

        this.master.currentTime = Math.max(
            0,
            Math.min(time, this.master.duration || 30)
        );

        this.syncAll(true);

    }

    restart() {

        this.seek(0);

    }

    setRate(rate) {

        this.master.playbackRate = rate;

        this.applyRate();

    }

    setSecondaryEnabled(video, enabled) {

        video.dataset.syncDisabled = String(!enabled);

        if (!enabled)
            video.pause();
        else
            this.syncAll(true);

        this.reportStatus();

    }

    destroy() {

        this.destroyed = true;

        cancelAnimationFrame(this.frameHandle);

        this.pauseSecondaries();

        this.listeners.forEach(([target, type, handler]) =>
            target.removeEventListener(type, handler)
        );

        this.listeners = [];

    }

}