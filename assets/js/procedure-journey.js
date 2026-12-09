(() => {
    const journeyList = document.querySelector("[data-journey-list]");

    if (!journeyList) {
        console.error("Não foi possível inicializar a jornada de atendimento.");
        return;
    }

    const journeySteps = document.body.dataset.serviceArea === "beaute" ? [
        {
            number: "01",
            title: "Primeiro contato",
            description: "Conte a ocasião, a data e o serviço que você tem em mente. Compartilhe também o resultado que deseja e qualquer detalhe importante para entender o que procura."
        },
        {
            number: "02",
            title: "Alinhamento",
            description: "Compartilhe suas referências, preferências e expectativas para a produção. Conversem sobre cores, acabamento e detalhes que ajudam a definir o estilo ideal para você."
        },
        {
            number: "03",
            title: "Planejamento",
            description: "Disponibilidade e detalhes da produção são conversados diretamente com a profissional. Alinhem os serviços escolhidos, a sequência do atendimento e os preparativos necessários."
        },
        {
            number: "04",
            title: "Sua produção",
            description: "Maquiagem e penteado são realizados conforme o estilo e a ocasião combinados. Cada etapa segue as escolhas definidas no planejamento, com atenção ao acabamento e ao seu conforto."
        },
        {
            number: "05",
            title: "Preparação para o momento",
            description: "As orientações pertinentes à produção são alinhadas com a profissional. Revise os últimos detalhes e prepare-se para aproveitar a ocasião com tranquilidade."
        },
        {
            number: "06",
            title: "Próxima ocasião",
            description: "Consulte a disponibilidade e alinhe os detalhes para reservar sua próxima produção.",
            action: {
                label: "Solicitar agendamento",
                href: "#contato"
            }
        }
    ] : [
        {
            number: "01",
            title: "O primeiro contato",
            description: "Você conhece a marca e entra em contato pelo Instagram, WhatsApp, site, por indicação ou presencialmente."
        },
        {
            number: "02",
            title: "Atendimento personalizado",
            description: "Entendemos suas expectativas, necessidades e objetivos, esclarecendo as primeiras dúvidas."
        },
        {
            number: "03",
            title: "Agendamento e preparação",
            description: "Organizamos as próximas etapas do atendimento e as orientações necessárias."
        },
        {
            number: "04",
            title: "Dia do procedimento",
            description: "Você é recebida para a realização do procedimento, com atenção, cuidado e profissionalismo."
        },
        {
            number: "05",
            title: "Acompanhamento",
            description: "Após o procedimento, são fornecidas orientações e acompanhamento conforme as necessidades do atendimento."
        },
        {
            number: "06",
            title: "Seu próximo passo",
            description: "Vamos planejar a continuidade do seu cuidado de acordo com as suas necessidades.",
            action: {
                label: "Agendar pelo WhatsApp",
                href: "#contato",
                whatsapp: true
            }
        }
    ];

    const steps = journeySteps.map((step, index) => {
        const item = document.createElement("li");
        item.className = "journey-step";
        item.dataset.journeyStep = String(index);

        const marker = document.createElement("span");
        marker.className = "journey-marker";
        marker.textContent = step.number;
        marker.setAttribute("aria-hidden", "true");

        const copy = document.createElement("div");
        copy.className = "journey-step-copy";

        const title = document.createElement("h3");
        title.className = "journey-step-title";
        title.textContent = step.title;

        const description = document.createElement("p");
        description.className = "journey-step-description";
        description.textContent = step.description;

        copy.append(title, description);
        if (step.action) {
            const action = document.createElement("a");
            action.className = "journey-step-cta";
            action.href = step.action.href;
            action.textContent = step.action.label;
            if (step.action.whatsapp) {
                action.dataset.whatsappLink = "";
            }

            const arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            arrow.setAttribute("viewBox", "0 0 24 24");
            arrow.setAttribute("fill", "none");
            arrow.setAttribute("stroke", "currentColor");
            arrow.setAttribute("stroke-width", "1.6");
            arrow.setAttribute("aria-hidden", "true");

            const arrowPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
            arrowPath.setAttribute("d", "M4 12h15m-6-6 6 6-6 6");
            arrow.append(arrowPath);
            action.append(arrow);
            copy.append(action);
            item.classList.add("journey-step--cta");
        }

        item.append(marker, copy);
        journeyList.append(item);

        return item;
    });

    const markers = steps.map((step) => step.querySelector(".journey-marker"));
    const stepCopies = steps.map((step) => step.querySelector(".journey-step-copy"));
    const journeySection = journeyList.closest(".journey");
    const journeyArtwork = journeySection?.querySelector(".journey-artwork");
    const journeyHeading = journeySection?.querySelector(".journey-heading-main");
    let activeIndex = -1;
    let currentProgress = 0;
    let animationFrame = 0;
    let lastFrameTime = 0;

    function setActiveStep(nextIndex) {
        if (nextIndex === activeIndex) {
            return;
        }

        activeIndex = nextIndex;
        steps.forEach((item, index) => {
            const isActive = index === activeIndex;
            item.classList.toggle("is-active", isActive);

            if (isActive) {
                item.setAttribute("aria-current", "step");
            } else {
                item.removeAttribute("aria-current");
            }
        });
    }

    function updateProgress(timestamp = performance.now()) {
        animationFrame = 0;

        const listBounds = journeyList.getBoundingClientRect();
        const firstMarker = markers[0].getBoundingClientRect();
        const lastMarker = markers[markers.length - 1].getBoundingClientRect();
        const firstCenter = firstMarker.top + firstMarker.height / 2;
        const lastCenter = lastMarker.top + lastMarker.height / 2;
        const lineLength = lastCenter - firstCenter;
        const lineStart = firstCenter - listBounds.top;
        const lineEnd = listBounds.bottom - lastCenter;

        journeyList.style.setProperty("--journey-line-start", `${lineStart}px`);
        journeyList.style.setProperty("--journey-line-end", `${lineEnd}px`);

        const readingPoint = window.innerHeight * 0.54;
        const targetProgress = lineLength > 0
            ? Math.min(1, Math.max(0, (readingPoint - firstCenter) / lineLength))
            : 0;
        const remainingProgress = targetProgress - currentProgress;
        const elapsedTime = lastFrameTime
            ? Math.min((timestamp - lastFrameTime) / 1000, 0.05)
            : 1 / 60;
        lastFrameTime = timestamp;

        currentProgress = Math.abs(remainingProgress) < 0.001
            ? targetProgress
            : currentProgress + remainingProgress * (1 - Math.exp(-elapsedTime / 0.4));

        journeyList.style.setProperty("--journey-progress", String(currentProgress));
        const progressPosition = currentProgress * (steps.length - 1);
        const isWideScreen = window.innerWidth >= 768;
        const parallaxRange = isWideScreen
            ? Math.max(440, Math.min(600, window.innerWidth * 0.5))
            : Math.max(180, Math.min(330, window.innerWidth * 0.32));
        const headingParallaxOffset = currentProgress * (isWideScreen ? -96 : -56);
        journeyHeading?.style.setProperty("--journey-heading-parallax", `${headingParallaxOffset.toFixed(2)}px`);
        stepCopies.forEach((copy, index) => {
            const distance = Math.abs(progressPosition - index);
            const proximity = Math.max(0, 1 - distance);
            const focus = proximity * proximity * (3 - 2 * proximity);

            copy.style.setProperty("--journey-step-focus-percent", `${(focus * 100).toFixed(1)}%`);
            copy.style.setProperty("--journey-step-opacity", (0.14 + focus * 0.86).toFixed(3));
            copy.style.setProperty("--journey-step-offset", `${((1 - focus) * 30).toFixed(2)}px`);
        });
        if (journeyArtwork) {
            journeyArtwork.style.setProperty("--journey-parallax-rings-x", `${(currentProgress * parallaxRange * -0.3).toFixed(2)}px`);
            journeyArtwork.style.setProperty("--journey-parallax-rings", `${(currentProgress * parallaxRange * 0.75).toFixed(2)}px`);
            journeyArtwork.style.setProperty("--journey-parallax-arcs-x", `${(currentProgress * parallaxRange * 0.5).toFixed(2)}px`);
            journeyArtwork.style.setProperty("--journey-parallax-arcs", `${(currentProgress * parallaxRange * -0.9).toFixed(2)}px`);
            journeyArtwork.style.setProperty("--journey-parallax-details-x", `${(currentProgress * parallaxRange * 0.8).toFixed(2)}px`);
            journeyArtwork.style.setProperty("--journey-parallax-details", `${(currentProgress * parallaxRange * 1.1).toFixed(2)}px`);
        }
        setActiveStep(Math.min(steps.length - 1, Math.round(currentProgress * (steps.length - 1))));

        if (Math.abs(targetProgress - currentProgress) >= 0.001) {
            animationFrame = window.requestAnimationFrame(updateProgress);
        }
    }

    function scheduleProgressUpdate() {
        if (!animationFrame) {
            animationFrame = window.requestAnimationFrame(updateProgress);
        }
    }

    window.addEventListener("scroll", scheduleProgressUpdate, { passive: true });
    window.addEventListener("resize", scheduleProgressUpdate);
    updateProgress();
})();
