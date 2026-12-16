(() => {
    "use strict";

    const root = document.documentElement;
    const STORAGE_KEY = "monica-brand-transition-v3";
    const URL_TARGET = "brand-transition-to";
    const URL_STARTED = "brand-transition-started";
    const TRANSITION_DURATION_MS = 5500;
    const COVER_DURATION_MS = 800;
    const COMPOSITION_HOLD_MS = 3700;
    const COVER_FALLBACK_MS = 1000;
    const LOAD_TIMEOUT_MS = 900;
    const REVEAL_FALLBACK_MS = 1150;
    const REVEAL_EASING = "cubic-bezier(.45, 0, .25, 1)";
    const allowedStates = {
        idle: ["covering", "loading", "complete"],
        covering: ["covered", "complete"],
        covered: ["loading", "navigating", "complete"],
        navigating: ["complete", "idle"],
        loading: ["revealing", "complete"],
        revealing: ["complete"],
        complete: ["covering", "loading", "idle"]
    };

    let state = root.dataset.brandTransitionState || "idle";
    let active = false;
    let lockSnapshot = null;
    let prefetched = new Set();
    let originalFocus = null;
    let transitionFontsReady;

    function loadTransitionFonts() {
        if (!document.fonts || typeof document.fonts.load !== "function") {
            return Promise.resolve(true);
        }
        if (!transitionFontsReady) {
            transitionFontsReady = Promise.all([
                document.fonts.load('400 28px "MLBodoni"'),
                document.fonts.load('400 italic 24px "MLCormorant"'),
                document.fonts.load('400 12px "MLRaleway"')
            ]).then(() => true, error => {
                console.warn("Brand transition fonts could not be loaded.", error);
                return false;
            });
        }
        return transitionFontsReady;
    }

    function setState(next) {
        if (state !== next && !(allowedStates[state] || []).includes(next)) {
            console.error(`Invalid brand transition state change: ${state} -> ${next}`);
            return false;
        }

        state = next;
        root.dataset.brandTransitionState = next;
        window.dispatchEvent(new CustomEvent("brand-transition-statechange", {
            detail: { state: next }
        }));
        return true;
    }

    function clearBootstrapFailsafe() {
        if (window.__brandTransitionBootstrapFailsafe) {
            window.clearTimeout(window.__brandTransitionBootstrapFailsafe);
            delete window.__brandTransitionBootstrapFailsafe;
        }
    }

    function getLabel(brand) {
        return brand === "beaute" ? "MÔNICA LYRA - BEAUTÉ" : "MÔNICA LYRA - ESTHÉTIQUE";
    }

    function getOverlay() {
        return document.querySelector(".brand-transition-overlay");
    }

    function setIdentity(brand) {
        const overlay = getOverlay();
        if (!overlay || (brand !== "beaute" && brand !== "esthetique")) {
            return false;
        }

        root.dataset.brandTransitionTarget = brand;
        const name = overlay.querySelector("[data-transition-brand-name]");
        const status = overlay.querySelector("#brand-transition-status");
        const announcement = overlay.querySelector("[data-transition-announcement]");
        const effect = overlay.querySelector("[data-transition-effect]");
        if (name) {
            name.textContent = brand === "beaute" ? "BEAUTÉ" : "ESTHÉTIQUE";
        }
        if (effect) {
            effect.textContent = brand === "beaute"
                ? "Embelezar é a nossa arte."
                : "Realçando a sua essência.";
        }
        if (status) {
            status.textContent = brand === "beaute" ? "CARREGANDO BEAUTÉ" : "CARREGANDO ESTHÉTIQUE";
        }
        if (announcement) {
            announcement.textContent = `Preparando sua experiência: ${getLabel(brand)}.`;
        }
        return true;
    }

    function setOverlayVisible(visible) {
        const overlay = getOverlay();
        if (!overlay) {
            return;
        }

        overlay.setAttribute("aria-hidden", String(!visible));
        if (visible && !originalFocus) {
            originalFocus = document.activeElement;
        }
    }

    function focusOverlay() {
        const overlay = getOverlay();
        if (!overlay) {
            return;
        }

        try {
            overlay.focus({ preventScroll: true });
        } catch {
            overlay.focus();
        }
    }

    function lockPage() {
        if (lockSnapshot || !document.body) {
            return;
        }

        const overlay = getOverlay();
        const siblings = Array.from(document.body.children).filter(element => element !== overlay);
        const inertValues = siblings.map(element => ({
            element,
            inert: element.inert
        }));
        const main = document.querySelector("main");
        lockSnapshot = {
            inertValues,
            main,
            ariaBusy: main ? main.getAttribute("aria-busy") : null
        };

        for (const { element } of inertValues) {
            element.dataset.brandTransitionInertBefore = String(element.inert);
            element.inert = true;
        }
        if (main) {
            main.setAttribute("aria-busy", "true");
        }
    }

    function unlockPage() {
        if (!lockSnapshot) {
            return;
        }

        for (const { element, inert } of lockSnapshot.inertValues) {
            element.inert = inert;
            delete element.dataset.brandTransitionInertBefore;
        }
        if (lockSnapshot.main) {
            if (lockSnapshot.ariaBusy === null) {
                lockSnapshot.main.removeAttribute("aria-busy");
            } else {
                lockSnapshot.main.setAttribute("aria-busy", lockSnapshot.ariaBusy);
            }
        }
        lockSnapshot = null;
    }

    function waitForTransition(element, propertyName, fallbackMs) {
        if (!element) {
            return Promise.resolve();
        }

        return new Promise(resolve => {
            let settled = false;
            const finish = () => {
                if (settled) {
                    return;
                }
                settled = true;
                clearTimeout(timer);
                element.removeEventListener("transitionend", onEnd);
                resolve();
            };
            const onEnd = event => {
                if (event.target === element && event.propertyName === propertyName) {
                    finish();
                }
            };
            const timer = window.setTimeout(finish, fallbackMs);
            element.addEventListener("transitionend", onEnd);
        });
    }

    function waitForImage(image) {
        if (!image) {
            return Promise.resolve(false);
        }
        if (image.complete) {
            if (image.naturalWidth === 0) {
                return Promise.resolve(false);
            }
            return typeof image.decode === "function"
                ? image.decode().then(() => true, () => image.naturalWidth > 0)
                : Promise.resolve(true);
        }

        return new Promise(resolve => {
            const finish = loaded => {
                image.removeEventListener("load", onLoad);
                image.removeEventListener("error", onError);
                if (loaded && typeof image.decode === "function") {
                    image.decode().then(() => resolve(true), () => resolve(image.naturalWidth > 0));
                } else {
                    resolve(loaded && image.naturalWidth > 0);
                }
            };
            const onLoad = () => finish(true);
            const onError = () => finish(false);
            image.addEventListener("load", onLoad, { once: true });
            image.addEventListener("error", onError, { once: true });
        });
    }

    function waitForStylesheet(link) {
        if (link.sheet) {
            return Promise.resolve(true);
        }

        return new Promise(resolve => {
            const finish = loaded => {
                link.removeEventListener("load", onLoad);
                link.removeEventListener("error", onError);
                resolve(loaded);
            };
            const onLoad = () => finish(true);
            const onError = () => finish(false);
            link.addEventListener("load", onLoad, { once: true });
            link.addEventListener("error", onError, { once: true });
        });
    }

    function waitForCriticalResources() {
        const hero = document.querySelector("[data-transition-critical-image]");
        const stylesheets = Array.from(document.querySelectorAll("link[data-transition-critical]"));
        const jobs = [
            { name: "imagem principal", promise: waitForImage(hero) },
            ...stylesheets.map((link, index) => ({
                name: `folha de estilos ${index + 1}`,
                promise: waitForStylesheet(link)
            }))
        ];

        if (document.fonts && typeof document.fonts.load === "function") {
            jobs.push({
                name: "tipografia",
                promise: loadTransitionFonts()
            });
        }

        const pending = new Set(jobs.map(job => job.name));
        const tasks = jobs.map(({ name, promise }) =>
            Promise.resolve(promise).then(
                ok => ({ name, ok: Boolean(ok) }),
                () => ({ name, ok: false })
            ).then(result => {
                pending.delete(name);
                return result;
            })
        );

        let timeoutId;
        const timeout = new Promise(resolve => {
            timeoutId = window.setTimeout(() => resolve(null), LOAD_TIMEOUT_MS);
        });

        return Promise.race([Promise.all(tasks), timeout]).then(results => {
            clearTimeout(timeoutId);
            if (results === null) {
                console.warn(
                    "Brand transition continued after the critical-resource timeout:",
                    Array.from(pending)
                );
                return;
            }

            const failed = results.filter(result => !result.ok).map(result => result.name);
            if (failed.length) {
                console.warn("Brand transition resources failed to load:", failed);
            }
        });
    }

    function dispatchRevealEvent() {
        window.dispatchEvent(new CustomEvent("brand-transition-reveal-start"));
    }

    function focusDestination() {
        const heading = document.querySelector("main h1");
        if (heading) {
            const addedTabIndex = !heading.hasAttribute("tabindex");
            if (addedTabIndex) {
                heading.setAttribute("tabindex", "-1");
            }
            try {
                heading.focus({ preventScroll: true });
            } catch {
                heading.focus();
            }
            if (addedTabIndex) {
                heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
            }
            return;
        }

        if (originalFocus && originalFocus.isConnected && typeof originalFocus.focus === "function") {
            originalFocus.focus();
        }
    }

    function animateOnTimeline(element, frames, start, end, easing = REVEAL_EASING) {
        const scale = TRANSITION_DURATION_MS / 5500;
        return element.animate(frames, {
            delay: Math.max(0, (start - COVER_DURATION_MS) * scale),
            duration: (end - start) * scale,
            easing,
            fill: "both"
        });
    }

    function drawOnTimeline(element, start, end) {
        if (!element) {
            return;
        }

        const length = element.getTotalLength();
        element.style.strokeDasharray = String(length);
        animateOnTimeline(
            element,
            [{ strokeDashoffset: String(length) }, { strokeDashoffset: "0" }],
            start,
            end
        );
        animateOnTimeline(element, [{ opacity: 0 }, { opacity: 1 }], start, start + 140);
    }

    function animateCompositionIn(overlay) {
        const signature = overlay.querySelector("[data-transition-signature]");
        const ring = overlay.querySelector("[data-transition-ring]");
        const dot = overlay.querySelector("[data-transition-dot]");
        const brandName = overlay.querySelector(".brand-transition__name-brand");
        const destinationName = overlay.querySelector("[data-transition-brand-name]");
        const effect = overlay.querySelector("[data-transition-effect]");

        drawOnTimeline(signature, 800, 2450);
        if (signature) {
            animateOnTimeline(signature, [{ transform: "scale(.94)" }, { transform: "scale(1)" }], 800, 2450);
        }
        drawOnTimeline(ring, 880, 3450);
        if (dot) {
            animateOnTimeline(dot, [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], 880, 3450, "linear");
            animateOnTimeline(
                dot,
                [{ opacity: 0 }, { opacity: 1, offset: .09 }, { opacity: 1, offset: .9 }, { opacity: 0 }],
                880,
                3540,
                "linear"
            );
        }

        for (const [element, start, end, distance] of [
            [brandName, 1600, 2400, 12],
            [destinationName, 2000, 3000, 18],
            [effect, 2600, 3500, 12]
        ]) {
            if (element) {
                animateOnTimeline(
                    element,
                    [
                        { opacity: 0, transform: `translateY(${distance}px)` },
                        { opacity: 1, transform: "translateY(0)" }
                    ],
                    start,
                    end
                );
            }
        }
    }

    async function revealPage(isArrival) {
        const overlay = getOverlay();
        const composition = overlay?.querySelector("[data-transition-composition]");

        animateCompositionIn(overlay);
        await new Promise(resolve => window.setTimeout(resolve, COMPOSITION_HOLD_MS));
        await waitForCriticalResources();

        if (!active || state !== "loading") {
            return;
        }

        if (composition) {
            composition.animate(
                [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.035)" }],
                {
                    duration: 590,
                    easing: REVEAL_EASING,
                    fill: "both"
                }
            );
        }

        setState("revealing");
        dispatchRevealEvent();
        await waitForTransition(overlay, "opacity", REVEAL_FALLBACK_MS);

        setState("complete");
        setOverlayVisible(false);
        unlockPage();
        clearBootstrapFailsafe();
        const shouldFocusDestination = isArrival || root.classList.contains("brand-transition-initial");
        root.classList.remove(
            "brand-transition-arrival",
            "brand-transition-initial",
            "brand-transition-reaction",
            "brand-transition-cover-parked"
        );
        active = false;
        window.dispatchEvent(new CustomEvent("brand-transition-complete"));
        if (shouldFocusDestination) {
            focusDestination();
        }
    }

    function startLoading(isArrival, brand) {
        if (!setIdentity(brand)) {
            console.error("Brand transition overlay is missing or received an invalid brand.");
            window.__brandTransitionFailSafe();
            return;
        }
        if (state !== "loading" && !setState("loading")) {
            return;
        }

        active = true;
        setOverlayVisible(true);
        lockPage();
        focusOverlay();
        void loadTransitionFonts();
        if (isArrival) {
            root.classList.add("brand-transition-arrival");
        }
        void revealPage(isArrival).catch(error => {
            console.error("Brand transition animation failed.", error);
            window.__brandTransitionFailSafe();
        });
    }

    function savePendingTransition(brand, startedAt, destinationUrl) {
        try {
            window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
                brand,
                startedAt
            }));
            return destinationUrl;
        } catch (error) {
            console.warn("Session storage is unavailable for brand transition continuity.", error);
            destinationUrl.searchParams.set(URL_TARGET, brand);
            destinationUrl.searchParams.set(URL_STARTED, String(startedAt));
            return destinationUrl;
        }
    }

    function clearPendingTransition() {
        try {
            window.sessionStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.warn("Could not clear the pending brand transition.", error);
        }
    }

    async function navigateWithTransition(anchor, brand) {
        if (active || (state !== "idle" && state !== "complete")) {
            return;
        }

        let destinationUrl;
        try {
            destinationUrl = new URL(anchor.href, window.location.href);
        } catch (error) {
            console.error("Could not resolve the brand transition destination.", error);
            return;
        }

        if (!getOverlay()) {
            console.error("Brand transition overlay is missing; navigating without the transition.");
            window.location.assign(destinationUrl.href);
            return;
        }

        const startedAt = Date.now();
        destinationUrl = savePendingTransition(brand, startedAt, destinationUrl);
        root.dataset.brandTransitionStartedAt = String(startedAt);
        originalFocus = document.activeElement;
        active = true;
        if (!setIdentity(brand)) {
            active = false;
            console.error("Brand transition overlay is missing; navigating without the transition.");
            window.location.assign(destinationUrl.href);
            return;
        }
        setOverlayVisible(true);
        lockPage();
        focusOverlay();
        if (!setState("covering")) {
            active = false;
            unlockPage();
            return;
        }

        const overlay = getOverlay();
        await waitForTransition(overlay, "opacity", COVER_FALLBACK_MS);

        if (!active || state !== "covering") {
            return;
        }

        setState("covered");
        setState("navigating");
        window.location.assign(destinationUrl.href);
    }

    function maybePrefetch(anchor) {
        if (prefetched.has(anchor.href)) {
            return;
        }

        const connection = navigator.connection;
        if (connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || ""))) {
            return;
        }

        const prefetch = document.createElement("link");
        prefetch.rel = "prefetch";
        prefetch.href = anchor.href;
        prefetch.addEventListener("error", () => {
            console.warn("Could not prefetch the alternate brand page.", anchor.href);
        }, { once: true });
        document.head.appendChild(prefetch);
        prefetched.add(anchor.href);
    }

    function bindSwitchLinks() {
        const links = document.querySelectorAll("a[data-brand-transition]");
        for (const anchor of links) {
            const destinationBrand = anchor.dataset.brandTransition;
            if (destinationBrand !== "beaute" && destinationBrand !== "esthetique") {
                console.error("Invalid data-brand-transition value.", anchor);
                continue;
            }

            anchor.addEventListener("pointerenter", () => maybePrefetch(anchor), { once: true });
            anchor.addEventListener("focus", () => maybePrefetch(anchor), { once: true });
            anchor.addEventListener("click", event => {
                if (
                    event.defaultPrevented ||
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    (anchor.target && anchor.target.toLowerCase() !== "_self") ||
                    anchor.hasAttribute("download")
                ) {
                    return;
                }

                const destinationUrl = new URL(anchor.href, window.location.href);
                if (destinationUrl.origin !== window.location.origin) {
                    return;
                }

                event.preventDefault();
                void navigateWithTransition(anchor, destinationBrand);
            });
        }
    }

    function resetAfterPageShow(event) {
        if (!event.persisted) {
            return;
        }

        clearPendingTransition();
        active = false;
        unlockPage();
        setOverlayVisible(false);
        root.classList.remove(
            "brand-transition-arrival",
            "brand-transition-initial",
            "brand-transition-reaction",
            "brand-transition-cover-parked"
        );
        setState("complete");
        clearBootstrapFailsafe();
        if (originalFocus && originalFocus.isConnected && typeof originalFocus.focus === "function") {
            originalFocus.focus();
        }
        originalFocus = null;
    }

    window.__brandTransitionFailSafe = () => {
        active = false;
        if (state !== "complete") {
            setState("complete");
        }
        setOverlayVisible(false);
        unlockPage();
        clearBootstrapFailsafe();
        root.classList.remove(
            "brand-transition-arrival",
            "brand-transition-initial",
            "brand-transition-reaction",
            "brand-transition-cover-parked"
        );
        window.dispatchEvent(new CustomEvent("brand-transition-complete"));
        focusDestination();
    };

    function initialize() {
        bindSwitchLinks();
        const mode = root.dataset.brandTransitionMode;
        const target = root.dataset.brandTransitionTarget || root.dataset.brand;
        const arrival = mode === "arrival" || state === "covered";

        if (arrival || state === "covered") {
            startLoading(true, target);
        } else if (state === "loading" && (mode === "initial" || root.classList.contains("brand-transition-initial"))) {
            startLoading(false, target);
        }

        window.addEventListener("pageshow", resetAfterPageShow);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, { once: true });
    } else {
        initialize();
    }
})();
