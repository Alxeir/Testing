document.addEventListener("DOMContentLoaded", () => {
    const bgContainer = document.getElementById("paw-background");
    if (!bgContainer) return;

    const pawSVG = `
        <svg viewBox="0 0 100 100" width="100%" height="100%" fill="currentColor">
            <path d="M50 56 C34 56, 22 68, 25 81 C27 90, 38 92, 50 89 C62 92, 73 90, 75 81 C78 68, 66 56, 50 56 Z"/>
            <ellipse cx="22" cy="46" rx="9" ry="13" transform="rotate(-25 22 46)"/>
            <ellipse cx="39" cy="31" rx="9.5" ry="14" transform="rotate(-10 39 31)"/>
            <ellipse cx="61" cy="31" rx="9.5" ry="14" transform="rotate(10 61 31)"/>
            <ellipse cx="78" cy="46" rx="9" ry="13" transform="rotate(25 78 46)"/>
        </svg>
    `;

    const config = {
        spacingX: 115,
        spacingY: 110,
        pawSize: 44,
        amplitude: 16,
        swaySpeed: 0.0012,
        riseSpeed: 0.45
    };

    let paws = [];
    let gridHeight = 0;

    function createPawGrid() {
        bgContainer.innerHTML = "";
        paws = [];
        const cols = Math.ceil((bgContainer.offsetWidth || window.innerWidth * 1.2) / config.spacingX) + 1;
        const rows = Math.ceil((bgContainer.offsetHeight || window.innerHeight * 1.2) / config.spacingY) + 2;
        gridHeight = rows * config.spacingY;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const pawEl = document.createElement("div");
                pawEl.classList.add("paw-item");
                pawEl.innerHTML = pawSVG;
                const rowOffset = (r % 2 === 0) ? 0 : config.spacingX / 2;
                pawEl.style.width = `${config.pawSize}px`;
                pawEl.style.height = `${config.pawSize}px`;
                pawEl.style.left = `${c * config.spacingX + rowOffset}px`;
                pawEl.style.top = `0px`;
                bgContainer.appendChild(pawEl);
                paws.push({
                    element: pawEl,
                    row: r,
                    currentY: r * config.spacingY,
                    rotation: (r % 2 === 0) ? -18 : 14
                });
            }
        }
    }

    function animatePaws(timestamp) {
        const topLimit = -config.spacingY;
        for (let i = 0; i < paws.length; i++) {
            const paw = paws[i];
            paw.currentY -= config.riseSpeed;
            if (paw.currentY < topLimit) paw.currentY += gridHeight;
            const direction = (paw.row % 2 === 0) ? 1 : -1;
            const offsetX = Math.sin(timestamp * config.swaySpeed) * config.amplitude * direction;
            paw.element.style.transform = `translate3d(${offsetX}px, ${paw.currentY}px, 0) rotate(${paw.rotation}deg)`;
        }
        requestAnimationFrame(animatePaws);
    }

    createPawGrid();
    requestAnimationFrame(animatePaws);
    window.addEventListener("resize", createPawGrid);
});