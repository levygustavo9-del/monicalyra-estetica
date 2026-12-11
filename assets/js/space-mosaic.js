(() => {
    const mosaic = document.querySelector("[data-space-mosaic]");

    if (!mosaic) {
        return;
    }

    const tiles = Array.from(mosaic.querySelectorAll("[data-space-tile]"));

    if (!tiles.length) {
        console.error("O mosaico do espaço não possui células para animar.");
        return;
    }

    if (mosaic.hasAttribute("data-beaute-team-mosaic")) {
        const dialog = mosaic.querySelector("#beaute-team-dialog");
        const dialogImage = mosaic.querySelector("[data-space-dialog-image]");
        const dialogKicker = mosaic.querySelector("[data-space-dialog-kicker]");
        const dialogTitle = mosaic.querySelector("[data-space-dialog-title]");
        const dialogDescription = mosaic.querySelector("[data-space-dialog-description]");
        const dialogNotice = mosaic.querySelector("[data-space-dialog-notice]");
        const dialogPeople = mosaic.querySelector("[data-space-dialog-people]");
        const dialogClose = mosaic.querySelector("[data-space-dialog-close]");
        const dialogTriggers = Array.from(mosaic.querySelectorAll("[data-space-dialog-trigger]"));
        const dialogDetails = {
            team: {
                kicker: "Equipe Beauté",
                title: "Quem cuida da sua produção",
                description: "Conheça as pessoas que participam da preparação de maquiagem, penteado e apoio à produção.",
                notice: true,
                people: [
                    { name: "Marina Duarte", role: "Maquiadora", info: "Atua na criação e finalização da maquiagem." },
                    { name: "Luiza Martins", role: "Penteadista", info: "Prepara penteados alinhados à proposta da ocasião." },
                    { name: "Camila Nogueira", role: "Assistente de beleza", info: "Apoia a organização dos materiais e o fluxo da produção." },
                    { name: "Isabela Rocha", role: "Maquiadora", info: "Contribui com a preparação da pele e os acabamentos." },
                    { name: "Ana Clara Freitas", role: "Penteadista", info: "Participa da preparação e finalização dos cabelos." },
                    { name: "Rafael Mendes", role: "Assistente de produção", info: "Apoia a organização do atendimento no local." },
                    { name: "Beatriz Costa", role: "Maquiadora", info: "Colabora na execução da proposta de beleza." },
                    { name: "Júlia Almeida", role: "Profissional de penteados", info: "Ajuda a compor penteados para diferentes ocasiões." },
                    { name: "Sofia Ribeiro", role: "Assistente de beleza", info: "Auxilia na preparação dos materiais e do espaço." }
                ]
            },
            equipment: {
                kicker: "Materiais de atendimento",
                title: "O que levamos",
                description: "A maleta reúne produtos de maquiagem, pincéis e ferramentas de apoio para a produção. Os itens são organizados conforme os serviços e detalhes combinados para a ocasião."
            },
            arrival: {
                kicker: "Atendimento no local",
                title: "Chegada ao local",
                description: "A equipe leva os materiais de maquiagem e penteado até o endereço combinado. Horário, local e detalhes de acesso são alinhados previamente com a profissional."
            }
        };

        if (
            !dialog ||
            !dialogImage ||
            !dialogKicker ||
            !dialogTitle ||
            !dialogDescription ||
            !dialogNotice ||
            !dialogPeople ||
            !dialogClose ||
            !dialogTriggers.length
        ) {
            console.error("Não foi possível inicializar as informações dos cards da equipe Beauté.");
        } else {
            let activeTrigger = null;

            function openDialog(trigger) {
                const details = dialogDetails[trigger.dataset.spaceDialog];
                const image = trigger.closest(".beaute-team-card")?.querySelector("[data-space-tile] img");
                if (!details || !image) {
                    console.error("Não foi possível localizar as informações deste card da equipe Beauté.");
                    return;
                }

                activeTrigger = trigger;
                dialogImage.src = image.currentSrc || image.src;
                dialogImage.alt = image.alt;
                dialogKicker.textContent = details.kicker;
                dialogTitle.textContent = details.title;
                dialogDescription.textContent = details.description;
                dialogNotice.hidden = !details.notice;
                dialogPeople.hidden = !details.people;
                dialogPeople.replaceChildren();

                if (details.people) {
                    details.people.forEach((person) => {
                        const item = document.createElement("li");
                        const name = document.createElement("strong");
                        const info = document.createElement("p");
                        name.textContent = `${person.name} — ${person.role}`;
                        info.textContent = person.info;
                        item.append(name, info);
                        dialogPeople.append(item);
                    });
                }

                dialog.showModal();
            }

            dialogTriggers.forEach((trigger) => {
                trigger.addEventListener("click", () => openDialog(trigger));
            });

            dialog.addEventListener("keydown", (event) => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    dialog.close();
                }
            });

            dialogClose.addEventListener("click", () => dialog.close());
            dialog.addEventListener("click", (event) => {
                if (event.target === dialog) {
                    dialog.close();
                }
            });
            dialog.addEventListener("close", () => {
                if (activeTrigger) {
                    activeTrigger.focus();
                    activeTrigger = null;
                }
            });
        }

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            tiles.forEach((tile) => tile.classList.remove("is-word"));
            return;
        }

        tiles.forEach((tile) => tile.classList.add("is-word"));

        let started = false;
        let nextTile = 0;
        let intervalId = 0;

        function stopSequence() {
            window.clearInterval(intervalId);
            intervalId = 0;
        }

        function syncSequence() {
            if (!started || intervalId || nextTile >= tiles.length) {
                return;
            }

            intervalId = window.setInterval(() => {
                tiles[nextTile].classList.remove("is-word");
                nextTile += 1;

                if (nextTile >= tiles.length) {
                    stopSequence();
                }
            }, 1800);
        }

        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver((entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    started = true;
                    syncSequence();
                }
            }, { threshold: 0.08 });

            observer.observe(mosaic.querySelector(".space-mosaic") || mosaic);
        } else {
            started = true;
            syncSequence();
        }

        return;
    }

    let active = true;
    let nextTile = 0;
    let intervalId = 0;

    function stopSequence() {
        window.clearInterval(intervalId);
        intervalId = 0;
    }

    function syncSequence() {
        if (!active) {
            stopSequence();
            return;
        }

        if (intervalId) {
            return;
        }

        intervalId = window.setInterval(() => {
            tiles[nextTile].classList.toggle("is-word");
            nextTile = (nextTile + 1) % tiles.length;
        }, 1800);
    }

    function updateVisibility() {
        const bounds = mosaic.getBoundingClientRect();
        active = bounds.bottom > 0 && bounds.top < window.innerHeight;
        syncSequence();
    }

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            if (!document.hidden) {
                active = entries.some((entry) => entry.isIntersecting);
            }

            syncSequence();
        }, { threshold: 0.08 });

        observer.observe(mosaic);
    }

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            updateVisibility();
        }
    });

    syncSequence();
})();
