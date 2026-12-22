(() => {
    const catalog = window.monicaTreatmentCatalog;
    const treatments = Array.isArray(catalog) ? catalog : [];
    const treatmentsById = new Map(treatments.map((treatment) => [treatment.id, treatment]));
    if (!Array.isArray(catalog)) {
        console.error("O catálogo de tratamentos não foi carregado para a assistente virtual.");
    }

    const treatmentCategories = [
        {
            id: "facial",
            label: "Face e pele",
            treatmentIds: [
                "bioestimuladores", "hidragloss", "skinbooster", "preenchimento-facial",
                "peelings", "toxina-botulinica", "fios-pdo"
            ]
        },
        {
            id: "corporal",
            label: "Corpo",
            treatmentIds: [
                "enzimas-metabolicas", "emagrecimento-intradermoterapia",
                "harmonizacao-corporal", "tratamento-flacidez"
            ]
        },
        {
            id: "capilar",
            label: "Capilar",
            treatmentIds: ["tratamento-capilar"]
        },
        {
            id: "outros",
            label: "Outros cuidados",
            treatmentIds: ["prp", "nutraceuticos"]
        }
    ];

    const beautyServices = [
        {
            id: "maquiagem",
            label: "Maquiagem",
            description: "Uma produção que valoriza seus traços e sua personalidade. A Beauté oferece maquiagem para diferentes ocasiões, como noivas, madrinhas, editoriais e ensaios. Converse com a equipe para alinhar proposta, data e valores."
        },
        {
            id: "cabelo-penteado",
            label: "Cabelos e penteados",
            description: "Cabelos e penteados com formas, texturas e acabamentos pensados para seu estilo e ocasião. Converse com a equipe para alinhar a produção, a data e os valores."
        }
    ];

    const beautyOccasionPattern = /\b(noiva|noivas|madrinha|madrinhas|editorial|editoriais|ensaio|ensaios)\b/;

    const needMatches = [
        {
            pattern: /\bmanchas?\b|\bmelasma\b|\bpigmentacao\b/,
            ids: ["peelings"]
        },
        {
            pattern: /\bflacidez\b|\bfirmeza\b/,
            ids: ["tratamento-flacidez", "bioestimuladores", "fios-pdo"]
        },
        {
            pattern: /\bqueda\b|\bcouro cabeludo\b|\bcabelo ralo\b|\bcapilar\b/,
            ids: ["tratamento-capilar", "prp"]
        },
        {
            pattern: /\bpele\b|\bhidratacao\b|\btextura\b|\bporos\b/,
            ids: ["skinbooster", "peelings", "bioestimuladores"]
        },
        {
            pattern: /\blabios?\b|\blabial\b/,
            ids: ["hidragloss", "preenchimento-facial"]
        },
        {
            pattern: /\brugas?\b|\blinhas de expressao\b|\bexpressao facial\b/,
            ids: ["toxina-botulinica", "preenchimento-facial"]
        },
        {
            pattern: /\bvolume\b|\bcontorno facial\b|\bharmonizacao facial\b/,
            ids: ["preenchimento-facial", "fios-pdo"]
        },
        {
            pattern: /\bemagrec\w*\b|\bgordura\b|\bcontorno corporal\b|\bmedidas\b/,
            ids: [
                "emagrecimento-intradermoterapia", "enzimas-metabolicas",
                "harmonizacao-corporal"
            ]
        }
    ];

    const createElement = (tagName, className, text) => {
        const element = document.createElement(tagName);
        if (className) {
            element.className = className;
        }
        if (text !== undefined) {
            element.textContent = text;
        }
        return element;
    };

    const createElementNS = (tagName, className) => {
        const element = document.createElementNS("http://www.w3.org/2000/svg", tagName);
        if (className) element.setAttribute("class", className);
        return element;
    };

    function createMLAssistantAnimation(root) {
        if (!root) return null;
        const trigger = root.querySelector(".ml-assistant__trigger");
        if (!trigger) return null;

        const supportsPointerEvents = "PointerEvent" in window;
        const canHover = () => {
            if (typeof window.matchMedia !== "function") return true;
            return window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches
                || window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        };
        const now = () => window.performance && typeof window.performance.now === "function"
            ? window.performance.now()
            : Date.now();
        const requestFrame = typeof window.requestAnimationFrame === "function"
            ? (callback) => window.requestAnimationFrame(callback)
            : (callback) => window.setTimeout(() => callback(now()), 16);
        const cancelFrame = typeof window.cancelAnimationFrame === "function"
            ? (frame) => window.cancelAnimationFrame(frame)
            : (frame) => window.clearTimeout(frame);
        const settings = {
            initialDelay: 5000,
            springFrequency: 12,
            liftDistance: 2
        };

        let progress = 1;
        let progressVelocity = 0;
        let progressTarget = 1;
        let lift = 0;
        let frameId = null;
        let lastFrameTime = 0;
        let initialTimer = null;
        let isHovered = false;
        let isKeyboardFocused = false;
        let isChatOpen = false;
        let initialPeriod = false;
        let started = false;
        const listeners = [];
        const listen = (target, type, handler) => {
            target.addEventListener(type, handler);
            listeners.push({ target, type, handler });
        };

        const clamp = (value) => Math.min(1, Math.max(0, value));
        const smootherstep = (value) => {
            const t = clamp(value);
            return t * t * t * (10 + t * (-15 + 6 * t));
        };

        function render(value) {
            progress = clamp(value);
            const detailsOpacity = smootherstep((progress - 0.82) / 0.18);
            root.style.setProperty("--ml-progress", progress.toFixed(6));
            root.style.setProperty("--ml-details", detailsOpacity.toFixed(6));
        }

        function animateTo(target) {
            progressTarget = target;
            if (Math.abs(target - progress) < 0.0001) {
                cancelFrame(frameId);
                frameId = null;
                progressVelocity = 0;
                render(target);
                return;
            }
            if (frameId !== null) return;
            lastFrameTime = now();
            frameId = requestFrame(tick);
        }

        function tick(now) {
            const deltaTime = Math.min((now - lastFrameTime) / 1000, 0.032);
            lastFrameTime = now;
            const offset = progress - progressTarget;
            const omega = settings.springFrequency;
            const coefficient = progressVelocity + omega * offset;
            const decay = Math.exp(-omega * deltaTime);
            const nextOffset = (offset + coefficient * deltaTime) * decay;
            progressVelocity = (progressVelocity - omega * coefficient * deltaTime) * decay;
            render(progressTarget + nextOffset);

            if (Math.abs(nextOffset) < 0.0008 && Math.abs(progressVelocity) < 0.008) {
                progressVelocity = 0;
                render(progressTarget);
                frameId = null;
                return;
            }
            frameId = requestFrame(tick);
        }

        function animateLift(target) {
            lift = target;
            root.style.setProperty("--ml-lift", `${lift}px`);
        }

        function updateState() {
            if (!started || isChatOpen) return;
            const shouldExpand = initialPeriod || isHovered || isKeyboardFocused;
            animateTo(shouldExpand ? 1 : 0);
            animateLift(isHovered ? -settings.liftDistance : 0);
        }

        function start() {
            if (started) return;
            started = true;
            initialPeriod = true;
            render(1);
            clearTimeout(initialTimer);
            initialTimer = window.setTimeout(() => {
                initialPeriod = false;
                updateState();
            }, settings.initialDelay);
        }

        function setChatOpen(open) {
            isChatOpen = Boolean(open);
            clearTimeout(initialTimer);
            initialPeriod = false;
            isHovered = false;
            isKeyboardFocused = false;
            animateLift(0);
            if (isChatOpen) {
                animateTo(0);
            } else {
                progressVelocity = 0;
                render(0);
            }
            trigger.setAttribute("aria-expanded", String(isChatOpen));
            trigger.setAttribute("aria-label", isChatOpen
                ? "Fechar atendimento virtual"
                : "Abrir atendimento virtual");
        }

        const handlePointerEnter = (event) => {
            if (!canHover() || (event.pointerType && event.pointerType !== "mouse") || isChatOpen) return;
            isHovered = true;
            updateState();
        };
        const handlePointerLeave = (event) => {
            if (event.pointerType && event.pointerType !== "mouse") return;
            isHovered = false;
            updateState();
        };
        if (supportsPointerEvents) {
            listen(trigger, "pointerenter", handlePointerEnter);
            listen(trigger, "pointerleave", handlePointerLeave);
        } else {
            listen(trigger, "mouseenter", handlePointerEnter);
            listen(trigger, "mouseleave", handlePointerLeave);
        }
        listen(trigger, "focus", () => {
            if (!trigger.matches(":focus-visible")) return;
            isKeyboardFocused = true;
            updateState();
        });
        listen(trigger, "blur", () => {
            isKeyboardFocused = false;
            updateState();
        });

        render(1);
        return {
            start,
            setChatOpen,
            destroy() {
                clearTimeout(initialTimer);
                cancelFrame(frameId);
                listeners.forEach(({ target, type, handler }) =>
                    target.removeEventListener(type, handler));
            }
        };
    }

    const normalize = (value) => value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();

    const inSubdirectory = /\/(?:pages|beaute)\//i.test(window.location.pathname);
    const siteRoot = new URL(inSubdirectory ? "../" : "./", document.baseURI);
    const isBeautyPage = document.body.dataset.serviceArea === "beaute";
    const imageUrl = (imagePath) => new URL(imagePath.replace(/^\.\//, ""), siteRoot).href;

    const launcher = createElement("button", "ml-assistant__trigger");
    launcher.type = "button";
    launcher.setAttribute("aria-label", "Conversar com a assistente virtual Mônica Lyra");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "assistant-chat-panel");
    const launcherRoot = createElement("div", "ml-assistant");
    const brand = createElement("span", "ml-assistant__brand");
    const monogramImage = createElement("img");
    monogramImage.src = imageUrl("imagens/monograma-ml.webp");
    monogramImage.alt = "";
    monogramImage.width = 1202;
    monogramImage.height = 751;
    monogramImage.draggable = false;
    monogramImage.decoding = "async";
    brand.append(monogramImage);

    const details = createElement("span", "ml-assistant__details");
    details.setAttribute("aria-hidden", "true");
    const divider = createElement("span", "ml-assistant__divider");
    const text = createElement("span", "ml-assistant__text", "Posso ajudar?");
    const icon = createElementNS("svg", "ml-assistant__icon");
    icon.setAttribute("viewBox", "0 0 28 28");
    icon.setAttribute("fill", "none");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    icon.innerHTML = '<path d="M4.1 19.8A11.3 11.3 0 1 1 8.1 23.8L2.8 25.2 4.1 19.8Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="14" r="1.15" fill="currentColor"/><circle cx="14" cy="14" r="1.15" fill="currentColor"/><circle cx="18" cy="14" r="1.15" fill="currentColor"/>';
    details.append(divider, text, icon);
    launcher.append(brand, details);
    launcherRoot.append(launcher);
    const assistantAnimation = createMLAssistantAnimation(launcherRoot);

    const startAssistantAfterTransition = () => {
        assistantAnimation?.start();
    };

    window.addEventListener("brand-transition-complete", startAssistantAfterTransition, { once: true });
    const transitionState = document.documentElement.dataset.brandTransitionState;
    if (!transitionState || transitionState === "idle" || transitionState === "complete") {
        window.requestAnimationFrame(startAssistantAfterTransition);
    }

    const panel = createElement("section", "assistant-chat-panel");
    panel.id = "assistant-chat-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-labelledby", "assistant-chat-title");
    panel.setAttribute("aria-hidden", "true");
    panel.inert = true;

    const header = createElement("header", "assistant-chat-header");
    const identity = createElement("div", "assistant-chat-identity");
    const identityMonogram = createElement("span", "assistant-chat-monogram");
    const identityImage = createElement("img", "assistant-chat-monogram-image");
    identityImage.src = monogramImage.src;
    identityImage.alt = "";
    identityImage.draggable = false;
    identityMonogram.append(identityImage);
    identityMonogram.setAttribute("aria-hidden", "true");
    const identityText = createElement("div", "assistant-chat-identity-text");
    const title = createElement("h2", "", "Mônica Lyra");
    title.id = "assistant-chat-title";
    const subtitle = createElement("span", "", "Assistente virtual");
    identityText.append(title, subtitle);
    identity.append(identityMonogram, identityText);

    const headerActions = createElement("div", "assistant-chat-header-actions");
    const resetButton = createElement("button", "assistant-chat-icon-button");
    resetButton.type = "button";
    resetButton.setAttribute("aria-label", "Reiniciar conversa");
    resetButton.title = "Reiniciar conversa";
    resetButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20 7v5h-5"/><path d="M19 12a7 7 0 1 1-2.05-4.95L20 12"/></svg>';

    const minimizeButton = createElement("button", "assistant-chat-icon-button");
    minimizeButton.type = "button";
    minimizeButton.setAttribute("aria-label", "Minimizar conversa");
    minimizeButton.title = "Minimizar";
    minimizeButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 12h14"/></svg>';

    const closeButton = createElement("button", "assistant-chat-icon-button");
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Fechar conversa");
    closeButton.title = "Fechar";
    closeButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    headerActions.append(resetButton, minimizeButton, closeButton);
    header.append(identity, headerActions);

    const thread = createElement("div", "assistant-chat-thread");
    thread.setAttribute("role", "log");
    thread.setAttribute("aria-label", "Conversa com a assistente virtual");
    thread.setAttribute("aria-live", "polite");
    thread.setAttribute("aria-relevant", "additions");

    const form = createElement("form", "assistant-chat-form");
    form.setAttribute("aria-label", "Enviar uma mensagem");
    const input = createElement("input", "assistant-chat-input");
    input.type = "text";
    input.name = "message";
    input.maxLength = 500;
    input.autocomplete = "off";
    input.placeholder = "Escreva sua mensagem...";
    input.setAttribute("aria-label", "Escreva sua mensagem");
    const sendButton = createElement("button", "assistant-chat-send");
    sendButton.type = "submit";
    sendButton.setAttribute("aria-label", "Enviar mensagem");
    sendButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
    form.append(input, sendButton);
    const privacyNote = createElement("p", "assistant-chat-note",
        "Não envie dados pessoais ou informações de saúde.");

    panel.append(header, thread, form, privacyNote);
    document.body.append(launcherRoot, panel);

    let activeTreatmentId = "";
    let activeBeautyService = "";
    let currentNeed = "";
    let visitorName = "";
    let awaitingName = true;
    let preRegistration = {};
    let preRegistrationStep = "";
    let currentTurn = null;
    let turnSequence = 0;
    let turnTimer = 0;
    let typingIndicator = null;
    let isThinking = false;
    const scrollToLatest = () => {
        thread.scrollTop = thread.scrollHeight;
    };

    const setThinking = (thinking) => {
        isThinking = thinking;
        panel.setAttribute("aria-busy", String(thinking));
        const waitingForChoice = [
            "disclosure", "area", "treatment-category", "treatment", "availability", "consent"
        ].includes(preRegistrationStep);
        input.disabled = thinking || waitingForChoice;
        sendButton.disabled = thinking || waitingForChoice;
        panel.querySelectorAll(".assistant-quick-reply").forEach((button) => {
            button.disabled = thinking || button.dataset.actionCompleted === "true";
        });
    };

    const showTypingIndicator = () => {
        if (typingIndicator) {
            return;
        }
        typingIndicator = createElement("div", "assistant-typing");
        typingIndicator.setAttribute("role", "status");
        typingIndicator.setAttribute("aria-label", "A assistente está digitando");
        typingIndicator.innerHTML = "<span></span><span></span><span></span>";
        thread.append(typingIndicator);
        scrollToLatest();
    };

    const hideTypingIndicator = () => {
        typingIndicator?.remove();
        typingIndicator = null;
    };

    const cancelCurrentTurn = () => {
        turnSequence += 1;
        window.clearTimeout(turnTimer);
        turnTimer = 0;
        currentTurn = null;
        hideTypingIndicator();
        thread.querySelectorAll(".assistant-message.is-pending").forEach((message) => message.remove());
        setThinking(false);
    };

    const addMessage = (role, text) => {
        const message = createElement("article", `assistant-message assistant-message--${role}`);
        const bubble = createElement("div", "assistant-message-bubble");
        const copy = createElement("p", "assistant-message-copy", text);
        bubble.append(copy);
        message.append(bubble);
        if (role === "assistant" && currentTurn) {
            message.classList.add("is-pending");
            message.setAttribute("aria-hidden", "true");
            currentTurn.messages.push(message);
        }
        thread.append(message);
        scrollToLatest();
        return bubble;
    };

    const revealTurnMessages = (turn, index = 0) => {
        if (turn.id !== turnSequence) {
            return;
        }

        if (index >= turn.messages.length) {
            hideTypingIndicator();
            turnTimer = 0;
            setThinking(false);
            return;
        }

        if (index > 0) {
            showTypingIndicator();
        }

        turnTimer = window.setTimeout(() => {
            if (turn.id !== turnSequence) {
                return;
            }

            hideTypingIndicator();
            const message = turn.messages[index];
            message.classList.remove("is-pending");
            message.removeAttribute("aria-hidden");
            message.classList.add("is-entering");
            window.requestAnimationFrame(() => message.classList.remove("is-entering"));
            scrollToLatest();
            revealTurnMessages(turn, index + 1);
        }, index === 0 ? 420 : 260);
    };

    const runAssistantTurn = (userText, response) => {
        if (isThinking) {
            return;
        }

        if (userText) {
            addMessage("user", userText);
        }
        setThinking(true);
        showTypingIndicator();
        const turn = { id: ++turnSequence, messages: [] };
        currentTurn = turn;
        response();
        currentTurn = null;
        revealTurnMessages(turn);
    };

    const addQuickReplies = (bubble, options, modifier = "") => {
        const replies = createElement("div", `assistant-quick-replies${modifier ? ` ${modifier}` : ""}`);
        options.forEach(({ label, action, value = "" }) => {
            const button = createElement("button", "assistant-quick-reply", label);
            button.type = "button";
            button.disabled = isThinking;
            button.dataset.chatAction = action;
            if (value) {
                button.dataset.chatValue = value;
            }
            replies.append(button);
        });
        bubble.append(replies);
        scrollToLatest();
    };

    const makeIntakeUrl = () => {
        const beautyService = beautyServices.find(({ label }) => label === activeBeautyService);
        const beautyPage = document.body.dataset.serviceArea === "beaute" && !activeTreatmentId;
        const isBeauty = Boolean(beautyService) || beautyPage;
        const path = isBeauty ? "beaute/pre-atendimento.html" : "pages/pre-atendimento.html";
        const url = new URL(path, siteRoot);
        const serviceId = beautyService
            ? (beautyService.id === "maquiagem" ? "makeup" : "hair")
            : activeTreatmentId;
        if (serviceId) {
            url.searchParams.set("service", serviceId);
        }
        return url.href;
    };

    const addIntakeLink = (bubble, label = "Iniciar pré-atendimento") => {
        const link = createElement("a", "assistant-intake-link", label);
        link.href = makeIntakeUrl();
        link.setAttribute("aria-label", "Abrir formulário de pré-atendimento");
        link.innerHTML += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
        bubble.append(link);
    };

    const addReturnOptions = (bubble) => {
        addQuickReplies(bubble, [
            { label: "Menu principal", action: "home" },
            { label: "Recomeçar conversa", action: "restart" }
        ]);
    };

    const showWelcome = () => {
        input.placeholder = "Seu primeiro nome";
        input.setAttribute("aria-label", "Seu primeiro nome");
        const welcomeMessage = isBeautyPage
            ? "Olá! Que bom ter você por aqui.\n\nSou a assistente virtual da Mônica Lyra Beauté. Posso te ajudar a conhecer produções de maquiagem, cabelos e penteados para noivas, madrinhas, editoriais e ensaios, além de orientar sobre o pré-atendimento.\n\nAntes de começarmos, como posso te chamar?"
            : "Olá! Que bom ter você por aqui.\n\nSou a assistente virtual da Mônica Lyra e estou aqui para te ajudar a conhecer nossos tratamentos, esclarecer suas dúvidas e encontrar o que você procura.\n\nAntes de começarmos, como posso te chamar?";
        const bubble = addMessage("assistant", welcomeMessage);
        addQuickReplies(bubble, [
            { label: "Prefiro seguir sem informar", action: "skip-name" }
        ]);
    };

    const showHome = () => {
        input.placeholder = "Ou escreva uma dúvida específica";
        input.setAttribute("aria-label", "Escreva uma dúvida específica");
        const bubble = addMessage("assistant", "Como posso te ajudar hoje?");
        addHomeOptions(bubble);
    };

    const addHomeOptions = (bubble) => {
        const options = isBeautyPage
            ? [
                { label: "Conhecer serviços Beauté", action: "beauty" },
                { label: "Encontrar uma produção para minha ocasião", action: "need" },
                { label: "Tirar uma dúvida", action: "questions" },
                { label: "Consultar valores ou disponibilidade", action: "booking" },
                { label: "Iniciar pré-atendimento", action: "pre-registration" }
            ]
            : [
                { label: "Conhecer tratamentos", action: "treatments" },
                { label: "Encontrar algo para o que desejo melhorar", action: "need" },
                { label: "Conhecer a Beauté", action: "beauty" },
                { label: "Tirar uma dúvida", action: "questions" },
                { label: "Consultar valores ou agendar", action: "booking" },
                { label: "Fazer pré-cadastro", action: "pre-registration" }
            ];
        addQuickReplies(bubble, options, "assistant-quick-replies--home");
    };

    const showTreatmentCategories = () => {
        if (!treatments.length) {
            addMessage("assistant", "Não consegui abrir o catálogo agora. Se preferir, posso te encaminhar à Mônica para conversar sobre as opções.");
            const bubble = thread.lastElementChild.querySelector(".assistant-message-bubble");
            addIntakeLink(bubble);
            addReturnOptions(bubble);
            return;
        }

        addMessage("assistant", "Claro! Na Estética, posso te mostrar as opções por tema. Se preferir, você também pode conhecer os serviços Beauté.");
        const bubble = thread.lastElementChild.querySelector(".assistant-message-bubble");
        addQuickReplies(bubble, [
            { label: "Estética", action: "aesthetic" },
            { label: "Beauté", action: "beauty" },
            { label: "Voltar ao menu", action: "home" }
        ]);
    };

    const categoryTreatments = (categoryId) => {
        const category = treatmentCategories.find(({ id }) => id === categoryId);
        if (!category) {
            return [];
        }
        return category.treatmentIds
            .map((id) => treatmentsById.get(id))
            .filter(Boolean);
    };

    const showTreatmentList = (categoryId = "all") => {
        const selectedCategory = treatmentCategories.find(({ id }) => id === categoryId)
            || (categoryId === "unassigned" ? { label: "Outros tratamentos" } : null);
        const groupedIds = new Set(treatmentCategories.flatMap(({ treatmentIds }) => treatmentIds));
        const list = categoryId === "all-treatments"
            ? treatments
            : categoryId === "unassigned"
                ? treatments.filter(({ id }) => !groupedIds.has(id))
                : categoryId === "all"
                    ? []
                    : categoryTreatments(categoryId);

        const intro = selectedCategory
            ? `Na categoria “${selectedCategory.label}”, encontrei estas opções. Se alguma chamar sua atenção, posso te contar um pouco mais.`
            : categoryId === "all-treatments"
                ? "Aqui estão os tratamentos de Estética cadastrados no site. Toque em um deles para conhecer os detalhes."
                : "Em Estética, os serviços estão organizados por tema. Qual deles você gostaria de conhecer?";
        addMessage("assistant", intro);
        const bubble = thread.lastElementChild.querySelector(".assistant-message-bubble");

        if (categoryId === "all") {
            const availableCategories = treatmentCategories.filter(({ treatmentIds }) =>
                treatmentIds.some((id) => treatmentsById.has(id)));
            if (treatments.some(({ id }) => !groupedIds.has(id))) {
                availableCategories.push({ id: "unassigned", label: "Outros tratamentos" });
            }
            addQuickReplies(bubble, availableCategories.map(({ id, label }) => ({
                label,
                action: "category",
                value: id
            })), "assistant-quick-replies--catalog");
            addQuickReplies(bubble, [
                { label: "Ver todos os tratamentos", action: "category", value: "all-treatments" },
                { label: "Voltar às áreas", action: "treatments" },
                { label: "Menu principal", action: "home" }
            ]);
            return;
        }

        if (!list.length) {
            bubble.append(createElement("p", "assistant-chat-unavailable",
                "Não encontrei itens cadastrados nesta categoria."));
        } else {
            addQuickReplies(bubble, list.map((treatment) => ({
                label: treatment.name,
                action: "treatment",
                value: treatment.id
            })), "assistant-quick-replies--catalog");
        }
        addQuickReplies(bubble, [
            { label: "Outras categorias", action: "category", value: "all" },
            { label: "Menu principal", action: "home" }
        ]);
    };

    const showTreatment = (treatmentId) => {
        const treatment = treatmentsById.get(treatmentId);
        if (!treatment) {
            addMessage("assistant", "Não encontrei esse serviço no catálogo. Posso te mostrar outras opções ou encaminhar sua dúvida à Mônica.");
            const bubble = thread.lastElementChild.querySelector(".assistant-message-bubble");
            addQuickReplies(bubble, [
                { label: "Contar o que procuro", action: "need" },
                { label: "Menu principal", action: "home" }
            ]);
            return;
        }

        activeTreatmentId = treatment.id;
        activeBeautyService = "";
        const bubble = addMessage("assistant", `Claro! Vou te apresentar o que está disponível sobre ${treatment.name}.`);
        const card = createElement("div", "assistant-treatment-card");
        const cardHeading = createElement("div", "assistant-treatment-heading");
        const image = createElement("img", "assistant-treatment-image");
        image.src = imageUrl(treatment.image);
        image.alt = treatment.alt || "";
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener("error", () => image.remove(), { once: true });
        const headingText = createElement("div", "assistant-treatment-heading-copy");
        headingText.append(
            createElement("span", "assistant-treatment-area", "Estética"),
            createElement("h3", "", treatment.name)
        );
        cardHeading.append(image, headingText);
        card.append(cardHeading, createElement("p", "assistant-treatment-summary", treatment.summary));

        const treatmentDetails = treatment.details || {};
        const appendDetail = (label, value, className = "assistant-treatment-detail") => {
            const items = Array.isArray(value)
                ? value.filter((item) => typeof item === "string" && item.trim())
                : [];
            const copy = typeof value === "string" ? value.trim() : "";
            if (!copy && !items.length) {
                return;
            }

            const detail = createElement("details", className);
            const summary = createElement("summary", "", label);
            const content = items.length ? createElement("ul", "assistant-treatment-list") : createElement("p");
            if (items.length) {
                items.forEach((item) => content.append(createElement("li", "", item)));
            } else {
                content.textContent = copy;
            }
            detail.append(summary, content);
            card.append(detail);
        };

        if (typeof treatmentDetails.what === "string" && treatmentDetails.what.trim()) {
            card.append(createElement("p", "assistant-treatment-explanation", treatmentDetails.what));
        }
        if (typeof treatmentDetails.consider === "string" && treatmentDetails.consider.trim()) {
            const safety = createElement("section", "assistant-treatment-safety");
            safety.append(
                createElement("h4", "", "Informações importantes de segurança"),
                createElement("p", "", treatmentDetails.consider)
            );
            card.append(safety);
        }

        const detailSections = [
            ["Para quem pode fazer sentido", treatmentDetails.indications || treatmentDetails.when],
            ["Benefícios possíveis", treatmentDetails.benefits],
            ["Regiões relacionadas", treatmentDetails.areas],
            ["Como é o planejamento", treatmentDetails.planning],
            ["Quando os resultados aparecem", treatmentDetails.results],
            ["Quanto tempo podem durar", treatmentDetails.duration],
            ["Sessões e acompanhamento", treatmentDetails.sessions],
            ["Cuidados após o procedimento", treatmentDetails.aftercare],
            ["Contraindicações e precauções", treatmentDetails.contraindications]
        ];
        detailSections.forEach(([label, copy]) => {
            appendDetail(label, copy);
        });
        bubble.append(card);

        addIntakeLink(bubble);
        addQuickReplies(bubble, [
            { label: "Outros tratamentos", action: "category", value: "all" },
            { label: "Menu principal", action: "home" }
        ]);
    };

    const showBeautyServices = () => {
        addMessage("assistant", "Na Beauté, você encontra produções de maquiagem, cabelos e penteados para ocasiões como casamentos, editoriais e ensaios. Qual serviço gostaria de conhecer?");
        const bubble = thread.lastElementChild.querySelector(".assistant-message-bubble");
        addQuickReplies(bubble, beautyServices.map(({ id, label }) => ({
            label,
            action: "beauty-service",
            value: id
        })), "assistant-quick-replies--catalog");
        const returnOptions = isBeautyPage
            ? [
                { label: "Consultar valores ou disponibilidade", action: "booking" },
                { label: "Menu principal", action: "home" }
            ]
            : [
                { label: "Conhecer Estética", action: "aesthetic" },
                { label: "Menu principal", action: "home" }
            ];
        addQuickReplies(bubble, returnOptions);
    };

    const showBeautyService = (serviceId) => {
        const service = beautyServices.find(({ id }) => id === serviceId);
        if (!service) {
            showBeautyServices();
            return;
        }

        activeTreatmentId = "";
        activeBeautyService = service.label;
        const bubble = addMessage("assistant", service.description);
        addIntakeLink(bubble);
        addQuickReplies(bubble, [
            { label: "Outro serviço Beauté", action: "beauty" },
            { label: "Menu principal", action: "home" }
        ]);
    };

    const showBooking = (context = "") => {
        const detail = context
            ? `Claro! A Mônica pode orientar você diretamente sobre ${context}.`
            : "Valores e disponibilidade são informados diretamente pela Mônica, de acordo com o serviço e o atendimento.";
        const bubble = addMessage("assistant", `${detail} O site não faz agendamentos automáticos.`);
        const interest = activeTreatmentId
            ? `${treatmentsById.get(activeTreatmentId)?.name || "um tratamento"} e seus valores ou agendamento`
            : activeBeautyService
                ? `${activeBeautyService} e seus valores ou agendamento`
                : currentNeed
                ? `uma conversa sobre ${currentNeed} e opções de atendimento`
                : "informações sobre valores e agendamento";
        addIntakeLink(bubble);
        addReturnOptions(bubble);
    };

    const showNeedPrompt = () => {
        if (isBeautyPage) {
            const bubble = addMessage("assistant",
                "Qual é a ocasião da produção? Na Beauté, você pode conhecer opções de maquiagem, cabelos e penteados para noivas, madrinhas, editoriais e ensaios.");
            addQuickReplies(bubble, [
                { label: "Maquiagem", action: "beauty-service", value: "maquiagem" },
                { label: "Cabelos e penteados", action: "beauty-service", value: "cabelo-penteado" },
                { label: "Noiva ou madrinha", action: "beauty" },
                { label: "Editorial ou ensaio", action: "beauty" },
                { label: "Consultar disponibilidade", action: "booking" },
                { label: "Menu principal", action: "home" }
            ], "assistant-quick-replies--catalog");
            input.placeholder = "Descreva sua ocasião";
            input.setAttribute("aria-label", "Descreva sua ocasião");
            return;
        }

        addMessage("assistant",
            "Entendi. O que você gostaria de melhorar ou conhecer? Posso mostrar serviços relacionados, mas a escolha e a indicação dependem sempre de uma avaliação profissional.");
        const bubble = thread.lastElementChild.querySelector(".assistant-message-bubble");
        addQuickReplies(bubble, [
            { label: "Manchas", action: "need-example", value: "Quero conhecer opções para manchas" },
            { label: "Flacidez", action: "need-example", value: "Estou incomodada com flacidez" },
            { label: "Queda de cabelo", action: "need-example", value: "Estou tendo queda de cabelo" },
            { label: "Hidratação da pele", action: "need-example", value: "Quero cuidar da hidratação da pele" },
            { label: "Falar com a Mônica", action: "booking" },
            { label: "Menu principal", action: "home" }
        ], "assistant-quick-replies--catalog");
        input.placeholder = "Ou descreva brevemente o que procura";
        input.setAttribute("aria-label", "Descreva brevemente o que gostaria de melhorar");
    };

    const resetChatInput = () => {
        input.type = "text";
        input.inputMode = "text";
        input.maxLength = 500;
        input.placeholder = "Ou escreva uma dúvida específica";
        input.setAttribute("aria-label", "Escreva uma dúvida específica");
    };

    const setPreRegistrationTextStep = (step) => {
        const fields = {
            fullName: { label: "Nome completo", placeholder: "Nome e sobrenome", maxLength: 120, inputMode: "text" },
            cpf: { label: "CPF", placeholder: "Digite os 11 números do CPF", maxLength: 14, inputMode: "numeric" },
            email: { label: "E-mail", placeholder: "seuemail@exemplo.com", maxLength: 254, inputMode: "email" },
            phone: { label: "Telefone ou WhatsApp", placeholder: "(00) 00000-0000", maxLength: 15, inputMode: "tel" },
            birthDate: { label: "Data de nascimento", placeholder: "DD/MM/AAAA", maxLength: 10, inputMode: "numeric" }
        };
        const field = fields[step];
        if (!field) {
            console.error("Etapa de texto inválida no pré-cadastro.");
            return;
        }

        preRegistrationStep = step;
        input.type = "text";
        input.inputMode = field.inputMode;
        input.maxLength = field.maxLength;
        input.placeholder = field.placeholder;
        input.setAttribute("aria-label", field.label);
    };

    const addRegistrationChoices = (bubble, options) => {
        addQuickReplies(bubble, [
            ...options,
            { label: "Cancelar pré-cadastro", action: "pre-registration-cancel" }
        ], "assistant-quick-replies--catalog");
    };

    const addPrivacyPolicyLink = (bubble) => {
        const link = createElement("a", "assistant-chat-link", "Política de Privacidade");
        link.href = new URL("pages/politica-de-privacidade.html", siteRoot).href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        bubble.append(link);
    };

    const showPreRegistrationDisclosure = () => {
        const bubble = addMessage("assistant",
            "Para preparar sua solicitação, preencha o formulário da marca. Seus dados não são coletados ou armazenados neste chat.");
        addIntakeLink(bubble, "Preencher formulário");
    };

    const askPreRegistrationField = (step, prompt) => {
        setPreRegistrationTextStep(step);
        const bubble = addMessage("assistant", prompt);
        addRegistrationChoices(bubble, []);
    };

    const startPreRegistration = () => {
        preRegistration = {};
        input.value = "";
        privacyNote.textContent = "Dados do pré-cadastro ficam temporários e só vão ao WhatsApp após sua autorização.";
        askPreRegistrationField("fullName",
            "Vamos começar pelo seu nome completo, com nome e sobrenome.");
    };

    const showPreRegistrationAreaChoices = () => {
        preRegistrationStep = "area";
        const bubble = addMessage("assistant", "Obrigada. Para qual área você gostaria de solicitar atendimento?");
        addRegistrationChoices(bubble, [
            { label: "Estética", action: "pre-registration-area", value: "estetica" },
            { label: "Beauté", action: "pre-registration-area", value: "beaute" }
        ]);
    };

    const showPreRegistrationCategories = () => {
        preRegistrationStep = "treatment-category";
        const groupedIds = new Set(treatmentCategories.flatMap(({ treatmentIds }) => treatmentIds));
        const categories = treatmentCategories
            .filter(({ treatmentIds }) => treatmentIds.some((id) => treatmentsById.has(id)))
            .map(({ id, label }) => ({ label, action: "pre-registration-category", value: id }));
        if (treatments.some(({ id }) => !groupedIds.has(id)) || !categories.length) {
            categories.push({
                label: "Outros cuidados",
                action: "pre-registration-category",
                value: "unassigned"
            });
        }

        const bubble = addMessage("assistant", "Qual tema de Estética combina melhor com o que você deseja solicitar?");
        addRegistrationChoices(bubble, categories);
    };

    const showPreRegistrationTreatments = (categoryId = "") => {
        preRegistrationStep = "treatment";
        let options = [];
        if (preRegistration.serviceArea === "beaute") {
            options = beautyServices.map(({ id, label }) => ({
                label,
                action: "pre-registration-treatment",
                value: id
            }));
            options.push(
                {
                    label: "Outro serviço de Beauté",
                    action: "pre-registration-treatment",
                    value: "outro-servico-beaute"
                },
                {
                    label: "Ainda não sei, quero uma avaliação",
                    action: "pre-registration-treatment",
                    value: "avaliacao-beaute"
                }
            );
        } else {
            const selectedCategory = treatmentCategories.find(({ id }) => id === categoryId);
            const groupedIds = new Set(treatmentCategories.flatMap(({ treatmentIds }) => treatmentIds));
            const list = selectedCategory
                ? categoryTreatments(categoryId)
                : categoryId === "unassigned"
                    ? treatments.filter(({ id }) => !groupedIds.has(id))
                    : [];
            options = list.map((treatment) => ({
                label: treatment.name,
                action: "pre-registration-treatment",
                value: treatment.id
            }));
            options.push(
                {
                    label: "Outro tratamento de Estética",
                    action: "pre-registration-treatment",
                    value: "outro-tratamento-estetica"
                },
                {
                    label: "Ainda não sei, quero uma avaliação",
                    action: "pre-registration-treatment",
                    value: "avaliacao-estetica"
                }
            );
        }

        const bubble = addMessage("assistant", "Qual serviço você gostaria de incluir no pré-cadastro?");
        addRegistrationChoices(bubble, options);
    };

    const selectPreRegistrationTreatment = (treatmentId) => {
        const treatment = treatmentsById.get(treatmentId);
        const beautyService = beautyServices.find(({ id }) => id === treatmentId);
        const otherServiceLabels = {
            "outro-tratamento-estetica": "Outro tratamento de Estética",
            "avaliacao-estetica": "Ainda não sei, quero uma avaliação",
            "outro-servico-beaute": "Outro serviço de Beauté",
            "avaliacao-beaute": "Ainda não sei, quero uma avaliação"
        };
        const label = treatment?.name || beautyService?.label || otherServiceLabels[treatmentId];
        if (!label) {
            console.error("Serviço não reconhecido no pré-cadastro.");
            showPreRegistrationTreatments();
            return;
        }
        preRegistration.treatment = label;
        showPreRegistrationAvailability();
    };

    const showPreRegistrationAvailability = () => {
        preRegistrationStep = "availability";
        const bubble = addMessage("assistant", "Agora, escolha sua preferência de dia e horário. Isso não confirma disponibilidade.");
        addRegistrationChoices(bubble, [
            {
                label: "Terça-feira — 13h às 19h30",
                action: "pre-registration-availability",
                value: "Terça-feira, das 13h às 19h30"
            },
            {
                label: "Quinta-feira — 7h às 13h",
                action: "pre-registration-availability",
                value: "Quinta-feira, das 7h às 13h"
            },
            {
                label: "Segunda, quarta, sexta ou sábado — com hora marcada",
                action: "pre-registration-availability",
                value: "Segunda, quarta, sexta ou sábado — somente com hora marcada"
            },
            {
                label: "Somente informações, sem preferência",
                action: "pre-registration-availability",
                value: "Somente informações, sem preferência"
            }
        ]);
    };

    const showPreRegistrationConsent = () => {
        preRegistrationStep = "consent";
        const bubble = addMessage("assistant",
            "Antes de preparar a mensagem, confirme se autoriza incluir esses dados no texto pré-preenchido do WhatsApp e se aceita a Política de Privacidade. Você poderá revisar tudo antes de enviar; nada é enviado automaticamente.");
        addPrivacyPolicyLink(bubble);
        addRegistrationChoices(bubble, [
            { label: "Autorizo e preparar mensagem", action: "pre-registration-consent" }
        ]);
    };

    const formatCpf = (value) => {
        const digits = value.replace(/\D/g, "").slice(0, 11);
        return digits
            .replace(/(\d{3})(\d)/, "$1.$2")
            .replace(/(\d{3})(\d)/, "$1.$2")
            .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    };

    const calculateCpfDigit = (digits, initialWeight) => {
        const sum = digits.split("").reduce(
            (total, digit, index) => total + Number(digit) * (initialWeight - index),
            0
        );
        const remainder = (sum * 10) % 11;
        return remainder === 10 ? 0 : remainder;
    };

    const isValidCpf = (value) => {
        const digits = value.replace(/\D/g, "");
        if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
            return false;
        }

        const expected = `${calculateCpfDigit(digits.slice(0, 9), 10)}${calculateCpfDigit(digits.slice(0, 10), 11)}`;
        return digits.slice(9) === expected;
    };

    const formatPhone = (value) => {
        const digits = value.replace(/\D/g, "").slice(0, 11);
        if (digits.length <= 2) {
            return digits ? `(${digits}` : "";
        }
        const areaCode = digits.slice(0, 2);
        const subscriber = digits.slice(2);
        const subscriberLength = digits.length === 11 ? 5 : 4;
        if (subscriber.length <= subscriberLength) {
            return `(${areaCode}) ${subscriber}`;
        }
        return `(${areaCode}) ${subscriber.slice(0, subscriberLength)}-${subscriber.slice(subscriberLength)}`;
    };

    const validatePreRegistrationValue = (step, value) => {
        if (step === "fullName") {
            const fullName = value.trim().replace(/\s+/g, " ");
            return fullName.length <= 120 && fullName.split(" ").length >= 2 ? fullName : "";
        }
        if (step === "cpf") {
            const cpf = formatCpf(value);
            return isValidCpf(cpf) ? cpf : "";
        }
        if (step === "email") {
            const email = value.trim();
            return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : "";
        }
        if (step === "phone") {
            const digits = value.replace(/\D/g, "");
            return digits.length === 10 || digits.length === 11 ? formatPhone(digits) : "";
        }
        if (step === "birthDate") {
            const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
            if (!match) {
                return "";
            }
            const [, dayText, monthText, yearText] = match;
            const day = Number(dayText);
            const month = Number(monthText);
            const year = Number(yearText);
            const date = new Date(year, month - 1, day);
            const today = new Date();
            today.setHours(23, 59, 59, 999);
            if (date.getFullYear() !== year || date.getMonth() !== month - 1
                || date.getDate() !== day || date > today) {
                return "";
            }
            return `${dayText}/${monthText}/${yearText}`;
        }
        return "";
    };

    const processPreRegistrationText = (value) => {
        const step = preRegistrationStep;
        const validatedValue = validatePreRegistrationValue(step, value);
        if (!validatedValue) {
            const errorMessages = {
                fullName: "Para continuar, informe nome e sobrenome.",
                cpf: "Confira o CPF e tente novamente. Ele precisa ser válido.",
                email: "Esse e-mail não parece completo. Confira e tente novamente.",
                phone: "Informe um telefone com DDD, com 10 ou 11 números.",
                birthDate: "Informe uma data válida no formato DD/MM/AAAA, sem data futura."
            };
            runAssistantTurn("", () => {
                const bubble = addMessage("assistant", errorMessages[step] || "Confira essa informação e tente novamente.");
                addRegistrationChoices(bubble, []);
            });
            return false;
        }

        preRegistration[step] = validatedValue;
        input.value = "";
        runAssistantTurn("", () => {
            switch (step) {
                case "fullName":
                    askPreRegistrationField("cpf", "Obrigada. Agora, informe seu CPF.");
                    break;
                case "cpf":
                    askPreRegistrationField("email", "Certo. Qual é o seu e-mail?");
                    break;
                case "email":
                    askPreRegistrationField("phone", "Obrigada. Qual telefone ou WhatsApp podemos incluir?");
                    break;
                case "phone":
                    askPreRegistrationField("birthDate", "Para finalizar seus dados, informe sua data de nascimento no formato DD/MM/AAAA.");
                    break;
                case "birthDate":
                    showPreRegistrationAreaChoices();
                    break;
                default:
                    console.error("Não foi possível avançar a etapa do pré-cadastro.");
            }
        });
        return true;
    };

    const completePreRegistration = () => {
        preRegistration = {};
        preRegistrationStep = "";
        resetChatInput();
        privacyNote.textContent = "Não envie dados pessoais ou informações de saúde.";
        showPreRegistrationDisclosure();
    };

    const cancelPreRegistration = () => {
        preRegistration = {};
        preRegistrationStep = "";
        input.value = "";
        resetChatInput();
        privacyNote.textContent = "Não envie dados pessoais ou informações de saúde.";
        const bubble = addMessage("assistant", "Tudo bem, cancelei o pré-cadastro. Como posso te ajudar agora?");
        addHomeOptions(bubble);
    };

    const findTreatmentMention = (normalizedText) => {
        const aliases = [
            ["bioestimuladores", ["bioestimulador", "bioestimuladores"]],
            ["hidragloss", ["hidragloss"]],
            ["tratamento-capilar", ["tratamento capilar"]],
            ["enzimas-metabolicas", ["enzimas", "enzima metabolica", "enzimas metabolicas"]],
            ["skinbooster", ["skinbooster"]],
            ["preenchimento-facial", ["preenchimento facial", "preenchimento"]],
            ["prp", ["prp", "plasma rico em plaquetas"]],
            ["peelings", ["peeling", "peelings"]],
            ["nutraceuticos", ["nutraceutico", "nutraceuticos"]],
            ["emagrecimento-intradermoterapia", ["intradermoterapia", "emagrecimento"]],
            ["toxina-botulinica", ["toxina botulinica"]],
            ["harmonizacao-corporal", ["harmonizacao corporal"]],
            ["tratamento-flacidez", ["tratamento contra flacidez"]],
            ["fios-pdo", ["fios de pdo", "fio pdo"]]
        ];

        const catalogMatch = treatments.find((treatment) =>
            normalizedText.includes(normalize(treatment.name)));
        if (catalogMatch) {
            return catalogMatch;
        }
        const aliasMatch = aliases.find(([, terms]) =>
            terms.some((term) => normalizedText.includes(normalize(term))));
        return aliasMatch ? treatmentsById.get(aliasMatch[0]) : null;
    };

    const respondToNeed = (text, normalizedText) => {
        if (isBeautyPage) {
            showNeedPrompt();
            return;
        }

        const matchingIds = new Set();
        needMatches.forEach(({ pattern, ids }) => {
            if (pattern.test(normalizedText)) {
                ids.forEach((id) => {
                    if (treatmentsById.has(id)) {
                        matchingIds.add(id);
                    }
                });
            }
        });
        const matches = [...matchingIds].map((id) => treatmentsById.get(id)).slice(0, 5);
        if (!matches.length) {
            const bubble = addMessage("assistant",
                "Ainda não consegui relacionar o que você procura a um serviço do site. Se quiser, tente descrever de outro jeito ou escolha uma das opções para continuarmos.");
            addQuickReplies(bubble, [
                { label: "Conhecer tratamentos", action: "treatments" },
                { label: "Tentar outra descrição", action: "need" },
                { label: "Conversar com a Mônica", action: "booking" },
                { label: "Menu principal", action: "home" }
            ]);
            return;
        }

        currentNeed = text.trim();
        const introduction = visitorName
            ? `Entendi, ${visitorName}. Encontrei alguns serviços que podem estar relacionados ao que você procura. A indicação depende de uma avaliação profissional.`
            : "Entendi. Encontrei alguns serviços que podem estar relacionados ao que você procura. A indicação depende de uma avaliação profissional.";
        addMessage("assistant", introduction);
        const bubble = thread.lastElementChild.querySelector(".assistant-message-bubble");
        addQuickReplies(bubble, matches.map((treatment) => ({
            label: treatment.name,
            action: "treatment",
            value: treatment.id
        })), "assistant-quick-replies--catalog");
        addQuickReplies(bubble, [
            { label: "Conversar sobre minha necessidade", action: "booking" },
            { label: "Menu principal", action: "home" }
        ]);
    };

    const respondToQuestion = (text) => {
        const normalizedText = normalize(text);
        if (/\b(quanto custa|quanto e|preco|precos|valor|valores|orcamento|agendar|agendamento|marcar consulta|marcar horario)\b/.test(normalizedText)) {
            const mentionedTreatment = findTreatmentMention(normalizedText);
            const mentionedBeauty = beautyServices.find(({ label }) =>
                normalizedText.includes(normalize(label)));
            if (mentionedTreatment) {
                activeTreatmentId = mentionedTreatment.id;
                activeBeautyService = "";
            } else if (mentionedBeauty) {
                activeTreatmentId = "";
                activeBeautyService = mentionedBeauty.label;
            }
            showBooking();
            return;
        }

        if (/\b(efeito colateral|efeitos colaterais|reacao|alergia|contraindicacao|contraindicado|complicacao|dor intensa|inchaço|inchaco|infeccao)\b/.test(normalizedText)) {
            const bubble = addMessage("assistant",
                "Sinto muito que esteja passando por isso. Não consigo avaliar sintomas ou reações por aqui. Converse diretamente com a Mônica; se os sintomas forem intensos ou piorarem rapidamente, procure um serviço de saúde.");
            addIntakeLink(bubble);
            addReturnOptions(bubble);
            return;
        }

        if (/\b(horario|horarios|funciona|aberto|atendimento)\b/.test(normalizedText)) {
            const answer = isBeautyPage
                ? "Na Beauté, o atendimento é exclusivamente mediante agendamento. A equipe pode confirmar as datas e a disponibilidade pelo pré-atendimento."
                : "O site informa atendimento às terças, das 13h às 19h30, e às quintas, das 7h às 13h. Nos outros dias, o atendimento é com hora marcada; aos domingos, a clínica fecha. A disponibilidade pode ser confirmada com a Mônica.";
            const bubble = addMessage("assistant", answer);
            addIntakeLink(bubble);
            addReturnOptions(bubble);
            return;
        }

        if (/\b(endereco|localizacao|onde fica|onde e a clinica|como chegar|onde(?: a beaute)? atende|onde atendem|quais cidades|regioes|atende em|atendem em|maceio|milagres|sao paulo|barra de sao miguel)\b/.test(normalizedText)) {
            const answer = isBeautyPage
                ? "A Beauté informa atendimento em Maceió, São Miguel dos Milagres, Barra de São Miguel e São Paulo. Confirme com a equipe o local específico para sua ocasião."
                : "Não encontrei o endereço da clínica nas informações do site. A Mônica pode te passar a localização correta.";
            const bubble = addMessage("assistant", answer);
            addIntakeLink(bubble);
            addReturnOptions(bubble);
            return;
        }

        if (/\b(avaliacao|consulta|preciso de uma avaliacao)\b/.test(normalizedText)) {
            const answer = isBeautyPage
                ? "No pré-atendimento, você pode compartilhar sua ocasião e os detalhes da produção que procura. A equipe confirma as possibilidades e a disponibilidade; o envio do formulário não confirma um agendamento."
                : "A avaliação individual é um momento para conversar sobre seus objetivos e conhecer as possibilidades com segurança. Por aqui, não consigo dizer qual serviço é indicado para você.";
            const bubble = addMessage("assistant", answer);
            addIntakeLink(bubble);
            addReturnOptions(bubble);
            return;
        }

        if (isBeautyPage && beautyOccasionPattern.test(normalizedText)) {
            showBeautyServices();
            return;
        }

        const treatment = findTreatmentMention(normalizedText);
        if (treatment) {
            showTreatment(treatment.id);
            return;
        }

        if (needMatches.some(({ pattern }) => pattern.test(normalizedText))) {
            respondToNeed(text, normalizedText);
            return;
        }

        if (/\b(beleza|beaute|maquiagem|penteado|cabelo|cabelos)\b/.test(normalizedText)) {
            showBeautyServices();
            return;
        }

        respondToNeed(text, normalizedText);
    };

    const handleAction = (action, value = "") => {
        switch (action) {
            case "home":
                showHome();
                break;
            case "restart":
                resetConversation();
                break;
            case "skip-name":
                awaitingName = false;
                input.placeholder = "Ou escreva uma dúvida específica";
                input.setAttribute("aria-label", "Escreva uma dúvida específica");
                addMessage("assistant", "Sem problema. Vamos começar por onde for mais útil para você.");
                showHome();
                break;
            case "treatments":
                showTreatmentCategories();
                break;
            case "aesthetic":
                showTreatmentList("all");
                break;
            case "category":
                showTreatmentList(value || "all");
                break;
            case "treatment":
                showTreatment(value);
                break;
            case "need":
                showNeedPrompt();
                break;
            case "beauty":
                showBeautyServices();
                break;
            case "beauty-service":
                showBeautyService(value);
                break;
            case "questions":
                addMessage("assistant", "Claro! Posso te ajudar com algumas informações rápidas ou você pode escrever uma pergunta específica.");
                const questionBubble = thread.lastElementChild.querySelector(".assistant-message-bubble");
                const questions = isBeautyPage
                    ? [
                        { label: "Quais serviços Beauté estão disponíveis?", action: "beauty" },
                        { label: "Onde a Beauté atende?", action: "faq", value: "Onde a Beauté atende?" },
                        { label: "Como consultar a disponibilidade?", action: "faq", value: "Qual é o horário de atendimento?" }
                    ]
                    : [
                        { label: "Horários de atendimento", action: "faq", value: "Qual é o horário de atendimento?" },
                        { label: "Endereço da clínica", action: "faq", value: "Qual é o endereço da clínica?" },
                        { label: "Preciso de uma avaliação?", action: "faq", value: "Preciso de uma avaliação?" },
                        { label: "Como funciona um tratamento?", action: "treatments" }
                    ];
                addQuickReplies(questionBubble, questions, "assistant-quick-replies--catalog");
                break;
            case "faq":
                respondToQuestion(value);
                break;
            case "need-example":
                respondToQuestion(value);
                break;
            case "booking":
                showBooking();
                break;
            case "pre-registration":
            case "pre-registration-start":
            case "pre-registration-cancel":
            case "pre-registration-area":
            case "pre-registration-category":
            case "pre-registration-treatment":
            case "pre-registration-availability":
            case "pre-registration-consent":
                showPreRegistrationDisclosure();
                break;
            default:
                console.error("Ação não reconhecida na assistente virtual.");
        }
    };

    const resetConversation = () => {
        preRegistration = {};
        preRegistrationStep = "";
        cancelCurrentTurn();
        thread.replaceChildren();
        activeTreatmentId = "";
        activeBeautyService = "";
        currentNeed = "";
        visitorName = "";
        awaitingName = true;
        input.value = "";
        resetChatInput();
        privacyNote.textContent = "Não envie dados pessoais ou informações de saúde.";
        showWelcome();
    };

    const submitVisitorMessage = (message) => {
        if (!awaitingName) {
            runAssistantTurn(message, () => respondToQuestion(message));
            return;
        }

        const nameCandidate = message
            .replace(/^(?:meu nome (?:é|e)|sou|me chamo|pode me chamar de)\s+/i, "")
            .trim();
        const normalizedText = normalize(message);
        const resemblesRequest = /[?]/.test(message)
            || /\b(preco|precos|valor|valores|orcamento|agendar|agendamento|horario|endereco|tratamento|mancha|flacidez|queda|pele|maquiagem|penteado)\b/.test(normalizedText)
            || (isBeautyPage && beautyOccasionPattern.test(normalizedText))
            || Boolean(findTreatmentMention(normalizedText))
            || needMatches.some(({ pattern }) => pattern.test(normalizedText));

        if (resemblesRequest) {
            awaitingName = false;
            input.placeholder = "Ou escreva uma dúvida específica";
            input.setAttribute("aria-label", "Escreva uma dúvida específica");
            runAssistantTurn(message, () => {
                addMessage("assistant", "Claro, posso te ajudar com isso. Você não precisa informar seu nome para continuar.");
                respondToQuestion(message);
            });
            return;
        }

        const firstName = nameCandidate.split(/\s+/)[0].replace(/[^\p{L}'-]/gu, "");
        if (firstName.length < 2 || firstName.length > 30 || nameCandidate.length > 80) {
            runAssistantTurn("", () => {
                const bubble = addMessage("assistant",
                    "Para deixar a conversa mais pessoal, pode me dizer seu primeiro nome? Se preferir, também pode seguir sem informar.");
                addQuickReplies(bubble, [
                    { label: "Prefiro seguir sem informar", action: "skip-name" }
                ]);
            });
            return;
        }

        visitorName = firstName.charAt(0).toLocaleUpperCase("pt-BR")
            + firstName.slice(1).toLocaleLowerCase("pt-BR");
        awaitingName = false;
        input.placeholder = "Ou escreva uma dúvida específica";
        input.setAttribute("aria-label", "Escreva uma dúvida específica");
        runAssistantTurn(visitorName, () => {
            addMessage("assistant", `Prazer, ${visitorName}! Que bom ter você por aqui.`);
            const bubble = addMessage("assistant", "Como posso te ajudar hoje?");
            addHomeOptions(bubble);
        });
    };

    const openChat = () => {
        panel.classList.add("is-open");
        panel.setAttribute("aria-hidden", "false");
        panel.inert = false;
        launcher.setAttribute("aria-expanded", "true");
        assistantAnimation?.setChatOpen(true);
        window.requestAnimationFrame(() => {
            const focusTarget = window.matchMedia("(max-width: 600px)").matches
                ? closeButton
                : input;
            focusTarget.focus();
        });
    };

    const closeChat = (returnFocus = true) => {
        panel.classList.remove("is-open");
        panel.setAttribute("aria-hidden", "true");
        panel.inert = true;
        launcher.setAttribute("aria-expanded", "false");
        assistantAnimation?.setChatOpen(false);
        if (returnFocus) {
            launcher.focus();
        }
    };

    launcher.addEventListener("click", openChat);
    minimizeButton.addEventListener("click", () => closeChat());
    closeButton.addEventListener("click", () => closeChat());
    resetButton.addEventListener("click", () => handleAction("restart"));
    panel.addEventListener("click", (event) => {
        const button = event.target.closest("[data-chat-action]");
        if (button && panel.contains(button) && !isThinking) {
            const action = button.dataset.chatAction;
            button.closest(".assistant-quick-replies")
                ?.querySelectorAll(".assistant-quick-reply")
                .forEach((reply) => {
                    reply.dataset.actionCompleted = "true";
                    reply.disabled = true;
                });
            if (action === "restart") {
                resetConversation();
            } else {
                runAssistantTurn(button.textContent.trim(), () =>
                    handleAction(action, button.dataset.chatValue || ""));
            }
        }
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const message = input.value.trim();
        if (["fullName", "cpf", "email", "phone", "birthDate"].includes(preRegistrationStep)) {
            processPreRegistrationText(message);
            return;
        }
        if (!message) {
            input.focus();
            return;
        }
        input.value = "";
        submitVisitorMessage(message);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && panel.classList.contains("is-open")) {
            closeChat();
        }
    });

    runAssistantTurn("", showWelcome);
})();
