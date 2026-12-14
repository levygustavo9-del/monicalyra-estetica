(() => {
    const year = document.querySelector("#beaute-current-year");
    if (year) {
        year.textContent = String(new Date().getFullYear());
    }

    const serviceDetails = {
        makeup: {
            title: "Maquiagens",
            description: "Uma produção pensada para valorizar seus traços, sua personalidade e a beleza que já é sua.",
            occasion: "Celebrações, eventos, editoriais e outros momentos especiais.",
            personalization: "A proposta é conversada a partir do seu estilo, das suas referências e da ocasião."
        },
        hair: {
            title: "Penteados",
            description: "Formas, texturas e acabamentos escolhidos para conversar com seu estilo e com o momento.",
            occasion: "Eventos, celebrações, ensaios e produções especiais.",
            personalization: "Referências e preferências são alinhadas diretamente com a profissional."
        },
        bride: {
            title: "Noivas",
            description: "Uma produção de beleza que acompanha sua identidade em um dos dias mais especiais da sua história.",
            occasion: "Celebrações de casamento e momentos relacionados à ocasião.",
            personalization: "Disponibilidade, etapas e detalhes são confirmados em conversa com a profissional."
        },
        bridesmaid: {
            title: "Madrinhas",
            description: "Uma proposta que considera a ocasião e respeita a personalidade e o estilo de cada pessoa.",
            occasion: "Casamentos e outras celebrações especiais.",
            personalization: "A produção desejada e a disponibilidade são alinhadas diretamente com a profissional."
        },
        editorial: {
            title: "Editoriais",
            description: "Produções de beleza voltadas à fotografia, à moda e a projetos criativos.",
            occasion: "Projetos editoriais, campanhas e trabalhos fotográficos.",
            personalization: "Conceito, referências e disponibilidade são conversados para cada projeto."
        },
        portrait: {
            title: "Ensaios",
            description: "Maquiagem e penteado que acompanham sua expressão individual diante das câmeras.",
            occasion: "Ensaios fotográficos e retratos em diferentes estilos.",
            personalization: "A proposta é alinhada ao estilo do ensaio e às suas preferências."
        }
    };

    const dialog = document.querySelector("#beaute-service-dialog");
    const dialogTitle = document.querySelector("#beaute-dialog-title");
    const dialogDescription = document.querySelector("[data-dialog-description]");
    const dialogOccasion = document.querySelector("[data-dialog-occasion]");
    const dialogPersonalization = document.querySelector("[data-dialog-personalization]");
    const dialogImage = document.querySelector("[data-dialog-image]");
    const dialogPlaceholder = document.querySelector("[data-dialog-placeholder]");
    const dialogPlaceholderTitle = document.querySelector("[data-dialog-placeholder-title]");
    const dialogClose = document.querySelector(".beaute-dialog__close");
    const dialogContact = document.querySelector("[data-dialog-contact]");
    let activeServiceTrigger = null;
    const serviceField = document.querySelector("#beaute-service");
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
                dialogOccasion.textContent = details.occasion;
                dialogPersonalization.textContent = details.personalization;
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

    if (inquiryForm && formStatus && messagePreview && messageField && whatsappLink) {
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

        inquiryForm.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!inquiryForm.reportValidity()) {
                return;
            }

            const formData = new FormData(inquiryForm);
            const fields = [
                ["Nome", formData.get("name")],
                ["WhatsApp", formData.get("whatsapp")],
                ["E-mail", formData.get("email")],
                ["Serviço", inquiryForm.querySelector("#beaute-service").selectedOptions[0].textContent.trim()],
                ["Ocasião", formData.get("occasion")],
                ["Data", formData.get("date")],
                ["Cidade ou local", formData.get("city")],
                ["Quantidade de pessoas", formData.get("people")],
                ["Observações", formData.get("notes")]
            ];
            const message = [
                "Olá, Mônica Lyra Beauté! Gostaria de consultar uma produção.",
                "",
                ...fields
                    .filter(([, value]) => String(value || "").trim())
                    .map(([label, value]) => `${label}: ${String(value).trim()}`)
            ].join("\n");

            messageField.value = message;
            whatsappLink.href = `https://wa.me/5511992748218?text=${encodeURIComponent(message)}`;
            messagePreview.hidden = false;
            formStatus.textContent = "Mensagem preparada neste navegador. Revise os dados e abra o WhatsApp para enviá-la.";
            messagePreview.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
    }

    if (copyButton && messageField && formStatus) {
        copyButton.addEventListener("click", () => {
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

})();
