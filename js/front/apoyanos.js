document.addEventListener("DOMContentLoaded", () => {
    const btnCopyYappy = document.getElementById("btn-copy-yappy");
    if (!btnCopyYappy) return;

    const i18n = window.FurPanamaI18n;
    const t = i18n ? i18n.t : (es) => es;

    const yappyNumber = "+507 6749-2989";
    const qrImageSrc = "assets/apoyanos/Qr_yappy.jpeg";

    const modalOverlay = document.createElement("div");
    modalOverlay.id = "yappy-qr-modal";
    modalOverlay.className = "yappy-modal-overlay";
    modalOverlay.setAttribute("aria-hidden", "true");
    modalOverlay.innerHTML = `
        <div class="yappy-modal-box" role="dialog" aria-modal="true" aria-labelledby="yappy-modal-title">
            <button type="button" class="yappy-modal-close" aria-label="${t("Cerrar ventana", "Close window")}">&times;</button>
            <h3 id="yappy-modal-title" class="yappy-modal-title">${t("Dona con Yappy", "Donate with Yappy")}</h3>
            <p class="yappy-modal-desc">${t("Escanea el código QR desde tu app de Banco General o Yappy:", "Scan the QR code from your Banco General or Yappy app:")}</p>
            <div class="yappy-qr-frame">
                <img src="${qrImageSrc}" alt="Código QR Yappy FurPanamá">
            </div>
            <p class="yappy-modal-number">${t("Número:", "Number:")} <strong>${yappyNumber}</strong></p>
            <button type="button" class="yappy-modal-copy-btn">${t("Copiar número", "Copy number")}</button>
        </div>
    `;
    document.body.appendChild(modalOverlay);

    const closeBtn = modalOverlay.querySelector(".yappy-modal-close");
    const innerCopyBtn = modalOverlay.querySelector(".yappy-modal-copy-btn");

    const openModal = () => {
        modalOverlay.classList.add("is-open");
        modalOverlay.setAttribute("aria-hidden", "false");
    };

    const closeModal = () => {
        modalOverlay.classList.remove("is-open");
        modalOverlay.setAttribute("aria-hidden", "true");
    };

    btnCopyYappy.addEventListener("click", openModal);
    closeBtn.addEventListener("click", closeModal);
    modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modalOverlay.classList.contains("is-open")) {
            closeModal();
        }
    });

    innerCopyBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(yappyNumber);
            innerCopyBtn.textContent = t("¡Número copiado! ✓", "Number copied! ✓");
            setTimeout(() => {
                innerCopyBtn.textContent = t("Copiar número", "Copy number");
            }, 2500);
        } catch (_) {
            alert(`${t("Número Yappy FurPanamá:", "FurPanamá Yappy Number:")} ${yappyNumber}`);
        }
    });
});