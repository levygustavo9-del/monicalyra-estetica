(() => {
    const elements = document.querySelectorAll(".reveal");

    if (!elements.length) {
        return;
    }

    if (!("IntersectionObserver" in window)) {
        elements.forEach((element) => element.classList.add("is-visible"));
        return;
    }

    document.documentElement.classList.add("motion-ready");

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });

    const heroReveal = document.querySelector(".hero .reveal");
    const transitionPending = ["covered", "loading", "navigating"].includes(
        document.documentElement.dataset.brandTransitionState
    );

    elements.forEach((element) => {
        if (transitionPending && element === heroReveal) {
            element.classList.add("is-visible");
        }
        revealObserver.observe(element);
    });
})();

(() => {
    let targetScrollY = window.scrollY;
    let animationFrame = 0;
    let originalScrollBehavior = "";
    const lockedTransitionStates = new Set(["covering", "covered", "navigating", "loading", "revealing"]);

    function getMaxScrollY() {
        return Math.max(
            document.documentElement.scrollHeight,
            document.body ? document.body.scrollHeight : 0
        ) - window.innerHeight;
    }

    let maxScrollY = getMaxScrollY();
    window.addEventListener("resize", () => {
        maxScrollY = getMaxScrollY();
    });

    function hasScrollableAncestor(target, delta) {
        let element = target instanceof Element ? target : target?.parentElement;

        while (element && element !== document.documentElement) {
            const style = window.getComputedStyle(element);
            const canScrollVertically = /(auto|scroll|overlay)/.test(style.overflowY) &&
                element.scrollHeight > element.clientHeight + 1;

            if (canScrollVertically) {
                const canScrollInDirection = delta < 0
                    ? element.scrollTop > 0
                    : element.scrollTop + element.clientHeight < element.scrollHeight - 1;

                if (canScrollInDirection || style.overscrollBehaviorY !== "auto") {
                    return true;
                }
            }

            element = element.parentElement;
        }

        return false;
    }

    function crossesBrushHero(startY, endY) {
        const hero = document.querySelector("[data-brush-hero]");
        const track = hero?.querySelector("[data-brush-track]");
        const stage = hero?.querySelector("[data-brush-stage]");

        if (!track || !stage) {
            return false;
        }

        const range = track.offsetHeight - stage.offsetHeight;
        if (range <= 0) {
            return false;
        }

        const heroStart = track.getBoundingClientRect().top + window.scrollY;
        const heroEnd = heroStart + range;
        const movementStart = Math.min(startY, endY);
        const movementEnd = Math.max(startY, endY);

        return movementEnd >= heroStart && movementStart <= heroEnd;
    }

    function stopScrollAnimation() {
        if (!animationFrame) {
            return;
        }

        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        targetScrollY = window.scrollY;
        document.documentElement.style.scrollBehavior = originalScrollBehavior;
    }

    function animateScroll() {
        targetScrollY = Math.max(0, Math.min(maxScrollY, targetScrollY));
        const currentScrollY = window.scrollY;
        const distance = targetScrollY - currentScrollY;

        if (Math.abs(distance) <= 4) {
            window.scrollTo(0, targetScrollY);
            document.documentElement.style.scrollBehavior = originalScrollBehavior;
            animationFrame = 0;
            return;
        }

        window.scrollTo(0, currentScrollY + distance * 0.16);
        animationFrame = window.requestAnimationFrame(animateScroll);
    }

    function smoothMouseWheel(event) {
        if (
            !event.cancelable ||
            event.defaultPrevented ||
            event.ctrlKey ||
            event.metaKey ||
            lockedTransitionStates.has(document.documentElement.dataset.brandTransitionState) ||
            Math.abs(event.deltaY) < 0.01 ||
            Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ) {
            return;
        }

        const deltaScale = event.deltaMode === 1
            ? 16
            : event.deltaMode === 2
                ? window.innerHeight
                : 1;
        const delta = event.deltaY * deltaScale;

        if ((event.deltaMode === 0 && Math.abs(delta) < 40) || hasScrollableAncestor(event.target, delta)) {
            return;
        }

        maxScrollY = getMaxScrollY();
        const currentTarget = animationFrame ? targetScrollY : window.scrollY;
        const nextTarget = Math.max(0, Math.min(maxScrollY, currentTarget + delta));

        if (nextTarget === currentTarget) {
            return;
        }

        if (crossesBrushHero(window.scrollY, window.scrollY + delta)) {
            stopScrollAnimation();
            return;
        }

        event.preventDefault();

        if (!animationFrame) {
            originalScrollBehavior = document.documentElement.style.scrollBehavior;
            document.documentElement.style.scrollBehavior = "auto";
        }

        targetScrollY = nextTarget;
        if (!animationFrame) {
            animationFrame = window.requestAnimationFrame(animateScroll);
        }
    }

    window.addEventListener("wheel", smoothMouseWheel, { passive: false });
})();

(() => {
    const hero = document.querySelector(".hero");

    if (!hero || hero.hasAttribute("data-brush-hero")) {
        return;
    }

    const smallScreen = window.matchMedia("(max-width: 760px)");
    let animationFrame = 0;
    let currentPhase = 0;
    let lastFrameTime = 0;

    function updateParallax(timestamp = performance.now()) {
        animationFrame = 0;

        const bounds = hero.getBoundingClientRect();
        const range = (window.innerHeight + bounds.height) / 2;
        const targetPhase = Math.max(-1, Math.min(1,
            (window.innerHeight / 2 - (bounds.top + bounds.height / 2)) / range
        ));
        const elapsed = lastFrameTime
            ? Math.min((timestamp - lastFrameTime) / 1000, 0.05)
            : 1 / 60;
        const easing = 1 - Math.exp(-elapsed / 0.22);
        lastFrameTime = timestamp;
        currentPhase += (targetPhase - currentPhase) * easing;

        const scale = smallScreen.matches ? 0.7 : 1;
        const setOffset = (name, distance) => {
            hero.style.setProperty(name, `${(currentPhase * distance * scale).toFixed(2)}px`);
        };

        setOffset("--hero-photo-parallax", 36);
        setOffset("--hero-eyebrow-parallax", -62);
        setOffset("--hero-title-parallax", -100);
        setOffset("--hero-copy-parallax", -115);
        setOffset("--hero-button-parallax", -130);
        setOffset("--hero-note-parallax", 70);

        if (Math.abs(targetPhase - currentPhase) > 0.001) {
            animationFrame = window.requestAnimationFrame(updateParallax);
        }
    }

    function scheduleParallaxUpdate() {
        if (!animationFrame) {
            animationFrame = window.requestAnimationFrame(updateParallax);
        }
    }

    window.addEventListener("scroll", scheduleParallaxUpdate, { passive: true });
    window.addEventListener("resize", scheduleParallaxUpdate);
    updateParallax();
})();
