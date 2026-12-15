(() => {
    const carousel = document.querySelector(".treatments-carousel");
    const pageIndicator = document.querySelector(".treatments-carousel-page");
    const previousButton = document.querySelector(".treatments-carousel-prev");
    const nextButton = document.querySelector(".treatments-carousel-next");

    if (!carousel || !pageIndicator || !previousButton || !nextButton) {
        console.error("Não foi possível inicializar o carrossel de procedimentos.");
        return;
    }

    const wrapper = carousel.querySelector(".swiper-wrapper");
    const existingSlides = wrapper
        ? Array.from(wrapper.children).filter((child) => child.classList.contains("swiper-slide"))
        : [];
    const treatmentCards = existingSlides.flatMap((slide) =>
        Array.from(slide.querySelectorAll(".treatments-grid > .treatment-card"))
    );

    if (!wrapper || !treatmentCards.length) {
        console.error("Não foi possível encontrar os cards de procedimentos para o carrossel.");
        return;
    }

    wrapper.replaceChildren();

    treatmentCards.forEach((card, index) => {
        const pageIndex = Math.floor(index / 5);
        let slide = wrapper.children[pageIndex];
        let grid = slide?.querySelector(".treatments-grid");

        if (!slide) {
            slide = document.createElement("div");
            slide.className = "swiper-slide";
            grid = document.createElement("div");
            grid.className = "treatments-grid";
            if (pageIndex === 0) {
                grid.id = "treatments-grid";
            }
            slide.append(grid);
            wrapper.append(slide);
        }

        grid.append(card);
        grid.dataset.cardCount = String(grid.children.length);
    });

    if (typeof Swiper === "undefined") {
        console.error("A biblioteca Swiper não foi carregada.");
        return;
    }

    const isBeaute = document.body.dataset.serviceArea === "beaute";

    const swiper = new Swiper(carousel, {
        slidesPerView: 1,
        autoHeight: true,
        speed: 700,
        watchOverflow: true,
        keyboard: {
            enabled: true,
            onlyInViewport: true
        },
        navigation: {
            prevEl: previousButton,
            nextEl: nextButton
        },
        a11y: {
            prevSlideMessage: isBeaute ? "Serviços anteriores" : "Procedimentos anteriores",
            nextSlideMessage: isBeaute ? "Próximos serviços" : "Próximos procedimentos",
            slideLabelMessage: isBeaute
                ? "Serviços {{index}} de {{slidesLength}}"
                : "Procedimentos {{index}} de {{slidesLength}}"
        },
        on: {
            init: updatePageIndicator,
            slideChange: updatePageIndicator
        }
    });

    if (!isBeaute && document.querySelector(".treatment-filters-track")) {
        let activeFilterId = "todos";
        let transitionVersion = 0;
        let activeAnimations = [];
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

        function cancelAnimations() {
            activeAnimations.forEach((animation) => animation.cancel());
            activeAnimations = [];
        }

        function animateCard(card, keyframes, options) {
            if (typeof card.animate !== "function" || reduceMotion.matches) {
                return;
            }

            const animation = card.animate(keyframes, options);
            activeAnimations.push(animation);
            animation.finished.then(
                () => animation.cancel(),
                (error) => {
                    if (error.name !== "AbortError") {
                        console.error("Não foi possível concluir a animação dos tratamentos.", error);
                    }
                }
            ).finally(() => {
                activeAnimations = activeAnimations.filter((current) => current !== animation);
            });
        }

        document.addEventListener("treatments:filter", (event) => {
            const { filterId, treatmentIds } = event.detail;
            if (filterId === activeFilterId) {
                return;
            }

            activeFilterId = filterId;
            const version = ++transitionVersion;
            cancelAnimations();

            const visibleIds = new Set(treatmentIds);
            const activeSlide = wrapper.querySelector(".swiper-slide-active");
            const activeCardRects = new Map();
            const exitingCards = [];

            treatmentCards.forEach((card) => {
                const isVisible = visibleIds.has(card.id);
                card.inert = !isVisible;
                if (isVisible) {
                    card.removeAttribute("aria-hidden");
                    if (activeSlide?.contains(card)) {
                        activeCardRects.set(card, card.getBoundingClientRect());
                    }
                } else {
                    card.setAttribute("aria-hidden", "true");
                    if (activeSlide?.contains(card) && card.classList.contains("is-visible")) {
                        exitingCards.push(card);
                    }
                }
            });

            const easing = getComputedStyle(document.documentElement)
                .getPropertyValue("--ease-smooth").trim();
            exitingCards.forEach((card) => {
                animateCard(card, [
                    { opacity: 1, transform: "scale(1)" },
                    { opacity: 0, transform: "scale(.97)" }
                ], { duration: 200, easing, fill: "forwards" });
            });

            const pendingExits = activeAnimations.slice();
            Promise.all(pendingExits.map((animation) => animation.finished.catch((error) => {
                if (error.name !== "AbortError") {
                    throw error;
                }
            }))).then(() => {
                if (version !== transitionVersion) {
                    return;
                }

                const selectedCards = treatmentCards.filter((card) => visibleIds.has(card.id));
                wrapper.replaceChildren();

                selectedCards.forEach((card, index) => {
                    const pageIndex = Math.floor(index / 5);
                    let slide = wrapper.children[pageIndex];
                    let cardGrid = slide?.querySelector(".treatments-grid");

                    if (!slide) {
                        slide = document.createElement("div");
                        slide.className = "swiper-slide";
                        cardGrid = document.createElement("div");
                        cardGrid.className = "treatments-grid";
                        if (pageIndex === 0) {
                            cardGrid.id = "treatments-grid";
                        }
                        slide.append(cardGrid);
                        wrapper.append(slide);
                    }

                    card.inert = false;
                    card.classList.add("is-visible");
                    card.querySelector(".treatment-number").textContent = String(index + 1).padStart(2, "0");
                    cardGrid.append(card);
                    cardGrid.dataset.cardCount = String(cardGrid.children.length);
                    if (filterId !== "todos") {
                        cardGrid.dataset.filtered = "true";
                    }
                });

                swiper.update();
                swiper.slideTo(0, 0);
                updatePageIndicator(swiper);

                requestAnimationFrame(() => {
                    selectedCards.forEach((card, index) => {
                        const firstRect = activeCardRects.get(card);
                        if (firstRect) {
                            const lastRect = card.getBoundingClientRect();
                            const deltaX = firstRect.left - lastRect.left;
                            const deltaY = firstRect.top - lastRect.top;
                            if (deltaX || deltaY) {
                                animateCard(card, [
                                    { transform: `translate(${deltaX}px, ${deltaY}px)` },
                                    { transform: "translate(0, 0)" }
                                ], { duration: 500, easing, fill: "both" });
                            }
                            return;
                        }

                        animateCard(card, [
                            { opacity: 0, transform: "translateY(12px) scale(.98)" },
                            { opacity: 1, transform: "translateY(0) scale(1)" }
                        ], {
                            duration: 380,
                            delay: Math.min(index * 14, 70),
                            easing,
                            fill: "both"
                        });
                    });
                });
            }).catch((error) => {
                console.error("Não foi possível atualizar os tratamentos filtrados.", error);
            });
        });
    }

    function updatePageIndicator(swiper) {
        const currentPage = String(swiper.realIndex + 1).padStart(2, "0");
        const pageCount = String(swiper.slides.length).padStart(2, "0");
        pageIndicator.textContent = `${currentPage} / ${pageCount}`;
    }
})();
