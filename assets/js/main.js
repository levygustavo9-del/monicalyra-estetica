(() => {
    const whatsappPhone = "5511992748218";
    const phoneDigits = whatsappPhone.replace(/\D/g, "");

    if (document.body.dataset.serviceArea === "beaute") {
        delete document.body.dataset.whatsappPhone;
    } else if (phoneDigits.length > 0 && (phoneDigits.length < 8 || phoneDigits.length > 15)) {
        console.error("Configure o WhatsApp com um número internacional válido, usando apenas dígitos.");
    } else if (phoneDigits.length > 0) {
        document.body.dataset.whatsappPhone = phoneDigits;
    }

    const currentYear = document.querySelector("#current-year");
    if (currentYear) {
        currentYear.textContent = String(new Date().getFullYear());
    }
})();
