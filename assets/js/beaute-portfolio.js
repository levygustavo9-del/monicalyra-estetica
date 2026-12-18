(() => {
    const section = document.querySelector("[data-beaute-portfolio]");

    if (!section) {
        return;
    }

    const FEATURE_CYCLE_INTERVAL = 2000;
    const FEATURE_TRANSITION_DURATION = 800;
    const ALBUM_SCROLL_SPEED = 74;
    const ALBUM_SCROLL_MANUAL_SETTLE = 450;
    // Add only productions with confirmed credits, local photos and image-use authorization.
    const works = [
        {
            id: "marina-ruy-barbosa",
            title: "Marina Ruy Barbosa",
            occasion: "",
            description: "Pele iluminada, blush rosado e cabelo preso.",
            credit: "Maquiagem e penteado por Mônica Lyra Beauté.",
            cover: "imgs/mariana1.webp",
            coverAlt: "Retrato de Mariana Ruy Barbosa com maquiagem iluminada diante do mar ao entardecer",
            coverPerson: "Marina Ruy Barbosa",
            coverPosition: "center",
            detailPhoto: {
                src: "imgs/mariana1-detail.webp",
                alt: "Marina Ruy Barbosa em produção de beleza diante do mar ao entardecer",
                position: "center"
            },
            additionalPhotos: [
                {
                    src: "imgs/mariana2-detail.webp",
                    alt: "Mariana Ruy Barbosa posa ao lado de uma profissional em um retrato de bastidores",
                    position: "center"
                }
            ],
            featured: true,
            authorized: true
        },
        {
            id: "andrea-maranhao",
            title: "Andrea Maranhão",
            occasion: "",
            description: "Maquiagem marcante em tons quentes e pele iluminada.",
            credit: "Assinado por Mônica Lyra",
            cover: "imgs/andreamaranhao1.webp",
            coverAlt: "Retrato de beleza em tons vermelhos com maquiagem marcante",
            coverPerson: "Andrea Maranhão",
            coverPosition: "center",
            additionalPhotos: [
                {
                    src: "imgs/andre1-detail.webp",
                    alt: "Bastidores de uma produção editorial durante a finalização do penteado",
                    position: "center"
                },
                {
                    src: "imgs/andre2-detail.webp",
                    alt: "Produção editorial com vestido vermelho e penteado elaborado",
                    position: "center"
                }
            ],
            featured: true,
            authorized: true
        },
        {
            id: "luiza-sobral",
            title: "Luiza Sobral",
            occasion: "",
            description: "Produção editorial com maquiagem de acabamento natural.",
            credit: "Assinado por Mônica Lyra",
            cover: "imgs/luizasobral1.webp",
            coverAlt: "Profissional aplicando maquiagem em uma mulher de blazer azul, em fundo rosa",
            coverPerson: "Luiza Sobral",
            coverPosition: "center",
            additionalPhotos: [
                {
                    src: "imgs/luizasobral-detail1.webp",
                    alt: "Retrato editorial de beleza com maquiagem natural em fundo azul",
                    position: "center"
                }
            ],
            featured: true,
            authorized: true
        }
    ];

    const albumCatalog = [
        {
            id: "noivas",
            title: "Noivas",
            cover: "imgs/noiva-card.webp",
            coverPosition: "center 30%",
            photos: [
                {
                    src: "imgs/noiva7-detail.webp",
                    alt: "Retrato de noiva com penteado preso e véu",
                    position: "center"
                },
                {
                    src: "imgs/noiva8-detail.webp",
                    alt: "Noiva com maquiagem e penteado para o grande dia",
                    position: "center"
                },
                {
                    src: "imgs/noiva1-detail.webp",
                    alt: "Detalhe da produção de beleza para noiva",
                    position: "center"
                },
                {
                    src: "imgs/noiva2-detail.webp",
                    alt: "Detalhe da maquiagem e penteado de noiva",
                    position: "center"
                },
                {
                    src: "imgs/noiva3-detail.webp",
                    alt: "Detalhe da produção de beleza para noiva",
                    position: "center"
                },
                {
                    src: "imgs/noiva4-detail.webp",
                    alt: "Detalhe do penteado e da maquiagem de noiva",
                    position: "center"
                },
                {
                    src: "imgs/noiva5-detail.webp",
                    alt: "Detalhe da beleza da noiva em close",
                    position: "center"
                },
                {
                    src: "imgs/noiva6-detail.webp",
                    alt: "Detalhe do acabamento da produção da noiva",
                    position: "center"
                }
            ]
        },
        {
            id: "madrinhas",
            title: "Madrinhas",
            cover: "imgs/madrinha-card.webp",
            coverPosition: "center 35%",
            photos: []
        },
        {
            id: "formaturas",
            title: "Formaturas",
            cover: "imgs/formatura-card.webp",
            coverPosition: "center 35%",
            photos: [
                {
                    src: "imgs/formando-detail1.webp",
                    alt: "Formanda com penteado preso e maquiagem iluminada vista de perfil",
                    position: "center"
                },
                {
                    src: "imgs/formando-detail2.webp",
                    alt: "Detalhe de maquiagem e penteado para formatura com brincos longos",
                    position: "center"
                },
                {
                    src: "imgs/formando-detail3.webp",
                    alt: "Retrato de formanda com maquiagem e penteado autorais",
                    position: "center"
                }
            ]
        },
        {
            id: "festas-de-15-anos",
            title: "Festas de 15 anos",
            cover: "imgs/15anos-card.webp",
            coverPosition: "center 40%",
            photos: [
                {
                    src: "imgs/15anos-detail1.webp",
                    alt: "Produção para festa de 15 anos com vestido rosé em um cenário florido",
                    position: "center"
                },
                {
                    src: "imgs/15anos-detail2.webp",
                    alt: "Retrato aproximado da maquiagem e do penteado para festa de 15 anos",
                    position: "center"
                }
            ]
        }
    ];

    const feature = section.querySelector("[data-portfolio-feature]");
    const featureMedia = section.querySelector("[data-portfolio-media]");
    const featureTrack = section.querySelector("[data-portfolio-track]");
    const featureEmpty = section.querySelector("[data-portfolio-empty]");
    const controls = section.querySelector("[data-portfolio-controls]");
    const progressTrack = section.querySelector("[data-portfolio-progress]");
    const previousButton = section.querySelector("[data-portfolio-previous]");
    const nextButton = section.querySelector("[data-portfolio-next]");
    const count = section.querySelector("[data-portfolio-count]");
    const albumTrack = section.querySelector("[data-portfolio-album-track]");
    const albumControls = section.querySelector("[data-portfolio-album-controls]");
    const albumPreviousButton = section.querySelector("[data-portfolio-album-previous]");
    const albumNextButton = section.querySelector("[data-portfolio-album-next]");
    const albumPauseButton = section.querySelector("[data-portfolio-album-pause]");
    const albumPauseIcon = section.querySelector("[data-portfolio-album-pause-icon]");
    const albumPlayIcon = section.querySelector("[data-portfolio-album-play-icon]");
    const albumEmpty = section.querySelector("[data-portfolio-album-empty]");
    const albumGallery = section.querySelector(".beaute-editorial-gallery");
    const dialog = section.querySelector("[data-portfolio-dialog]");
    const dialogClose = section.querySelector("[data-portfolio-dialog-close]");
    const dialogTitle = section.querySelector("[data-portfolio-dialog-title]");
    const dialogOccasion = section.querySelector("[data-portfolio-dialog-occasion]");
    const dialogCredit = section.querySelector("[data-portfolio-dialog-credit]");
    let dialogImage = section.querySelector("[data-portfolio-dialog-image]");
    const dialogImageStage = section.querySelector(".beaute-portfolio-dialog__image-stage");
    const dialogPosition = section.querySelector("[data-portfolio-dialog-position]");
    const dialogPreviousButton = section.querySelector("[data-portfolio-dialog-previous]");
    const dialogNextButton = section.querySelector("[data-portfolio-dialog-next]");
    const dialogThumbnails = section.querySelector("[data-portfolio-dialog-thumbnails]");
    const referenceLink = section.querySelector("[data-portfolio-reference]");

    const requiredElements = [
        feature, featureMedia, featureTrack, featureEmpty, controls, progressTrack, previousButton, nextButton,
        count, albumTrack, albumControls,
        albumPreviousButton, albumNextButton, albumPauseButton, albumPauseIcon, albumPlayIcon, albumEmpty,
        albumGallery, dialog, dialogClose, dialogTitle, dialogOccasion, dialogCredit, dialogImage, dialogImageStage,
        dialogPosition,
        dialogPreviousButton, dialogNextButton, dialogThumbnails, referenceLink
    ];

    if (requiredElements.some((element) => !element)) {
        console.error("Não foi possível inicializar o portfólio editorial da Beauté: estrutura incompleta.");
        return;
    }
    dialogImage.draggable = false;

    const workIds = new Set();
    const albumIds = new Set();
    const isText = (value) => typeof value === "string" && value.trim() !== "";
    const isLocalImage = (source) =>
        isText(source) && (source.startsWith("imgs/") || source.startsWith("../imagens/"));

    const validWorks = works.filter((work) => {
        if (!work || typeof work !== "object") {
            console.error("Produção ignorada: o cadastro precisa ser um objeto válido.");
            return false;
        }

        const id = isText(work.id) ? work.id : "sem identificação";
        const missingFields = ["id", "title", "credit", "cover", "coverAlt"].filter(
            (field) => !isText(work[field])
        );
        const photos = Array.isArray(work.additionalPhotos) ? work.additionalPhotos : [];
        const invalidDetailPhoto = work.detailPhoto !== undefined &&
            (!work.detailPhoto || !isLocalImage(work.detailPhoto.src) || !isText(work.detailPhoto.alt));
        const invalidPhotos = (work.additionalPhotos !== undefined && !Array.isArray(work.additionalPhotos)) ||
            photos.some((photo) => !photo || !isLocalImage(photo.src) || !isText(photo.alt)) ||
            invalidDetailPhoto;
        if (work.authorized !== true) {
            console.warn(`Produção "${id}" ignorada: autorização de uso das imagens não confirmada.`);
            return false;
        }

        if (
            missingFields.length ||
            !isLocalImage(work.cover) ||
            invalidPhotos ||
            workIds.has(id)
        ) {
            console.error(`Produção "${id}" ignorada: cadastro incompleto ou inválido.`, {
                missingFields,
                invalidPhotos,
                duplicateId: workIds.has(id)
            });
            return false;
        }

        workIds.add(id);
        return true;
    });

    const validAlbums = albumCatalog.filter((album) => {
        if (!album || !isText(album.id) || !isText(album.title) || !Array.isArray(album.photos)) {
            console.error("Álbum ignorado: o cadastro precisa de identificação, título e lista de fotos.");
            return false;
        }

        if (!album.photos.length) {
            return false;
        }

        const invalidCover = album.cover !== undefined && !isLocalImage(album.cover);
        const invalidPhotos = album.photos.some((photo) =>
            !photo || !isLocalImage(photo.src) || !isText(photo.alt)
        );
        if (invalidCover || invalidPhotos || albumIds.has(album.id)) {
            console.error(`Álbum "${album.id}" ignorado: fotos inválidas ou identificação duplicada.`);
            return false;
        }

        albumIds.add(album.id);
        return true;
    });

    const featuredWorks = validWorks.filter((work) => work.featured === true);
    if (validWorks.length && !featuredWorks.length) {
        featuredWorks.push(validWorks[0]);
    }

    const hoverPointerPreference = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
    let activeFeatureIndex = 0;
    let activePhotoIndex = 0;
    let featureTransitionTimer = 0;
    let featureCycleFrame = 0;
    let featureCycleDeadline = 0;
    let featureCycleRemaining = FEATURE_CYCLE_INTERVAL;
    let queuedFeatureSteps = 0;
    let isFeatureTransitioning = false;
    let featureCycleTimer = 0;
    let albumAnimationFrame = 0;
    let albumResumeTimer = 0;
    let lastAlbumFrameTime = 0;
    let albumScrollRemainder = 0;
    let activeWork = null;
    let activeAlbum = null;
    let activeTrigger = null;
    let pointerStart = null;
    let suppressFeatureClick = false;
    let featureClickResetTimer = 0;
    let albumPointerStart = null;
    let dialogPointerStart = null;
    let activeAlbumIndex = 0;
    let activeDialogPhotoIndex = 0;
    let dialogPhotoRenderToken = 0;
    let activeDialogPhotos = [];
    let suppressAlbumClick = false;
    let albumClickResetTimer = 0;
    let isAlbumMotionPaused = false;
    let isFeatureInView = !("IntersectionObserver" in window);
    let isAlbumInView = !("IntersectionObserver" in window);
    let isPointerOverFeature = false;
    let isFeatureFocused = false;
    let isControlsFocused = false;

    function getPhotos(work) {
        return [
            { src: work.cover, alt: work.coverAlt, person: work.coverPerson, position: work.coverPosition },
            ...(work.detailPhoto ? [work.detailPhoto] : []),
            ...(Array.isArray(work.additionalPhotos) ? work.additionalPhotos : [])
        ];
    }

    function updateFeatureCounter() {
        count.textContent = `${String(activeFeatureIndex + 1).padStart(2, "0")} / ${String(featuredWorks.length).padStart(2, "0")}`;
        count.setAttribute("aria-live", featuredWorks.length > 1 ? "polite" : "off");
    }

    function isKeyboardFocused(target) {
        return target instanceof HTMLElement && target.matches(":focus-visible");
    }

    function shouldRunFeatureCycle() {
        return isFeatureInView &&
            !isPointerOverFeature &&
            !isFeatureFocused &&
            !isControlsFocused &&
            !dialog.open &&
            document.visibilityState === "visible" &&
            featuredWorks.length > 0 &&
            !isFeatureTransitioning &&
            featuredWorks.length > 1;
    }

    function stopFeatureCycle() {
        window.clearTimeout(featureCycleTimer);
        featureCycleTimer = 0;
        window.cancelAnimationFrame(featureCycleFrame);
        featureCycleFrame = 0;
        if (featureCycleDeadline) {
            featureCycleRemaining = Math.max(0, featureCycleDeadline - performance.now());
        }
        featureCycleDeadline = 0;
        updateProgress();
    }

    function updateProgress() {
        const activeProgress = progressTrack.querySelector("[data-progress-fill].is-active");
        if (!activeProgress) {
            return;
        }
        const elapsed = featureCycleDeadline
            ? FEATURE_CYCLE_INTERVAL - Math.max(0, featureCycleDeadline - performance.now())
            : FEATURE_CYCLE_INTERVAL - featureCycleRemaining;
        const progress = Math.min(1, Math.max(0, elapsed / FEATURE_CYCLE_INTERVAL));
        activeProgress.style.transform = `scaleX(${progress})`;
        progressTrack.setAttribute("aria-valuenow", String(Math.round(elapsed)));
    }

    function scheduleFeatureCycle(reset = false) {
        if (reset) {
            featureCycleRemaining = FEATURE_CYCLE_INTERVAL;
        }
        if (featureCycleTimer || featureCycleFrame) {
            stopFeatureCycle();
        }
        if (!shouldRunFeatureCycle()) {
            return;
        }

        featureCycleDeadline = performance.now() + featureCycleRemaining;
        const updateFrame = () => {
            updateProgress();
            if (featureCycleDeadline) {
                featureCycleFrame = window.requestAnimationFrame(updateFrame);
            }
        };
        featureCycleFrame = window.requestAnimationFrame(updateFrame);
        featureCycleTimer = window.setTimeout(() => {
            featureCycleTimer = 0;
            featureCycleDeadline = 0;
            featureCycleRemaining = 0;
            selectFeature(1);
        }, featureCycleRemaining);
    }

    function updateAlbumPauseButton() {
        const isPaused = isAlbumMotionPaused;
        albumPauseButton.hidden = validAlbums.length < 2;
        albumPauseButton.setAttribute("aria-pressed", String(isAlbumMotionPaused));
        albumPauseButton.setAttribute(
            "aria-label",
            isPaused ? "Retomar rolagem automática dos álbuns" : "Pausar rolagem automática dos álbuns"
        );
        albumPauseIcon.hidden = isPaused;
        albumPlayIcon.hidden = !isPaused;
    }

    function shouldRunAlbumMotion() {
        return !isAlbumMotionPaused &&
            isAlbumInView &&
            !dialog.open &&
            document.visibilityState === "visible" &&
            validAlbums.length > 1;
    }

    function getAlbumLoopDistance() {
        const firstCard = albumTrack.children[0];
        const firstRepeatedCard = albumTrack.children[validAlbums.length];
        if (!firstCard || !firstRepeatedCard) {
            return 0;
        }

        return firstRepeatedCard.getBoundingClientRect().left - firstCard.getBoundingClientRect().left;
    }

    function normalizeAlbumScroll() {
        const loopDistance = getAlbumLoopDistance();
        if (loopDistance <= 0) {
            return;
        }

        while (albumTrack.scrollLeft < loopDistance) {
            albumTrack.scrollLeft += loopDistance;
        }
        while (albumTrack.scrollLeft >= loopDistance * 2) {
            albumTrack.scrollLeft -= loopDistance;
        }
    }

    function stopAlbumMotion() {
        window.cancelAnimationFrame(albumAnimationFrame);
        window.clearTimeout(albumResumeTimer);
        albumAnimationFrame = 0;
        albumResumeTimer = 0;
        lastAlbumFrameTime = 0;
        albumScrollRemainder = 0;
    }

    function startAlbumMotion() {
        if (!shouldRunAlbumMotion()) {
            stopAlbumMotion();
            return;
        }
        if (albumAnimationFrame) {
            return;
        }

        lastAlbumFrameTime = 0;
        albumScrollRemainder = 0;
        const moveFrame = (timestamp) => {
            albumAnimationFrame = 0;
            if (!shouldRunAlbumMotion()) {
                lastAlbumFrameTime = 0;
                return;
            }

            if (lastAlbumFrameTime) {
                const elapsedSeconds = Math.min((timestamp - lastAlbumFrameTime) / 1000, 0.05);
                albumScrollRemainder += elapsedSeconds * ALBUM_SCROLL_SPEED;
                const pixelStep = Math.floor(albumScrollRemainder);
                if (pixelStep > 0) {
                    albumTrack.scrollLeft += pixelStep;
                    albumScrollRemainder -= pixelStep;
                    normalizeAlbumScroll();
                }
            }
            lastAlbumFrameTime = timestamp;
            albumAnimationFrame = window.requestAnimationFrame(moveFrame);
        };
        albumAnimationFrame = window.requestAnimationFrame(moveFrame);
    }

    function resumeAlbumMotion(delay = 0) {
        window.clearTimeout(albumResumeTimer);
        albumResumeTimer = 0;
        if (!shouldRunAlbumMotion()) {
            stopAlbumMotion();
            return;
        }
        if (delay > 0) {
            albumResumeTimer = window.setTimeout(() => {
                albumResumeTimer = 0;
                startAlbumMotion();
            }, delay);
            return;
        }

        startAlbumMotion();
    }

    function setImageSource(image, source, alt, position, loading) {
        image.alt = alt;
        image.style.objectPosition = position || "center";
        image.loading = loading;
        image.decoding = "async";
        image.onerror = () => {
            console.error(`Não foi possível carregar a foto cadastrada no portfólio: ${source}`);
        };
        image.src = source;
    }

    function createFeatureSlide(work, offset) {
        const slide = document.createElement("figure");
        const photo = getPhotos(work)[0];
        const isActive = offset === 0;
        slide.className = `beaute-editorial-feature__slide${isActive ? " is-active" : " is-side"}`;
        slide.dataset.offset = String(offset);
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-label", `${work.title}: ${work.description || "produção em destaque"}`);
        slide.setAttribute("aria-hidden", String(!isActive));

        const image = document.createElement("img");
        image.draggable = false;
        setImageSource(image, photo.src, photo.alt, photo.position, Math.abs(offset) < 2 ? "eager" : "lazy");
        slide.append(image);

        const openImageButton = document.createElement("button");
        openImageButton.className = "beaute-editorial-feature__open";
        openImageButton.type = "button";
        openImageButton.dataset.workId = work.id;
        openImageButton.setAttribute("aria-label", `Abrir galeria de ${photo.person || work.title}`);
        openImageButton.setAttribute("aria-haspopup", "dialog");
        openImageButton.setAttribute("aria-controls", "beaute-portfolio-dialog");
        openImageButton.tabIndex = isActive ? 0 : -1;
        slide.append(openImageButton);

        const caption = document.createElement("figcaption");
        caption.className = "beaute-editorial-feature__caption";
        const title = document.createElement("strong");
        title.textContent = photo.person || work.title;
        caption.append(title);
        if (work.description) {
            const description = document.createElement("span");
            description.textContent = work.description;
            caption.append(description);
        }
        if (work.credit) {
            const credit = document.createElement("small");
            credit.textContent = work.credit;
            caption.append(credit);
        }
        const moreButton = document.createElement("button");
        moreButton.className = "beaute-editorial-feature__more";
        moreButton.type = "button";
        moreButton.dataset.workId = work.id;
        moreButton.setAttribute("aria-label", `Saiba mais sobre a produção de ${photo.person || work.title}`);
        moreButton.setAttribute("aria-haspopup", "dialog");
        moreButton.setAttribute("aria-controls", "beaute-portfolio-dialog");
        moreButton.tabIndex = isActive ? 0 : -1;
        moreButton.textContent = "Saiba mais";
        const moreArrow = document.createElement("span");
        moreArrow.className = "icon-arrow";
        moreArrow.setAttribute("aria-hidden", "true");
        const moreArrowSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        moreArrowSvg.setAttribute("width", "13");
        moreArrowSvg.setAttribute("height", "13");
        moreArrowSvg.setAttribute("viewBox", "0 0 24 24");
        moreArrowSvg.setAttribute("fill", "none");
        moreArrowSvg.setAttribute("stroke", "currentColor");
        moreArrowSvg.setAttribute("stroke-width", "1.5");
        moreArrowSvg.setAttribute("focusable", "false");
        const moreArrowPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        moreArrowPath.setAttribute("d", "M4 20 20 4M7 4h13v13");
        moreArrowSvg.append(moreArrowPath);
        moreArrow.append(moreArrowSvg);
        moreButton.append(moreArrow);
        caption.append(moreButton);
        slide.append(caption);
        return slide;
    }

    function centerFeatureSlide(slide) {
        const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
        return featureMedia.clientWidth / 2 - slideCenter;
    }

    function renderFeatureProgress() {
        progressTrack.setAttribute(
            "aria-valuetext",
            `Produção ${activeFeatureIndex + 1} de ${featuredWorks.length}`
        );
        progressTrack.setAttribute("aria-valuenow", "0");
        progressTrack.replaceChildren(...featuredWorks.map((_, index) => {
            const segment = document.createElement("span");
            segment.className = "beaute-editorial-progress__item";
            segment.setAttribute("aria-hidden", "true");
            const fill = document.createElement("span");
            fill.dataset.progressFill = "";
            if (index === activeFeatureIndex) {
                fill.classList.add("is-active");
            }
            segment.append(fill);
            return segment;
        }));
    }

    function renderFeature() {
        const slides = [];
        const offsets = featuredWorks.length > 1 ? [-2, -1, 0, 1, 2] : [0];
        offsets.forEach((offset) => {
            const workIndex = (activeFeatureIndex + offset + featuredWorks.length) % featuredWorks.length;
            slides.push(createFeatureSlide(featuredWorks[workIndex], offset));
        });
        featureTrack.replaceChildren(...slides);
        featureTrack.style.transition = "none";
        const activeSlide = slides.find((slide) => slide.dataset.offset === "0");
        featureTrack.style.transform = `translate3d(${centerFeatureSlide(activeSlide)}px, -50%, 0)`;
        feature.setAttribute("aria-label", `Produção em destaque: ${featuredWorks[activeFeatureIndex].title}`);
        updateFeatureCounter();
        renderFeatureProgress();
    }

    function selectFeature(direction) {
        if (featuredWorks.length < 2) {
            return;
        }
        stopFeatureCycle();
        featureCycleRemaining = FEATURE_CYCLE_INTERVAL;
        if (isFeatureTransitioning) {
            queuedFeatureSteps += direction;
            return;
        }

        isFeatureTransitioning = true;
        const targetOffset = direction > 0 ? 1 : -1;
        const targetSlide = featureTrack.querySelector(`[data-offset="${targetOffset}"]`);
        if (!targetSlide) {
            isFeatureTransitioning = false;
            console.error("Não foi possível localizar a produção seguinte no carrossel.");
            scheduleFeatureCycle();
            return;
        }
        featureTrack.querySelectorAll(".beaute-editorial-feature__slide").forEach((slide) => {
            const offset = Number(slide.dataset.offset);
            const becomesActive = offset === targetOffset;
            slide.classList.toggle("is-active", becomesActive);
            slide.classList.toggle("is-side", !becomesActive);
            slide.setAttribute("aria-hidden", String(!becomesActive));
            slide.querySelectorAll("button").forEach((button) => {
                button.tabIndex = becomesActive ? 0 : -1;
            });
        });
        const transitionDuration = FEATURE_TRANSITION_DURATION;
        featureTrack.style.transition = `transform ${transitionDuration}ms cubic-bezier(.22,.61,.36,1)`;
        const moveTrack = () => {
            featureTrack.style.transform =
                `translate3d(${centerFeatureSlide(targetSlide)}px, -50%, 0)`;
        };
        window.requestAnimationFrame(moveTrack);

        featureTransitionTimer = window.setTimeout(() => {
            featureTransitionTimer = 0;
            activeFeatureIndex = (activeFeatureIndex + direction + featuredWorks.length) % featuredWorks.length;
            activePhotoIndex = 0;
            isFeatureTransitioning = false;
            renderFeature();
            if (queuedFeatureSteps) {
                const nextDirection = Math.sign(queuedFeatureSteps);
                queuedFeatureSteps -= nextDirection;
                selectFeature(nextDirection);
            } else {
                scheduleFeatureCycle(true);
            }
        }, transitionDuration);
    }

    function createAlbumCard(album, isClone = false) {
        const card = document.createElement("article");
        card.className = "beaute-editorial-album";
        card.dataset.albumId = album.id;
        card.setAttribute("role", "listitem");
        if (isClone) {
            card.setAttribute("aria-hidden", "true");
        }

        const button = document.createElement("button");
        button.className = "beaute-editorial-album__open";
        button.type = "button";
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-controls", "beaute-portfolio-dialog");
        if (isClone) {
            button.tabIndex = -1;
        }
        button.setAttribute(
            "aria-label",
            `Abrir álbum ${album.title}, ${album.photos.length} ${album.photos.length === 1 ? "foto" : "fotos"}`
        );
        button.addEventListener("click", () => openAlbum(album, button));

        const imageFrame = document.createElement("span");
        imageFrame.className = "beaute-editorial-album__image";
        const image = document.createElement("img");
        image.alt = "";
        image.decoding = "async";
        image.draggable = false;
        setImageSource(
            image,
            album.cover || album.photos[0].src,
            "",
            album.coverPosition || album.photos[0].position,
            "lazy"
        );
        imageFrame.append(image);

        const title = document.createElement("span");
        title.className = "beaute-editorial-album__title";
        title.textContent = album.title;
        button.append(imageFrame, title);
        card.append(button);
        return card;
    }

    function renderAlbums() {
        albumTrack.dataset.albumCount = String(validAlbums.length);
        const cloneBefore = validAlbums.length > 1
            ? validAlbums.map((album) => createAlbumCard(album, true))
            : [];
        const primaryGroup = validAlbums.map((album) => createAlbumCard(album));
        const cloneAfter = validAlbums.length > 1
            ? validAlbums.map((album) => createAlbumCard(album, true))
            : [];
        albumTrack.replaceChildren(
            ...cloneBefore,
            ...primaryGroup,
            ...cloneAfter
        );
        albumEmpty.hidden = validAlbums.length > 0;
        albumControls.hidden = validAlbums.length < 2;
        activeAlbumIndex = 0;
        updateAlbumPauseButton();
        if (validAlbums.length > 1) {
            window.requestAnimationFrame(() => {
                albumTrack.scrollLeft = getAlbumLoopDistance();
                startAlbumMotion();
            });
        }
    }

    function selectAlbum(index, direction = 1) {
        if (validAlbums.length < 2) {
            return;
        }

        activeAlbumIndex = (index + validAlbums.length) % validAlbums.length;
        normalizeAlbumScroll();
        const trackBounds = albumTrack.getBoundingClientRect();
        const currentScroll = albumTrack.scrollLeft;
        const candidates = Array.from(albumTrack.children)
            .filter((item) => item.dataset.albumId === validAlbums[activeAlbumIndex].id)
            .map((item) => ({
                element: item,
                left: currentScroll + item.getBoundingClientRect().left - trackBounds.left
            }))
            .filter((item) => direction > 0
                ? item.left > currentScroll + 1
                : item.left < currentScroll - 1);
        const target = candidates.reduce((closest, candidate) => {
            if (!closest) {
                return candidate;
            }
            return direction > 0
                ? (candidate.left < closest.left ? candidate : closest)
                : (candidate.left > closest.left ? candidate : closest);
        }, null);
        if (!target) {
            console.error("Não foi possível localizar a capa do álbum selecionado.");
            return;
        }

        const left = target.left;
        albumTrack.scrollTo({ left, behavior: "smooth" });
    }

    function renderDialogPhoto(index) {
        const photo = activeDialogPhotos[index];
        if (!photo) {
            console.error("Não foi possível localizar a foto selecionada no álbum.");
            return;
        }

        activeDialogPhotoIndex = index;
        const renderToken = ++dialogPhotoRenderToken;
        const preload = new Image();
        preload.decoding = "async";
        preload.draggable = false;
        preload.className = dialogImage.className;
        preload.style.objectPosition = photo.position || "center";
        preload.alt = photo.alt;

        const restoreDisplayedPhoto = () => {
            if (renderToken !== dialogPhotoRenderToken) {
                return;
            }

            const displayedIndex = Number(dialogImage.dataset.photoIndex);
            if (Number.isInteger(displayedIndex)) {
                activeDialogPhotoIndex = displayedIndex;
                updateDialogPhotoSelection(displayedIndex);
            }
        };
        const commitPhoto = () => {
            if (renderToken !== dialogPhotoRenderToken) {
                return;
            }

            preload.onload = null;
            preload.onerror = null;
            preload.dataset.portfolioDialogImage = "";
            preload.dataset.photoIndex = String(index);
            dialogImage.replaceWith(preload);
            dialogImage = preload;
            dialogTitle.textContent = activeAlbum ? activeAlbum.title : (photo.person || activeWork.title);
            updateDialogPhotoSelection(index);
        };
        const showPhotoAfterDecode = () => {
            if (typeof preload.decode === "function") {
                preload.decode().then(commitPhoto).catch(() => {
                    if (renderToken === dialogPhotoRenderToken) {
                        console.error(`Não foi possível decodificar a foto selecionada no portfólio: ${photo.src}`);
                        restoreDisplayedPhoto();
                    }
                });
                return;
            }
            commitPhoto();
        };
        preload.onload = showPhotoAfterDecode;
        preload.onerror = () => {
            if (renderToken === dialogPhotoRenderToken) {
                console.error(`Não foi possível preparar a foto selecionada no portfólio: ${photo.src}`);
                restoreDisplayedPhoto();
            }
        };
        preload.src = photo.src;
    }

    function updateDialogPhotoSelection(index) {
        dialogPosition.textContent =
            `${String(index + 1).padStart(2, "0")} / ${String(activeDialogPhotos.length).padStart(2, "0")}`;
        dialogPreviousButton.disabled = activeDialogPhotos.length < 2;
        dialogNextButton.disabled = activeDialogPhotos.length < 2;
        dialogThumbnails.querySelectorAll("button").forEach((button, buttonIndex) => {
            button.setAttribute("aria-pressed", String(buttonIndex === index));
        });
    }

    function showDialogPhoto(index) {
        if (!activeDialogPhotos.length) {
            return;
        }

        renderDialogPhoto((index + activeDialogPhotos.length) % activeDialogPhotos.length);
    }

    function openGallery({ title, occasion, credit, photos, work = null, album = null }, trigger) {
        if (typeof dialog.showModal !== "function") {
            console.error("Este navegador não oferece suporte à visualização modal do portfólio.");
            return;
        }

        activeWork = work;
        activeAlbum = album;
        activeTrigger = trigger;
        activeDialogPhotos = [...photos];
        dialog.returnValue = "";
        dialogTitle.textContent = title;
        dialogOccasion.textContent = occasion || "";
        dialogOccasion.hidden = !occasion;
        dialogCredit.textContent = credit || "";
        dialogCredit.hidden = !credit;
        referenceLink.hidden = !work;

        stopFeatureCycle();
        stopAlbumMotion();
        dialogThumbnails.replaceChildren(...photos.map((photo, index) => {
            const button = document.createElement("button");
            button.className = "beaute-portfolio-dialog__thumbnail";
            button.type = "button";
            button.setAttribute(
                "aria-label",
                `Ver foto ${index + 1} de ${photos.length}: ${photo.person || title}`
            );
            button.setAttribute("aria-pressed", String(index === 0));
            const thumbnail = document.createElement("img");
            thumbnail.alt = "";
            thumbnail.decoding = "async";
            thumbnail.draggable = false;
            setImageSource(thumbnail, photo.src, "", photo.position, index === 0 ? "eager" : "lazy");
            button.append(thumbnail);
            button.addEventListener("click", () => showDialogPhoto(index));
            return button;
        }));
        showDialogPhoto(0);
        dialog.showModal();
    }

    function openWork(work, trigger) {
        openGallery({
            title: work.title,
            occasion: work.occasion,
            credit: work.credit,
            photos: getPhotos(work),
            work
        }, trigger);
    }

    function openAlbum(album, trigger) {
        activeAlbumIndex = validAlbums.indexOf(album);
        openGallery({ title: album.title, photos: album.photos, album }, trigger);
    }

    featureMedia.addEventListener("click", (event) => {
        if (suppressFeatureClick) {
            event.preventDefault();
            event.stopPropagation();
            suppressFeatureClick = false;
            window.clearTimeout(featureClickResetTimer);
            return;
        }
        const openButton = event.target instanceof Element
            ? event.target.closest("[data-work-id]")
            : null;
        if (!openButton || !featureMedia.contains(openButton)) {
            return;
        }
        const work = validWorks.find((item) => item.id === openButton.dataset.workId);
        if (work) {
            openWork(work, openButton);
        }
    });
    dialogClose.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
    dialog.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            dialog.close();
        } else if (
            activeDialogPhotos.length > 1 &&
            !(event.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))
        ) {
            if (event.key === "ArrowLeft") {
                event.preventDefault();
                showDialogPhoto(activeDialogPhotoIndex - 1);
            } else if (event.key === "ArrowRight") {
                event.preventDefault();
                showDialogPhoto(activeDialogPhotoIndex + 1);
            }
        }
    });
    dialog.addEventListener("close", () => {
        const clonedCard = activeTrigger?.closest(".beaute-editorial-album[aria-hidden='true']");
        if (clonedCard) {
            normalizeAlbumScroll();
            const originalCard = Array.from(albumTrack.children).find(
                (card) => card.dataset.albumId === clonedCard.dataset.albumId &&
                    !card.hasAttribute("aria-hidden")
            );
            (originalCard?.querySelector("button") || activeTrigger).focus({ preventScroll: true });
        } else {
            activeTrigger?.focus({ preventScroll: true });
        }
        activeTrigger = null;
        activeWork = null;
        activeAlbum = null;
        activeDialogPhotos = [];
        scheduleFeatureCycle(true);
        resumeAlbumMotion();
    });
    referenceLink.addEventListener("click", (event) => {
        event.preventDefault();
        if (activeWork) {
            const selectedPhoto = getPhotos(activeWork)[Number(dialogImage.dataset.photoIndex) || 0];
            const referenceName = selectedPhoto?.person || activeWork.title;
            const reference = `Quero usar este look como referência: ${referenceName}`;
            try {
                window.sessionStorage.setItem("beaute-pre-atendimento-reference", reference);
            } catch (error) {
                console.warn("Não foi possível guardar a referência para esta navegação.", error);
            }
        } else {
            console.error("Não foi possível identificar a produção selecionada.");
        }
        dialog.close();
        window.location.assign(referenceLink.href);
    });
    previousButton.addEventListener("click", () => selectFeature(-1));
    nextButton.addEventListener("click", () => selectFeature(1));
    albumPreviousButton.addEventListener("click", () => {
        stopAlbumMotion();
        selectAlbum(activeAlbumIndex - 1, -1);
        resumeAlbumMotion(ALBUM_SCROLL_MANUAL_SETTLE);
    });
    albumNextButton.addEventListener("click", () => {
        stopAlbumMotion();
        selectAlbum(activeAlbumIndex + 1, 1);
        resumeAlbumMotion(ALBUM_SCROLL_MANUAL_SETTLE);
    });
    albumPauseButton.addEventListener("click", () => {
        isAlbumMotionPaused = !isAlbumMotionPaused;
        updateAlbumPauseButton();
        if (isAlbumMotionPaused) {
            stopAlbumMotion();
        } else {
            resumeAlbumMotion();
        }
    });
    albumTrack.addEventListener("pointerdown", (event) => {
        if (event.isPrimary && (event.pointerType !== "mouse" || event.button === 0)) {
            stopAlbumMotion();
            albumPointerStart = {
                x: event.clientX,
                y: event.clientY,
                moved: false,
                horizontal: false
            };
        }
    });
    albumTrack.addEventListener("pointermove", (event) => {
        if (!albumPointerStart) {
            return;
        }

        const deltaX = event.clientX - albumPointerStart.x;
        const deltaY = event.clientY - albumPointerStart.y;
        albumPointerStart.moved =
            albumPointerStart.moved || Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8;
        albumPointerStart.horizontal = albumPointerStart.horizontal ||
            (Math.abs(deltaX) > 8 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15);
    });
    albumTrack.addEventListener("pointerup", (event) => {
        if (!albumPointerStart) {
            return;
        }

        const start = albumPointerStart;
        const deltaX = event.clientX - start.x;
        albumPointerStart = null;
        if (start.moved) {
            suppressAlbumClick = true;
            window.clearTimeout(albumClickResetTimer);
            albumClickResetTimer = window.setTimeout(() => {
                suppressAlbumClick = false;
            }, 500);
        }
        const deltaY = event.clientY - start.y;
        if (
            start.horizontal &&
            Math.abs(deltaX) > 42 &&
            Math.abs(deltaX) > Math.abs(deltaY) * 1.15 &&
            validAlbums.length > 1
        ) {
            const stepWidth = Math.max(1, albumTrack.clientWidth * 0.86);
            const steps = Math.max(1, Math.round(Math.abs(deltaX) / stepWidth));
            const direction = deltaX < 0 ? 1 : -1;
            selectAlbum(activeAlbumIndex + direction * steps, direction);
        }
        resumeAlbumMotion(ALBUM_SCROLL_MANUAL_SETTLE);
    });
    albumTrack.addEventListener("pointercancel", () => {
        albumPointerStart = null;
        resumeAlbumMotion();
    });
    albumTrack.addEventListener("click", (event) => {
        if (suppressAlbumClick) {
            event.preventDefault();
            event.stopPropagation();
            suppressAlbumClick = false;
            window.clearTimeout(albumClickResetTimer);
        }
    }, true);
    albumTrack.addEventListener("scroll", () => {
        const trackLeft = albumTrack.getBoundingClientRect().left;
        let closestIndex = 0;
        let closestDistance = Infinity;
        Array.from(albumTrack.children).forEach((card, index) => {
            const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);
            if (distance < closestDistance) {
                closestIndex = validAlbums.findIndex((album) => album.id === card.dataset.albumId);
                closestDistance = distance;
            }
        });
        if (closestIndex >= 0) {
            activeAlbumIndex = closestIndex;
        }
    }, { passive: true });
    dialogPreviousButton.addEventListener("click", () => showDialogPhoto(activeDialogPhotoIndex - 1));
    dialogNextButton.addEventListener("click", () => showDialogPhoto(activeDialogPhotoIndex + 1));
    dialogImageStage.addEventListener("pointerdown", (event) => {
        if (event.target === dialogImage && event.isPrimary && event.pointerType !== "mouse") {
            dialogPointerStart = { x: event.clientX, y: event.clientY };
        }
    });
    dialogImageStage.addEventListener("pointerup", (event) => {
        if (!dialogPointerStart) {
            return;
        }

        const deltaX = event.clientX - dialogPointerStart.x;
        const deltaY = event.clientY - dialogPointerStart.y;
        dialogPointerStart = null;
        if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
            showDialogPhoto(activeDialogPhotoIndex + (deltaX < 0 ? 1 : -1));
        }
    });
    dialogImageStage.addEventListener("pointercancel", () => {
        dialogPointerStart = null;
    });
    section.addEventListener("keydown", (event) => {
        if (
            featuredWorks.length < 2 ||
            !(feature.contains(event.target) || controls.contains(event.target)) ||
            (event.target instanceof HTMLElement &&
                (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)))
        ) {
            return;
        }

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            selectFeature(-1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            selectFeature(1);
        }
    });
    featureMedia.addEventListener("pointerdown", (event) => {
        if (event.isPrimary && (event.pointerType !== "mouse" || event.button === 0)) {
            stopFeatureCycle();
            pointerStart = { x: event.clientX, y: event.clientY };
        }
    });
    featureMedia.addEventListener("pointerup", (event) => {
        if (!pointerStart || featuredWorks.length < 2) {
            pointerStart = null;
            return;
        }

        const deltaX = event.clientX - pointerStart.x;
        const deltaY = event.clientY - pointerStart.y;
        pointerStart = null;
        if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
            suppressFeatureClick = true;
            window.clearTimeout(featureClickResetTimer);
            featureClickResetTimer = window.setTimeout(() => {
                suppressFeatureClick = false;
            }, 500);
            selectFeature(deltaX < 0 ? 1 : -1);
        } else {
            scheduleFeatureCycle();
        }
    });
    featureMedia.addEventListener("pointercancel", () => {
        pointerStart = null;
        scheduleFeatureCycle();
    });

    feature.addEventListener("mouseenter", () => {
        if (!hoverPointerPreference.matches) {
            return;
        }

        isPointerOverFeature = true;
        stopFeatureCycle();
    });
    feature.addEventListener("mouseleave", () => {
        isPointerOverFeature = false;
        scheduleFeatureCycle();
    });
    feature.addEventListener("focusin", (event) => {
        isFeatureFocused = isKeyboardFocused(event.target);
        if (isFeatureFocused) {
            stopFeatureCycle();
        } else {
            scheduleFeatureCycle();
        }
    });
    feature.addEventListener("focusout", (event) => {
        if (!feature.contains(event.relatedTarget)) {
            isFeatureFocused = false;
            scheduleFeatureCycle();
        }
    });
    controls.addEventListener("focusin", (event) => {
        isControlsFocused = isKeyboardFocused(event.target);
        if (isControlsFocused) {
            stopFeatureCycle();
        } else {
            scheduleFeatureCycle();
        }
    });
    controls.addEventListener("focusout", (event) => {
        if (!controls.contains(event.relatedTarget)) {
            isControlsFocused = false;
            scheduleFeatureCycle();
        }
    });
    document.addEventListener("visibilitychange", () => {
        scheduleFeatureCycle();
        if (document.visibilityState === "visible") {
            resumeAlbumMotion();
        } else {
            stopAlbumMotion();
        }
    });
    if (!featuredWorks.length) {
        feature.hidden = true;
        controls.hidden = true;
    } else {
        feature.hidden = false;
        featureEmpty.hidden = true;
        controls.hidden = featuredWorks.length < 2;
        featuredWorks.forEach((work) => {
            getPhotos(work).forEach((photo) => {
                const preload = new Image();
                preload.decoding = "async";
                preload.src = photo.src;
            });
        });
        renderFeature();
        window.addEventListener("resize", () => {
            if (isFeatureTransitioning) {
                return;
            }
            featureTrack.style.transition = "none";
            const activeSlide = featureTrack.querySelector('[data-offset="0"]');
            if (activeSlide) {
                featureTrack.style.transform =
                    `translate3d(${centerFeatureSlide(activeSlide)}px, -50%, 0)`;
            }
        }, { passive: true });
        if ("IntersectionObserver" in window) {
            const featureObserver = new IntersectionObserver((entries) => {
                isFeatureInView = entries.some((entry) => entry.isIntersecting);
                scheduleFeatureCycle();
            }, { threshold: 0.2 });
            featureObserver.observe(feature);
        }
        scheduleFeatureCycle();
    }

    renderAlbums();
    if (validAlbums.length > 1 && "IntersectionObserver" in window) {
        const albumObserver = new IntersectionObserver((entries) => {
            isAlbumInView = entries.some((entry) => entry.isIntersecting);
            if (isAlbumInView) {
                resumeAlbumMotion();
            } else {
                stopAlbumMotion();
            }
        }, { threshold: 0.2 });
        albumObserver.observe(albumGallery);
    }
    resumeAlbumMotion();
})();
