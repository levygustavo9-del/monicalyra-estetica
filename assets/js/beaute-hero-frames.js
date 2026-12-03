(() => {
    const hero = document.querySelector("[data-brush-hero]");

    if (!hero) {
        return;
    }

    const header = document.querySelector(".site-header");
    let headerFrame = 0;

    function updateHeaderSurface() {
        headerFrame = 0;

        if (!header) {
            return;
        }

        const bounds = hero.getBoundingClientRect();
        const overlapsHero = bounds.top < header.offsetHeight && bounds.bottom > header.offsetHeight;
        header.classList.toggle("is-over-hero", overlapsHero);
    }

    function scheduleHeaderUpdate() {
        if (!headerFrame) {
            headerFrame = window.requestAnimationFrame(updateHeaderSurface);
        }
    }

    window.addEventListener("scroll", scheduleHeaderUpdate, { passive: true });
    window.addEventListener("resize", scheduleHeaderUpdate);
    updateHeaderSurface();

    const track = hero.querySelector("[data-brush-track]");
    const stage = hero.querySelector("[data-brush-stage]");
    const frame = hero.querySelector("[data-brush-frame]");
    const frameCount = Number(hero.dataset.frameCount);
    const sourceTemplate = hero.dataset.frameSource;

    if (!track || !stage || !frame || !Number.isInteger(frameCount) || frameCount < 2 || !sourceTemplate) {
        console.error("A hero animada da Beauté não possui a configuração de frames necessária.");
        return;
    }

    const smallScreen = window.matchMedia("(max-width: 760px)").matches;
    const cacheLimit = smallScreen ? 6 : 12;
    const maxConcurrentLoads = smallScreen ? 2 : 3;
    const staleLoadDistance = maxConcurrentLoads * 8;
    const cache = new Map();
    const pending = new Map();
    let loadQueue = [];
    let activeLoads = 0;
    let displayedIndex = 1;
    let requestedIndex = 1;
    let previousProgress = 0;
    let direction = 1;
    let scrollFrame = 0;
    let renderFrame = 0;

    const firstFrame = new Image();
    firstFrame.decoding = "async";
    firstFrame.src = frame.currentSrc || frame.src;

    function frameSource(index) {
        return sourceTemplate.replace("{index}", String(index).padStart(3, "0"));
    }

    function rememberFrame(index, image) {
        cache.delete(index);
        cache.set(index, image);
        trimCache();
    }

    function trimCache() {
        while (cache.size > cacheLimit) {
            let oldestIndex;
            for (const index of cache.keys()) {
                if (index !== 1 && index !== requestedIndex && index !== displayedIndex) {
                    oldestIndex = index;
                    break;
                }
            }

            if (oldestIndex === undefined) {
                return;
            }

            const image = cache.get(oldestIndex);
            cache.delete(oldestIndex);
            image.removeAttribute("src");
        }
    }

    function scheduleRender() {
        if (renderFrame) {
            return;
        }

        renderFrame = window.requestAnimationFrame(() => {
            renderFrame = 0;
            let visibleIndex;
            let image;
            let closestDistance = Infinity;

            for (const [index, cachedImage] of cache) {
                const distance = Math.abs(index - requestedIndex);
                const isBehind = (index - requestedIndex) * direction < 0;
                const visibleIsAhead = visibleIndex !== undefined &&
                    (visibleIndex - requestedIndex) * direction > 0;

                if (
                    distance < closestDistance ||
                    (distance === closestDistance && isBehind && visibleIsAhead)
                ) {
                    visibleIndex = index;
                    image = cachedImage;
                    closestDistance = distance;
                }
            }

            if (!image || displayedIndex === visibleIndex) {
                return;
            }

            frame.src = image.src;
            displayedIndex = visibleIndex;
            trimCache();
        });
    }

    function finishLoad(index, image) {
        if (pending.get(index) !== image) {
            return;
        }

        pending.delete(index);
        activeLoads -= 1;
        rememberFrame(index, image);

        scheduleRender();
        pumpLoads();
    }

    function failLoad(index, image) {
        if (pending.get(index) !== image) {
            return;
        }

        pending.delete(index);
        activeLoads -= 1;
        console.error(`Não foi possível carregar o frame ${image.src}.`);
        pumpLoads();
    }

    function cancelObsoleteLoads(index) {
        for (const [pendingIndex, image] of pending) {
            if (Math.abs(pendingIndex - index) <= staleLoadDistance) {
                continue;
            }

            pending.delete(pendingIndex);
            activeLoads -= 1;
            image.onload = null;
            image.onerror = null;
            image.removeAttribute("src");
        }
    }

    function pumpLoads() {
        while (activeLoads < maxConcurrentLoads && loadQueue.length) {
            const index = loadQueue.shift();

            if (cache.has(index) || pending.has(index)) {
                continue;
            }

            const image = new Image();
            image.decoding = "async";
            image.fetchPriority = index === requestedIndex ? "high" : "low";
            pending.set(index, image);
            activeLoads += 1;
            image.onload = () => {
                if (typeof image.decode !== "function") {
                    finishLoad(index, image);
                    return;
                }

                image.decode().then(
                    () => finishLoad(index, image),
                    () => image.naturalWidth > 0
                        ? finishLoad(index, image)
                        : failLoad(index, image)
                );
            };
            image.onerror = () => failLoad(index, image);
            image.src = frameSource(index);
        }
    }

    function prioritizeFrames(index) {
        cancelObsoleteLoads(index);
        for (const [pendingIndex, image] of pending) {
            image.fetchPriority = pendingIndex === index ? "high" : "low";
        }

        const candidates = Array.from(
            { length: maxConcurrentLoads + 1 },
            (_, offset) => index + (direction * offset)
        );
        candidates.push(index - direction);
        loadQueue = Array.from(new Set(candidates)).filter(candidate =>
            candidate >= 1 &&
            candidate <= frameCount &&
            !cache.has(candidate) &&
            !pending.has(candidate)
        );
        pumpLoads();
    }

    function updateProgress() {
        scrollFrame = 0;

        const range = track.offsetHeight - stage.offsetHeight;
        const progress = range > 0
            ? Math.max(0, Math.min(1, -track.getBoundingClientRect().top / range))
            : 0;

        if (progress !== previousProgress) {
            direction = progress > previousProgress ? 1 : -1;
            previousProgress = progress;
        }

        const nextIndex = 1 + Math.round(progress * (frameCount - 1));
        if (nextIndex !== requestedIndex) {
            requestedIndex = nextIndex;
            trimCache();
            scheduleRender();
            prioritizeFrames(requestedIndex);
        }
    }

    function scheduleProgressUpdate() {
        if (!scrollFrame) {
            scrollFrame = window.requestAnimationFrame(updateProgress);
        }
    }

    if (firstFrame.complete && firstFrame.naturalWidth > 0) {
        rememberFrame(1, firstFrame);
        prioritizeFrames(requestedIndex);
    } else {
        firstFrame.onload = () => {
            rememberFrame(1, firstFrame);
            prioritizeFrames(requestedIndex);
        };
        firstFrame.onerror = () => console.error(`Não foi possível carregar o frame inicial ${firstFrame.src}.`);
    }

    window.addEventListener("scroll", scheduleProgressUpdate, { passive: true });
    window.addEventListener("resize", scheduleProgressUpdate);
    updateProgress();
})();
