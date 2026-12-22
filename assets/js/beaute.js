(() => {
    /* =========================================
       VALORES DOS SERVIÇOS — MÔNICA LYRA BEAUTÉ
       ALTERAR OS PREÇOS NESTA ÁREA
       Usar números em reais ou null para "Sob consulta".
       ========================================= */
    const beauteServicePrices = {
        makeup: [
            { name: "Maquiagem", price: 325 },
            { name: "Maquiagem + cabelo", price: 600 }
        ],
        hair: [
            { name: "Penteado", price: 325 },
            { name: "Escova", price: null },
            { name: "Escova com babyliss", price: null },
            { name: "Cabelo + maquiagem", price: 600 }
        ],
        bride: [
            { name: "Maquiagem", price: null },
            { name: "Penteado", price: null },
            { name: "Pacote completo", price: null }
        ],
        bridesmaid: [
            { name: "Maquiagem", price: 325 },
            { name: "Penteado", price: 325 },
            { name: "Pacote completo", price: 600 }
        ],
        editorial: [
            { name: "Maquiagem", price: null },
            { name: "Penteado", price: null },
            { name: "Produção completa", price: null }
        ],
        portrait: [
            { name: "Maquiagem", price: null },
            { name: "Penteado", price: null },
            { name: "Pacote completo", price: null }
        ]
    };

    function formatServicePrice(price) {
        if (price === null || price === undefined) {
            return "Sob consulta";
        }
        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        }).format(price);
    }

    window.beauteServicePrices = beauteServicePrices;

    const locationRoute = document.querySelector("[data-location-route]");
    if (locationRoute) {
        const destination = encodeURIComponent(locationRoute.dataset.locationRoute);
        locationRoute.href = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
    }

    const BEAUTE_PRICES = {
        makeup: 32500,
        hair: 32500,
        completePackage: 60000,
        brushing: 15000,
        brushingBabyliss: 28000
    };

    const BEAUTE_CONFIG = {
        season: "2026/27",
        seasonLabel: "2026/2027",
        prices: BEAUTE_PRICES,
        depositPercentage: 50,
        // Política comercial sujeita à revisão jurídica antes da publicação definitiva.
        cancellationPolicy: "Em caso de cancelamento pela cliente, não há devolução do sinal.",
        attendance: {
            start: "09:00",
            end: "13:00",
            location: "Atendimento no local da hospedagem"
        },
        formServices: {
            makeup: {
                label: "Maquiagem — R$ 325,00",
                summaryLabel: "Maquiagem individual",
                priceCents: BEAUTE_PRICES.makeup
            },
            hair: {
                label: "Cabelo/Penteado — R$ 325,00",
                summaryLabel: "Penteado individual",
                priceCents: BEAUTE_PRICES.hair
            },
            complete: {
                label: "Cabelo + Maquiagem — R$ 600,00",
                summaryLabel: "Cabelo + maquiagem",
                priceCents: BEAUTE_PRICES.completePackage
            },
            brushing: {
                label: "Escova — R$ 150,00",
                summaryLabel: "Escova",
                priceCents: BEAUTE_PRICES.brushing
            },
            "brushing-babyliss": {
                label: "Escova com babyliss — R$ 280,00",
                summaryLabel: "Escova com babyliss",
                priceCents: BEAUTE_PRICES.brushingBabyliss
            },
            bride: {
                label: "Produção para noivas",
                customQuote: true
            },
            bridesmaid: {
                label: "Produção para madrinhas",
                customQuote: true
            },
            guest: {
                label: "Produção para convidadas",
                customQuote: true
            },
            editorial: {
                label: "Editorial",
                customQuote: true
            },
            portrait: {
                label: "Ensaio fotográfico",
                customQuote: true
            },
            group: {
                label: "Atendimento em grupo",
                customQuote: true
            },
            other: {
                label: "Outro",
                customQuote: true
            }
        },
        serviceDetails: {
            makeup: {
                title: "Maquiagens",
                description: "Condições especiais para grupos de madrinhas e convidadas.",
                highlightDescription: true,
                values: beauteServicePrices.makeup,
                preparation: ["Venha com a pele limpa e sem maquiagem. Para o penteado, os cabelos devem estar limpos e secos."]
            },
            hair: {
                title: "Penteados",
                description: "Condições especiais para grupos de madrinhas e convidadas.",
                highlightDescription: true,
                values: beauteServicePrices.hair,
                preparation: ["Venha com os cabelos limpos e completamente secos. Para o pacote completo, esteja também com a pele limpa e sem maquiagem."]
            },
            bride: {
                title: "Noivas",
                description: "Uma produção exclusiva para celebrar cada detalhe da sua história.",
                values: beauteServicePrices.bride,
                preparation: ["Esteja com a pele limpa e livre de maquiagem, e os cabelos limpos e secos. Os demais detalhes serão alinhados com nossa equipe."]
            },
            bridesmaid: {
                title: "Madrinhas",
                description: "Condições especiais para grupos de madrinhas e convidadas.",
                highlightDescription: true,
                values: beauteServicePrices.bridesmaid,
                preparation: ["Venha com a pele limpa e sem maquiagem, e os cabelos limpos e completamente secos."]
            },
            editorial: {
                title: "Editoriais",
                description: "Beleza, expressão e identidade em cada produção.",
                values: beauteServicePrices.editorial,
                preparation: ["Esteja com a pele limpa e os cabelos limpos e secos, seguindo as orientações previamente alinhadas para a produção."]
            },
            portrait: {
                title: "Ensaios",
                description: "Uma produção pensada para valorizar sua essência diante das câmeras.",
                values: beauteServicePrices.portrait,
                preparation: ["Venha com a pele limpa e sem resíduos de maquiagem, e os cabelos limpos e secos."]
            }
        }
    };

    window.BEAUTE_CONFIG = BEAUTE_CONFIG;

    const formatCurrency = (cents) => new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(cents / 100);

    const year = document.querySelector("#beaute-current-year");
    if (year) {
        year.textContent = String(new Date().getFullYear());
    }

    const serviceDetails = BEAUTE_CONFIG.serviceDetails;

    const dialog = document.querySelector("#beaute-service-dialog");
    const dialogTitle = document.querySelector("#beaute-dialog-title");
    const dialogDescription = document.querySelector("[data-dialog-description]");
    const dialogValues = document.querySelector("[data-dialog-values]");
    const dialogPreparation = document.querySelector("[data-dialog-preparation]");
    const dialogSeason = document.querySelector("[data-dialog-season]");
    const dialogPolicy = document.querySelector("[data-dialog-policy]");
    const dialogImage = document.querySelector("[data-dialog-image]");
    const dialogPlaceholder = document.querySelector("[data-dialog-placeholder]");
    const dialogPlaceholderTitle = document.querySelector("[data-dialog-placeholder-title]");
    const dialogClose = document.querySelector(".beaute-dialog__close");
    const dialogContact = document.querySelector("[data-dialog-contact]");
    let activeServiceTrigger = null;
    const serviceField = document.querySelector("#beaute-service");
    if (serviceField) {
        Object.entries(BEAUTE_CONFIG.formServices).forEach(([id, service]) => {
            const option = serviceField.querySelector(`option[value="${id}"]`);
            if (option) {
                option.textContent = service.label;
            }
        });
    }
    const requestedService = new URLSearchParams(window.location.search).get("service");

    if (serviceField && requestedService
        && [...serviceField.options].some(({ value }) => value === requestedService)) {
        serviceField.value = requestedService;
    }
    const notesField = document.querySelector("#beaute-notes");
    if (notesField) {
        try {
            const reference = window.sessionStorage.getItem("beaute-pre-atendimento-reference");
            if (reference) {
                notesField.value = reference;
                window.sessionStorage.removeItem("beaute-pre-atendimento-reference");
            }
        } catch (error) {
            console.warn("Não foi possível recuperar a referência da produção nesta sessão.", error);
        }
    }

    if (dialog && typeof dialog.showModal === "function") {
        document.querySelectorAll("[data-service]").forEach((button) => {
            button.addEventListener("click", () => {
                const details = serviceDetails[button.dataset.service];
                if (!details) {
                    console.error("Não foi possível encontrar os detalhes deste serviço.");
                    return;
                }

                activeServiceTrigger = button;
                dialogContact.href = `pre-atendimento.html?service=${encodeURIComponent(button.dataset.service)}`;
                dialogTitle.textContent = details.title;
                dialogDescription.textContent = details.description;
                dialogDescription.classList.toggle(
                    "beaute-copy--highlight",
                    details.highlightDescription === true
                );
                dialogValues.replaceChildren();
                details.values.forEach((value) => {
                    const row = document.createElement("div");
                    row.className = "beaute-dialog__value";
                    const label = document.createElement("span");
                    label.className = "service-price-label";
                    label.textContent = value.name;
                    const price = document.createElement("strong");
                    price.className = "service-price-value";
                    price.textContent = formatServicePrice(value.price);
                    if (value.price === null || value.price === undefined) {
                        price.classList.add("service-price-value--consult");
                    }
                    row.append(label, price);
                    dialogValues.append(row);
                });
                dialogPreparation.replaceChildren();
                details.preparation.forEach((text) => {
                    const paragraph = document.createElement("p");
                    paragraph.textContent = text;
                    dialogPreparation.append(paragraph);
                });
                dialogSeason.textContent = `TEMPORADA ${BEAUTE_CONFIG.season}`;
                dialogPolicy.replaceChildren();
                const deposit = document.createElement("strong");
                deposit.textContent = "50% na reserva e 50% no dia do evento.";
                const cancellation = document.createElement("span");
                cancellation.textContent = BEAUTE_CONFIG.cancellationPolicy;
                dialogPolicy.append(deposit, cancellation);
                dialogPlaceholderTitle.textContent = details.title;

                const serviceImage = button.closest(".treatment-card")
                    ?.querySelector(".beaute-service-photo");
                const imageSource = serviceImage?.getAttribute("src");

                if (imageSource && !serviceImage.hidden) {
                    dialogImage.src = serviceImage.currentSrc || serviceImage.src;
                    dialogImage.alt = serviceImage.closest("[data-photo-slot]")
                        ?.getAttribute("aria-label") || details.title;
                    dialogImage.hidden = false;
                    dialogPlaceholder.hidden = true;
                } else {
                    dialogImage.hidden = true;
                    dialogImage.removeAttribute("src");
                    dialogImage.alt = "";
                    dialogPlaceholder.hidden = false;
                }

                dialog.showModal();
            });
        });

        dialogClose.addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) {
                dialog.close();
            }
        });
        dialog.addEventListener("close", () => {
            if (activeServiceTrigger) {
                activeServiceTrigger.focus();
                activeServiceTrigger = null;
            }
        });
        dialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            dialog.close();
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && dialog.open) {
                event.preventDefault();
                dialog.close();
            }
        });
        dialogContact.addEventListener("click", () => {
            activeServiceTrigger = null;
            dialog.close();
        });
    } else {
        document.querySelectorAll("[data-service]").forEach((button) => {
            button.disabled = true;
        });
    }

    const inquiryForm = document.querySelector("#beaute-inquiry-form");
    const formStatus = document.querySelector("#beaute-form-status");
    const messagePreview = document.querySelector("#beaute-message-preview");
    const messageField = document.querySelector("#beaute-message");
    const copyButton = document.querySelector("[data-copy-message]");
    const whatsappLink = document.querySelector("#beaute-whatsapp-link");
    const consentField = document.querySelector("#beaute-consent");
    const peopleField = document.querySelector("#beaute-people");
    const groupInfo = document.querySelector("[data-group-info]");
    const groupInterest = document.querySelector("#beaute-group-interest");
    const investmentSummary = document.querySelector("[data-investment-summary]");
    const summaryTitle = document.querySelector("[data-summary-title]");
    const summaryFixed = document.querySelector("[data-summary-fixed]");
    const summaryCustom = document.querySelector("[data-summary-custom]");
    const summaryService = document.querySelector("[data-summary-service]");
    const summaryTotal = document.querySelector("[data-summary-total]");
    const summaryDeposit = document.querySelector("[data-summary-deposit]");
    const summaryRemaining = document.querySelector("[data-summary-remaining]");
    const cancellationPolicy = document.querySelector("[data-cancellation-policy]");
    const attendanceHours = document.querySelector("[data-attendance-hours]");
    const attendanceLocation = document.querySelector("[data-attendance-location]");
    const attendanceSeason = document.querySelector("[data-attendance-season]");
    const whatsappBase = "https://wa.me/5511992748218";

    const getInvestment = (serviceId, people) => {
        const service = BEAUTE_CONFIG.formServices[serviceId];
        if (!service || service.customQuote || serviceId === "group" || Number(people) > 1) {
            return { customQuote: true };
        }

        const depositCents = Math.round(
            service.priceCents * BEAUTE_CONFIG.depositPercentage / 100
        );
        return {
            customQuote: false,
            serviceLabel: service.summaryLabel,
            totalCents: service.priceCents,
            depositCents,
            remainingCents: service.priceCents - depositCents
        };
    };

    const updateSummary = () => {
        if (!investmentSummary || !summaryTitle || !summaryFixed || !summaryCustom) {
            return;
        }

        const serviceId = serviceField?.value || "";
        const people = Number(peopleField?.value || 1);
        const investment = getInvestment(serviceId, people);
        const isGroup = serviceId === "group" || people > 1;

        investmentSummary.hidden = !serviceId;
        summaryFixed.hidden = investment.customQuote;
        summaryCustom.hidden = !investment.customQuote;
        summaryTitle.textContent = investment.customQuote
            ? "ORÇAMENTO PERSONALIZADO"
            : "RESUMO DO INVESTIMENTO";

        if (investment.customQuote) {
            summaryCustom.querySelector("[data-summary-custom-text]")
                .textContent = "Os valores e descontos serão definidos conforme a quantidade de pessoas e os serviços escolhidos.";
            summaryCustom.querySelector("[data-summary-custom-note]")
                .textContent = "Após a confirmação do orçamento, a reserva será realizada mediante o pagamento de 50% do valor total.";
        } else {
            summaryService.textContent = investment.serviceLabel;
            summaryTotal.textContent = formatCurrency(investment.totalCents);
            summaryDeposit.textContent = formatCurrency(investment.depositCents);
            summaryRemaining.textContent = formatCurrency(investment.remainingCents);
        }

        if (groupInfo) {
            groupInfo.hidden = !isGroup;
        }
        if (!isGroup && groupInterest) {
            groupInterest.checked = false;
        }
    };

    const clearGeneratedMessage = () => {
        if (!messageField || !messagePreview || !whatsappLink) {
            return;
        }
        messageField.value = "";
        messagePreview.hidden = true;
        whatsappLink.href = whatsappBase;
    };

    const updateConsentState = () => {
        if (!consentField) {
            return;
        }
        const isConfirmed = consentField.checked;
        if (copyButton) {
            copyButton.disabled = !isConfirmed;
        }
        if (whatsappLink) {
            whatsappLink.setAttribute("aria-disabled", String(!isConfirmed));
        }
    };

    const resetConsentAfterMaterialChange = () => {
        if (!consentField) {
            return;
        }
        consentField.checked = false;
        consentField.setCustomValidity("");
        clearGeneratedMessage();
        updateConsentState();
        if (formStatus) {
            formStatus.textContent = "As condições materiais foram alteradas. Leia e confirme novamente antes de preparar a mensagem.";
        }
    };

    if (inquiryForm && formStatus && messagePreview && messageField && whatsappLink) {
        if (cancellationPolicy) {
            cancellationPolicy.textContent = BEAUTE_CONFIG.cancellationPolicy;
        }
        if (attendanceHours) {
            const formatHour = (time) => `${Number(time.split(":")[0])}h`;
            attendanceHours.textContent =
                `Das ${formatHour(BEAUTE_CONFIG.attendance.start)} às ${formatHour(BEAUTE_CONFIG.attendance.end)}.`;
        }
        if (attendanceLocation) {
            attendanceLocation.textContent = BEAUTE_CONFIG.attendance.location;
        }
        if (attendanceSeason) {
            attendanceSeason.textContent = BEAUTE_CONFIG.seasonLabel;
        }
        updateSummary();
        updateConsentState();

        inquiryForm.querySelectorAll("input, select, textarea").forEach((field) => {
            const error = inquiryForm.querySelector(`#${field.id}-error`);
            if (!error) {
                return;
            }
            const updateError = () => {
                field.setAttribute("aria-invalid", String(!field.validity.valid));
                error.textContent = field.validity.valid ? "" : field.validationMessage;
            };
            field.addEventListener("invalid", updateError);
            field.addEventListener("input", () => {
                if (field.getAttribute("aria-invalid") === "true") {
                    updateError();
                }
            });
            field.addEventListener("change", () => {
                if (field.getAttribute("aria-invalid") === "true") {
                    updateError();
                }
            });
        });

        if (serviceField) {
            serviceField.addEventListener("change", () => {
                resetConsentAfterMaterialChange();
                updateSummary();
            });
        }
        if (peopleField) {
            peopleField.addEventListener("input", () => {
                resetConsentAfterMaterialChange();
                updateSummary();
            });
        }
        if (groupInterest) {
            groupInterest.addEventListener("change", () => {
                resetConsentAfterMaterialChange();
            });
        }
        if (consentField) {
            consentField.addEventListener("change", () => {
                consentField.setCustomValidity("");
                if (!consentField.checked) {
                    clearGeneratedMessage();
                }
                updateConsentState();
            });
        }

        inquiryForm.addEventListener("submit", (event) => {
            event.preventDefault();
            if (consentField && !consentField.checked) {
                const consentMessage = "Para continuar, confirme a leitura das condições de reserva e cancelamento.";
                consentField.setCustomValidity(consentMessage);
                consentField.reportValidity();
                consentField.setCustomValidity("");
                formStatus.textContent = consentMessage;
                consentField.focus({ preventScroll: true });
                consentField.scrollIntoView({ behavior: "smooth", block: "center" });
                return;
            }
            if (!inquiryForm.reportValidity()) {
                return;
            }

            const formData = new FormData(inquiryForm);
            const getValue = (name) => String(formData.get(name) || "").trim();
            const selectedService = serviceField.selectedOptions[0];
            const serviceId = selectedService.value;
            const people = Number(getValue("people"));
            const investment = getInvestment(serviceId, people);
            const isGroup = serviceId === "group" || people > 1;
            const dateParts = getValue("date").split("-");
            const formattedDate = dateParts.length === 3
                ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`
                : "Sob consulta";
            const lines = [
                "Olá, equipe Mônica Lyra Beauté! 🤎",
                "",
                "Gostaria de consultar a disponibilidade para uma produção de beleza.",
                "",
                "*DADOS PESSOAIS*",
                `Nome: ${getValue("name")}`,
                `WhatsApp: ${getValue("whatsapp")}`
            ];
            if (getValue("email")) {
                lines.push(`E-mail: ${getValue("email")}`);
            }
            lines.push(
                "",
                "*DETALHES DA PRODUÇÃO*",
                `Serviço: ${selectedService.textContent.trim()}`,
                `Ocasião: ${getValue("occasion")}`,
                `Data: ${formattedDate}`,
                `Local: ${getValue("city")}`,
                `Quantidade de pessoas: ${getValue("people")}`,
                ""
            );

            if (investment.customQuote) {
                lines.push(
                    "*ORÇAMENTO PERSONALIZADO*",
                    "Os valores e descontos serão definidos conforme a quantidade de pessoas e os serviços escolhidos.",
                    "Após a confirmação do orçamento, a reserva será realizada mediante o pagamento de 50% do valor total.",
                    ""
                );
            } else {
                lines.push(
                    "*RESUMO DO INVESTIMENTO*",
                    `Valor total: ${formatCurrency(investment.totalCents)}`,
                    `Reserva de 50%: ${formatCurrency(investment.depositCents)}`,
                    `Pagamento no dia: ${formatCurrency(investment.remainingCents)}`,
                    ""
                );
            }

            if (isGroup) {
                lines.push("*ATENDIMENTO EM GRUPO*");
                lines.push("Atendimento em grupo solicitado.");
                if (groupInterest?.checked) {
                    lines.push("Quero consultar as condições especiais para grupos.");
                }
                lines.push("");
            }
            if (getValue("notes")) {
                lines.push("*OBSERVAÇÕES*", getValue("notes"), "");
            }
            lines.push(
                "━━━━━━━━━━━━━━━━━━",
                "",
                "*CONDIÇÕES DE RESERVA E CANCELAMENTO*",
                "",
                "Estou ciente de que:",
                "",
                "• A confirmação da reserva exige o pagamento antecipado de 50% do valor total contratado.",
                "",
                "• Os 50% restantes deverão ser pagos no dia do evento.",
                "",
                `• ${BEAUTE_CONFIG.cancellationPolicy}`,
                "",
                "✓ Declaro que li e estou ciente das condições de pagamento, reserva e cancelamento.",
                "",
                "Aguardo a confirmação de disponibilidade."
            );
            const message = lines.join("\n");

            messageField.value = message;
            whatsappLink.href = `${whatsappBase}?text=${encodeURIComponent(message)}`;
            messagePreview.hidden = false;
            formStatus.textContent = "Mensagem preparada neste navegador. Revise os dados e abra o WhatsApp para enviá-la.";
            updateConsentState();
            messagePreview.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
    }

    if (copyButton && messageField && formStatus) {
        copyButton.addEventListener("click", () => {
            if (!consentField?.checked) {
                return;
            }
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(messageField.value).then(
                    () => {
                        formStatus.textContent = "Mensagem copiada. Abra o WhatsApp para revisá-la e enviar.";
                    },
                    () => {
                        messageField.focus();
                        messageField.select();
                        formStatus.textContent = "Não foi possível copiar automaticamente. A mensagem está selecionada para cópia manual.";
                    }
                );
                return;
            }

            messageField.focus();
            messageField.select();
            formStatus.textContent = "A mensagem está selecionada. Copie-a e abra o WhatsApp para enviar.";
        });
    }

    if (whatsappLink) {
        whatsappLink.addEventListener("click", (event) => {
            if (!consentField?.checked) {
                event.preventDefault();
            }
        });
    }

})();
