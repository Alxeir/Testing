document.addEventListener("DOMContentLoaded", () => {
    const i18n = window.FurPanamaI18n;
    const t = i18n ? i18n.t : (es) => es;

    /* 1. Espiral de emojis en Hero */
    const spiralStage = document.getElementById("emoji-spiral-stage");
    if (spiralStage) {
        const emojis = ["🐺","🦊","🐱","🐶","🦁","🐯","🐻","🐼","🐨","🐮","🐷","🐸","🐵","🦄","🐲","🦖","🦈","🦅","🦉","🦇","🐺","🦊","🐾","✨","🦌","🐐","🦙","🦝","🦨","🦡","🦦","🐇"];
        const nodes = emojis.map((char, index) => {
            const span = document.createElement("span");
            span.className = "spiral-emoji";
            span.textContent = char;
            spiralStage.appendChild(span);
            return { el: span, baseAngle: (index / emojis.length) * Math.PI * 2, index };
        });

        function animateSpiral(t) {
            const time = t * 0.001;
            const rx = Math.min(185, spiralStage.offsetWidth * 0.42);
            nodes.forEach((item) => {
                const angle = item.baseAngle + time * 0.55;
                const wave = Math.sin(angle * 3 - time * 2.4) * 12;
                const x = Math.cos(angle) * (rx + wave);
                const y = Math.sin(angle) * (76 + wave * 0.55);
                item.el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) scale(${0.88 + Math.sin(angle * 2 + time * 2) * 0.16}) rotate(${Math.sin(time * 2.5 + item.index) * 14}deg)`;
            });
            requestAnimationFrame(animateSpiral);
        }
        requestAnimationFrame(animateSpiral);
    }

    /* 2. Carrusel de fotos por tarjeta */
    document.querySelectorAll(".fursuiter-photo-box").forEach((box) => {
        const slides = box.querySelectorAll(".carousel-slide");
        const dots = box.querySelectorAll(".photo-dot");
        if (slides.length <= 1) return;

        let current = 0;
        let timer = null;

        const goToSlide = (index) => {
            current = (index + slides.length) % slides.length;
            slides.forEach((s, i) => s.classList.toggle("active", i === current));
            dots.forEach((d, i) => d.classList.toggle("active", i === current));
        };

        const startAuto = () => {
            stopAuto();
            timer = setInterval(() => goToSlide(current + 1), 3500);
        };

        const stopAuto = () => {
            if (timer) clearInterval(timer);
        };

        dots.forEach((dot, idx) => {
            dot.addEventListener("click", (e) => {
                e.stopPropagation();
                goToSlide(idx);
                startAuto();
            });
        });

        box.addEventListener("click", () => {
            goToSlide(current + 1);
            startAuto();
        });

        box.addEventListener("mouseenter", stopAuto);
        box.addEventListener("mouseleave", startAuto);

        let startX = 0;
        box.addEventListener("touchstart", (e) => {
            startX = e.touches[0].clientX;
            stopAuto();
        }, { passive: true });

        box.addEventListener("touchend", (e) => {
            const diff = startX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 35) {
                goToSlide(diff > 0 ? current + 1 : current - 1);
            }
            startAuto();
        }, { passive: true });

        startAuto();
    });

    /* 3. Filtro por especie y paginación indexada (5 por página) */
    const listContainer = document.getElementById("fursuiters-list");
    const paginationContainer = document.getElementById("fursuiters-pagination");
    const filterButtons = document.querySelectorAll(".species-filter-btn");
    const counterEl = document.getElementById("fursuiters-counter");

    if (listContainer && paginationContainer) {
        const allCards = Array.from(listContainer.querySelectorAll(".fursuiter-card"));
        const ITEMS_PER_PAGE = 5;
        let currentFilter = "all";
        let currentPage = 1;

        function render() {
            const filteredCards = allCards.filter((card) => {
                if (currentFilter === "all") return true;
                const speciesList = (card.dataset.species || "").toLowerCase().trim().split(/\s+/);
                return speciesList.includes(currentFilter);
            });

            const totalPages = Math.max(1, Math.ceil(filteredCards.length / ITEMS_PER_PAGE));
            if (currentPage > totalPages) currentPage = 1;

            const start = (currentPage - 1) * ITEMS_PER_PAGE;
            const end = start + ITEMS_PER_PAGE;
            const visibleSet = new Set(filteredCards.slice(start, end));

            allCards.forEach((card) => {
                card.style.display = visibleSet.has(card) ? "" : "none";
            });

            if (counterEl) {
                counterEl.textContent = t(
                    `Mostrando ${visibleSet.size} de ${filteredCards.length} fursuiters`,
                    `Showing ${visibleSet.size} of ${filteredCards.length} fursuiters`
                );
            }

            paginationContainer.innerHTML = "";
            if (filteredCards.length <= ITEMS_PER_PAGE) return;

            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "page-btn";
            prevBtn.textContent = "‹";
            prevBtn.ariaLabel = t("Página anterior", "Previous page");
            prevBtn.disabled = currentPage === 1;
            prevBtn.addEventListener("click", () => goToPage(currentPage - 1));
            paginationContainer.appendChild(prevBtn);

            for (let i = 1; i <= totalPages; i++) {
                const pageBtn = document.createElement("button");
                pageBtn.type = "button";
                pageBtn.className = `page-btn ${i === currentPage ? "active" : ""}`;
                pageBtn.textContent = i;
                pageBtn.ariaLabel = t(`Página ${i}`, `Page ${i}`);
                pageBtn.addEventListener("click", () => goToPage(i));
                paginationContainer.appendChild(pageBtn);
            }

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "page-btn";
            nextBtn.textContent = "›";
            nextBtn.ariaLabel = t("Página siguiente", "Next page");
            nextBtn.disabled = currentPage === totalPages;
            nextBtn.addEventListener("click", () => goToPage(currentPage + 1));
            paginationContainer.appendChild(nextBtn);
        }

        function goToPage(page) {
            currentPage = page;
            render();
            const toolbar = document.querySelector(".fursuiters-toolbar");
            if (toolbar) {
                toolbar.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }

        filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                filterButtons.forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                currentFilter = btn.dataset.filter;
                currentPage = 1;
                render();
            });
        });

        if (i18n) {
            i18n.onLanguageChange(render);
        }

        render();
    }
});