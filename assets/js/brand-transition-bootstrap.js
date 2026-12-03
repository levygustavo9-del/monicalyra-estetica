(() => {
    const root = document.documentElement;
    const brand = root.dataset.brand;
    const storageKey = "monica-brand-transition-v3";
    const seenKey = `monica-brand-transition-seen-v3-${brand}`;
    const targetParam = "brand-transition-to";
    const startedParam = "brand-transition-started";

    if (brand !== "esthetique" && brand !== "beaute") {
        console.error("Brand transition bootstrap requires a valid data-brand value.");
        return;
    }

    let storageAvailable = true;
    let pending = null;
    try {
        const stored = window.sessionStorage.getItem(storageKey);
        if (stored) {
            pending = JSON.parse(stored);
            window.sessionStorage.removeItem(storageKey);
        }
    } catch (error) {
        storageAvailable = false;
        console.warn("Session storage is unavailable for brand-transition continuity.", error);
    }

    const url = new URL(window.location.href);
    const queryTarget = url.searchParams.get(targetParam);
    const queryStartedAt = Number(url.searchParams.get(startedParam));
    const storedBrand = pending && pending.brand;
    const storedStartedAt = Number(pending && pending.startedAt);
    const isFresh = startedAt => {
        const age = Date.now() - startedAt;
        return Number.isFinite(startedAt) && age >= 0 && age <= 60000;
    };
    const arrivedFromTransition =
        (storedBrand === brand && isFresh(storedStartedAt)) ||
        (queryTarget === brand && isFresh(queryStartedAt));
    const startedAt = storedBrand === brand && isFresh(storedStartedAt)
        ? storedStartedAt
        : queryStartedAt;

    if (queryTarget || url.searchParams.has(startedParam)) {
        url.searchParams.delete(targetParam);
        url.searchParams.delete(startedParam);
        try {
            window.history.replaceState(
                window.history.state,
                "",
                `${url.pathname}${url.search}${url.hash}`
            );
        } catch (error) {
            console.warn("Could not remove temporary brand-transition URL parameters.", error);
        }
    }

    let initialLoad = false;
    if (storageAvailable) {
        try {
            if (arrivedFromTransition) {
                window.sessionStorage.setItem(seenKey, "1");
            } else {
                initialLoad = !window.sessionStorage.getItem(seenKey);
                if (initialLoad) {
                    window.sessionStorage.setItem(seenKey, "1");
                }
            }
        } catch (error) {
            storageAvailable = false;
            console.warn("Could not track the initial brand page visit.", error);
        }
    }

    if (arrivedFromTransition) {
        root.dataset.brandTransitionStartedAt = String(startedAt);
    } else {
        root.dataset.brandTransitionStartedAt = String(Date.now());
    }
    const elapsed = Math.max(0, Date.now() - Number(root.dataset.brandTransitionStartedAt));
    root.style.setProperty(
        "--brand-transition-orbit-delay",
        `${-((elapsed % 10000) / 1000)}s`
    );

    root.dataset.brandTransitionTarget = arrivedFromTransition || initialLoad ? brand : "";
    root.dataset.brandTransitionState = arrivedFromTransition
        ? "covered"
        : initialLoad
            ? "loading"
            : "idle";
    root.dataset.brandTransitionMode = arrivedFromTransition
        ? "arrival"
        : initialLoad
            ? "initial"
            : "idle";
    root.classList.toggle("brand-transition-arrival", arrivedFromTransition);
    root.classList.toggle("brand-transition-initial", initialLoad && !arrivedFromTransition);

    if (root.dataset.brandTransitionState !== "idle") {
        window.__brandTransitionBootstrapFailsafe = window.setTimeout(() => {
            const currentState = root.dataset.brandTransitionState;
            if (currentState === "idle" || currentState === "complete") {
                return;
            }

            if (typeof window.__brandTransitionFailSafe === "function") {
                window.__brandTransitionFailSafe();
                return;
            }

            root.dataset.brandTransitionState = "complete";
            root.classList.remove(
                "brand-transition-arrival",
                "brand-transition-initial",
                "brand-transition-reaction",
                "brand-transition-cover-parked"
            );
            const overlay = document.querySelector(".brand-transition-overlay");
            if (overlay) {
                overlay.setAttribute("aria-hidden", "true");
            }
            if (document.body) {
                for (const element of document.body.children) {
                    if (element === overlay) {
                        continue;
                    }
                    if (element.dataset.brandTransitionInertBefore !== undefined) {
                        element.inert = element.dataset.brandTransitionInertBefore === "true";
                        delete element.dataset.brandTransitionInertBefore;
                    }
                }
            }
            document.querySelectorAll("main[aria-busy='true']").forEach(element => {
                element.removeAttribute("aria-busy");
            });
        }, 7000);
    }
})();
