document.addEventListener("DOMContentLoaded", () => {
    const i18n = window.FurPanamaI18n;
    const t = i18n ? i18n.t : (es) => es;

    /* Transición tipo cortina en index.html */
    const homeCurtain = document.getElementById("home-curtain");
    const aboutPage = document.getElementById("about-page");
    const btnConocenos = document.getElementById("btn-conocenos");
    const btnBackHome = document.getElementById("btn-back-home");

    if (homeCurtain && aboutPage && btnConocenos) {
        function openAboutPage() {
            aboutPage.classList.add("is-active");
            aboutPage.setAttribute("aria-hidden", "false");
            window.scrollTo({ top: 0, behavior: "instant" });
            homeCurtain.classList.add("curtain-up");
            history.pushState(
                { page: "quienes-somos" },
                t("¿Quiénes Somos? - FurPanamá", "Who Are We? - FurPanamá"),
                "#quienes-somos"
            );
        }

        function closeAboutPage(e) {
            if (e) e.preventDefault();
            homeCurtain.classList.remove("curtain-up");
            setTimeout(() => {
                if (!homeCurtain.classList.contains("curtain-up")) {
                    aboutPage.classList.remove("is-active");
                    aboutPage.setAttribute("aria-hidden", "true");
                }
            }, 850);
            history.pushState(
                { page: "inicio" },
                t("FurPanamá - Inicio", "FurPanamá - Home"),
                "index.html"
            );
        }

        btnConocenos.addEventListener("click", openAboutPage);
        if (btnBackHome) btnBackHome.addEventListener("click", closeAboutPage);
    }

    /* Mazo de fotos tipo Polaroid */
    const stack = document.getElementById("stack");
    const captionEl = document.getElementById("carousel-caption");

    if (stack) {
        let photos = Array.from(stack.querySelectorAll(".polaroid"));
        let startX = 0;
        let currentX = 0;
        let activeCard = null;
        let activePointerId = null;
        let isAnimating = false;
        let isDragging = false;

        function updateCaption() {
            if (!captionEl || !photos.length) return;
            const frontCard = photos[0];
            const rawCaption = frontCard.dataset.caption || frontCard.querySelector("p")?.textContent || "";
            captionEl.textContent = i18n ? i18n.translateText(rawCaption, i18n.getLang()) : rawCaption;
        }

        if (i18n) {
            i18n.onLanguageChange(updateCaption);
        }

        function renderStack(excludedCard = null) {
            photos.forEach((photo, index) => {
                photo.style.zIndex = photos.length - index;
                if (photo === excludedCard) return;

                if (index !== 0) {
                    photo.style.transform = `translate(${index * 5}px, ${index * 4}px) rotate(${index * 3}deg)`;
                } else {
                    photo.style.transform = "translate(0, 0) rotate(0deg)";
                }
            });
            updateCaption();
        }

        function startDrag(e) {
            if (isAnimating || isDragging) return;
            if (e.pointerType === "mouse" && e.button !== 0) return;

            activeCard = photos[0];
            if (!activeCard) return;

            isDragging = true;
            activePointerId = e.pointerId;
            startX = e.clientX;
            currentX = 0;

            activeCard.classList.add("dragging");
            stack.setPointerCapture(e.pointerId);
        }

        function moveDrag(e) {
            if (isAnimating || !isDragging || !activeCard) return;
            if (e.pointerId !== activePointerId) return;

            currentX = Math.min(220, Math.max(0, e.clientX - startX));
            activeCard.style.transform = `translateX(${currentX}px) rotate(${currentX * 0.08}deg)`;
        }

        function endDrag(e) {
            if (!isDragging || !activeCard) return;
            if (e.pointerId !== activePointerId) return;

            isDragging = false;
            isAnimating = true;

            const card = activeCard;
            card.classList.remove("dragging");

            if (stack.hasPointerCapture(e.pointerId)) {
                stack.releasePointerCapture(e.pointerId);
            }
            activePointerId = null;

            if (currentX > 40) {
                card.style.transition = "transform 0.35s ease-in";
                card.style.transform = "translateX(230px) rotate(32deg)";

                card.addEventListener("transitionend", function exitAnimation(ev) {
                    if (ev.propertyName !== "transform") return;
                    card.removeEventListener("transitionend", exitAnimation);

                    photos.shift();
                    photos.push(card);
                    renderStack(card);

                    card.style.transition = "none";
                    card.style.transform = "translateX(230px) rotate(32deg)";
                    card.offsetHeight;

                    requestAnimationFrame(() => {
                        const lastIdx = photos.length - 1;
                        card.style.transition = "transform 0.45s ease-out";
                        card.style.transform = `translate(${lastIdx * 5}px, ${lastIdx * 4}px) rotate(${lastIdx * 3}deg)`;

                        card.addEventListener("transitionend", function returnAnimation(ev2) {
                            if (ev2.propertyName !== "transform") return;
                            card.removeEventListener("transitionend", returnAnimation);

                            card.style.transition = "";
                            activeCard = null;
                            isAnimating = false;
                        });
                    });
                });
            } else {
                card.style.transition = "transform 0.3s ease";
                card.style.transform = "translate(0, 0) rotate(0deg)";

                card.addEventListener("transitionend", function cancelAnimation(ev) {
                    if (ev.propertyName !== "transform") return;
                    card.removeEventListener("transitionend", cancelAnimation);

                    card.style.transition = "";
                    activeCard = null;
                    isAnimating = false;
                });
            }
        }

        stack.addEventListener("pointerdown", startDrag);
        stack.addEventListener("pointermove", moveDrag);
        stack.addEventListener("pointerup", endDrag);
        stack.addEventListener("pointercancel", endDrag);

        renderStack();
    }

    /* Huellas centrales animadas */
    const centerPaws = document.querySelectorAll(".center-paws-decor .single-paw");
    if (centerPaws.length > 0) {
        const animalPool = ["🦊", "🐺", "🐱", "🐶", "🐰", "🦝", "🦁", "🐯", "🐻", "🐼", "🐉", "🦌", "🦦", "🦈"];
        centerPaws.forEach((el) => {
            el.addEventListener("animationiteration", () => {
                el.textContent = animalPool[Math.floor(Math.random() * animalPool.length)];
            });
        });
    }
});