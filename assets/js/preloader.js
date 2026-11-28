(() => {
    const root = document.documentElement;
    const preloader = document.querySelector("[data-signature-preloader]");

    if (!preloader || !root.classList.contains("signature-preloader-pending")) {
        return;
    }

    const progressCircle = preloader.querySelector(".signature-preloader__progress");
    const circumference = 2 * Math.PI * 45;
    const hero = document.querySelector(".hero");
    const heroImages = hero ? Array.from(hero.querySelectorAll("img")) : [];
    const logo = preloader.querySelector(".signature-preloader__logo");
    const localStylesheets = Array.from(document.querySelectorAll('link[rel~="stylesheet"]'))
        .filter((link) => new URL(link.href, document.baseURI).origin === window.location.origin);
    const heroBackgrounds = getHeroBackgrounds(hero);
    const allReadyAtStart = localStylesheets.every((link) => Boolean(link.sheet))
        && heroImages.every(isImageReady)
        && isImageReady(logo)
        && heroBackgrounds.length === 0
        && (!document.fonts || document.fonts.status === "loaded");
    const resources = [
        ...localStylesheets.map((link) => Promise.resolve(Boolean(link.sheet))),
        ...heroImages.map(waitForImage),
        waitForImage(logo),
        ...heroBackgrounds.map(waitForBackground),
        waitForFonts()
    ];

    let finished = false;
    let completed = 0;
    let settled = 0;
    let deadlineTimer = 0;
    let finishTimer = 0;

    function setProgress(value) {
        progressCircle.style.strokeDashoffset = String(circumference * (1 - value));
    }

    function removePreloader() {
        const wasPending = root.classList.contains("signature-preloader-pending");
        root.classList.remove(
            "signature-preloader-pending",
            "signature-preloader-complete",
            "signature-preloader-exiting"
        );
        if (wasPending) {
            window.dispatchEvent(new Event("signature-preloader-finished"));
        }
    }

    function finish(success, immediate = false) {
        if (finished) {
            return;
        }

        finished = true;
        window.clearTimeout(window.__signaturePreloaderFailSafe);
        window.clearTimeout(deadlineTimer);
        window.clearTimeout(finishTimer);

        if (success) {
            setProgress(1);
            root.classList.add("signature-preloader-complete");
        }

        if (immediate) {
            removePreloader();
            return;
        }

        const completionDelay = success ? 650 : 0;
        finishTimer = window.setTimeout(() => {
            root.classList.add("signature-preloader-exiting");
            window.setTimeout(removePreloader, 700);
        }, completionDelay);
    }

    if (allReadyAtStart) {
        finish(true, true);
        return;
    }

    const startedAt = Number(window.__signaturePreloaderStartedAt) || performance.now();
    const remaining = Math.max(0, 3000 - (performance.now() - startedAt));
    deadlineTimer = window.setTimeout(() => finish(false), remaining);

    resources.forEach((resource) => {
        resource.then((loaded) => {
            settled += 1;
            if (loaded) {
                completed += 1;
                setProgress(completed / resources.length);
            }

            if (settled === resources.length) {
                finish(completed === resources.length);
            }
        });
    });

    function isImageReady(image) {
        return Boolean(image && image.complete && image.naturalWidth > 0);
    }

    function waitForImage(image) {
        if (!image) {
            return Promise.resolve(false);
        }

        if (image.complete) {
            return isImageReady(image) ? decodeImage(image) : Promise.resolve(false);
        }

        return new Promise((resolve) => {
            image.addEventListener("load", () => {
                decodeImage(image).then(resolve);
            }, { once: true });
            image.addEventListener("error", () => resolve(false), { once: true });
        });
    }

    function decodeImage(image) {
        if (typeof image.decode !== "function") {
            return Promise.resolve(isImageReady(image));
        }

        return image.decode().then(
            () => isImageReady(image),
            () => false
        );
    }

    function getHeroBackgrounds(heroElement) {
        if (!heroElement) {
            return [];
        }

        const elements = [heroElement, ...heroElement.querySelectorAll("*")];
        const urls = new Set();
        const urlPattern = /url\(["']?([^"')]+)["']?\)/g;

        elements.forEach((element) => {
            [null, "::before", "::after"].forEach((pseudo) => {
                const background = window.getComputedStyle(element, pseudo).backgroundImage;
                let match = urlPattern.exec(background);
                while (match) {
                    urls.add(new URL(match[1], document.baseURI).href);
                    match = urlPattern.exec(background);
                }
                urlPattern.lastIndex = 0;
            });
        });

        return Array.from(urls);
    }

    function waitForBackground(url) {
        const image = new Image();
        image.decoding = "async";
        image.src = url;
        return waitForImage(image);
    }

    function waitForFonts() {
        if (!document.fonts) {
            return Promise.resolve(true);
        }

        return Promise.all([
            document.fonts.load('400 16px "Italiana"'),
            document.fonts.load('400 16px "Manrope"'),
            document.fonts.ready
        ]).then(() => true, () => false);
    }
})();
