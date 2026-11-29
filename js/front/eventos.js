document.addEventListener("DOMContentLoaded", () => {
    const i18n = window.FurPanamaI18n;
    const t = i18n ? i18n.t : (es) => es;
    const getLang = i18n ? i18n.getLang : () => "es";
    const API_URL = "../controllers/EventosController.php";

    /* 1. Animación de emojis saltarines en Hero */
    document.querySelectorAll(".hero-animal-emoji").forEach((emoji) => {
        emoji.addEventListener("mouseenter", () => {
            if (!emoji.classList.contains("is-jumping")) {
                emoji.classList.add("is-jumping");
            }
        });
        emoji.addEventListener("animationend", (e) => {
            if (e.animationName === "emojiJumpFall") {
                emoji.classList.remove("is-jumping");
            }
        });
    });

    /* 2. Carga pública y traducción dinámica de eventos */
    const featuredContainer = document.getElementById("featured-event-container");
    const agendaContainer = document.getElementById("agenda-groups-container");
    if (!featuredContainer || !agendaContainer) return;

    const MONTHS_FULL_ES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
    const MONTHS_FULL_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const MONTHS_SHORT_ES = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];
    const MONTHS_SHORT_EN = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

    const getMonthsFull = () => (getLang() === "en" ? MONTHS_FULL_EN : MONTHS_FULL_ES);
    const getMonthsShort = () => (getLang() === "en" ? MONTHS_SHORT_EN : MONTHS_SHORT_ES);

    function parseLocalDate(isoDate) {
        const [y, m, d] = isoDate.split("-").map(Number);
        return { year: y, monthIndex: m - 1, day: d };
    }

    function formatLongDate(isoDate) {
        const { year, monthIndex, day } = parseLocalDate(isoDate);
        const months = getMonthsFull();
        return getLang() === "en"
            ? `${months[monthIndex]} ${day}, ${year}`
            : `${day} de ${months[monthIndex]} ${year}`;
    }

    function formatModalityLabel(modality, uppercase = false) {
        const isVirtual = String(modality).toLowerCase() === "virtual";
        if (uppercase) {
            return isVirtual ? t("VIRTUAL", "VIRTUAL") : t("PRESENCIAL", "IN-PERSON");
        }
        return isVirtual ? t("virtual", "virtual") : t("presencial", "in-person");
    }

    function escapeHTML(str) {
        return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    let featuredEventData = null;
    let upcomingEvents = [];
    let pastEvents = [];
    let activeFilter = "todos";
    let showingPast = false;
    let currentModalEvent = null;
    let lastLoadError = null;

    const DB_TRANSLATION_CACHE_KEY = "furpanama_db_i18n_v1";
    let dbTranslationCache = JSON.parse(localStorage.getItem(DB_TRANSLATION_CACHE_KEY) || "{}");

    async function autoTranslateEsToEn(text) {
        if (!text || !text.trim()) return text;
        const clean = text.trim();

        if (i18n && i18n.dictEsToEn[clean]) return i18n.dictEsToEn[clean];
        if (dbTranslationCache[clean]) return dbTranslationCache[clean];

        try {
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=es&tl=en&dt=t&q=${encodeURIComponent(clean)}`;
            const res = await fetch(url);
            const data = await res.json();
            const translated = data[0].map((chunk) => chunk[0]).join("");

            if (translated) {
                dbTranslationCache[clean] = translated;
                localStorage.setItem(DB_TRANSLATION_CACHE_KEY, JSON.stringify(dbTranslationCache));
                return translated;
            }
        } catch (_) {
            // Se conserva el texto original si no hay conexión
        }
        return text;
    }

    async function translateEventObject(ev) {
        if (!ev || getLang() !== "en") return ev;

        const [title, location, description, badge_text, image_caption] = await Promise.all([
            autoTranslateEsToEn(ev.title),
            autoTranslateEsToEn(ev.location),
            autoTranslateEsToEn(ev.description),
            autoTranslateEsToEn(ev.badge_text),
            autoTranslateEsToEn(ev.image_caption)
        ]);

        return { ...ev, title, location, description, badge_text, image_caption };
    }

    const counterEl = document.getElementById("events-counter");
    const togglePastBtn = document.getElementById("toggle-past-events");
    const filterBtns = document.querySelectorAll(".filter-btn");
    const detailModal = document.getElementById("event-detail-modal");
    const closeDetailModal = document.getElementById("close-detail-modal");

    function openEventModal(ev, rawSourceEv = ev) {
        currentModalEvent = rawSourceEv;
        const imgWrapper = document.getElementById("modal-image-wrapper");
        const imgEl = document.getElementById("modal-image");

        if (imgWrapper && imgEl) {
            if (ev.image_path) {
                imgEl.src = ev.image_path;
                imgEl.alt = ev.title || t("Imagen del evento", "Event image");
                imgWrapper.hidden = false;
            } else {
                imgWrapper.hidden = true;
            }
        }

        const modBadge = document.getElementById("modal-modality-badge");
        modBadge.textContent = formatModalityLabel(ev.modality, true);
        modBadge.className = `event-pill ${ev.modality === "virtual" ? "pill-mod-virtual" : "pill-mod-presencial"}`;
        document.getElementById("modal-event-title").textContent = ev.title;
        document.getElementById("modal-event-meta").textContent = `${formatLongDate(ev.event_date)} · ${ev.event_time} · ${ev.location}`;
        document.getElementById("modal-event-desc").textContent = ev.description;

        const linkEl = document.getElementById("modal-event-link");
        linkEl.textContent = t("Más información →", "More information →");
        linkEl.href = ev.details_url || "#";
        linkEl.style.display = (!ev.details_url || ev.details_url === "#") ? "none" : "inline-flex";

        detailModal.hidden = false;
    }

    if (closeDetailModal) {
        closeDetailModal.addEventListener("click", () => {
            detailModal.hidden = true;
            currentModalEvent = null;
        });
        detailModal.addEventListener("click", (e) => {
            if (e.target === detailModal) {
                detailModal.hidden = true;
                currentModalEvent = null;
            }
        });
    }

    function renderFeatured(feat, rawFeat = feat) {
        if (!feat) {
            featuredContainer.innerHTML = `<div class="loading-box">${t("No hay encuentro destacado configurado aún.", "No featured gathering configured yet.")}</div>`;
            return;
        }
        const modClass = feat.modality === "virtual" ? "pill-mod-virtual" : "pill-mod-presencial";
        const imgSrc = feat.image_path || "https://via.placeholder.com/420x280/1e293b/ffffff?text=FurPanama";
        const captionText = feat.image_caption
            ? (i18n ? i18n.translateText(feat.image_caption, getLang()) : feat.image_caption)
            : t("Así suena FurPanamá 🐾", "This is what FurPanamá sounds like 🐾");
        const badgeText = feat.badge_text
            ? (i18n ? i18n.translateText(feat.badge_text, getLang()) : feat.badge_text)
            : t("PRÓXIMO MEET", "NEXT MEET");

        featuredContainer.innerHTML = `
            <div class="featured-media">
                <img src="${escapeHTML(imgSrc)}" alt="${escapeHTML(feat.title)}">
                <span class="featured-img-tag">${escapeHTML(captionText)}</span>
            </div>
            <div class="featured-body">
                <div class="featured-badges">
                    <span class="event-pill ${modClass}">${escapeHTML(formatModalityLabel(feat.modality))}</span>
                    <span class="event-pill pill-meet-tag">${escapeHTML(badgeText)}</span>
                </div>
                <h3 class="featured-title">${escapeHTML(feat.title)}</h3>
                <p class="featured-datetime">${formatLongDate(feat.event_date)} · ${escapeHTML(feat.event_time)}</p>
                <p class="featured-location">${escapeHTML(feat.location)}</p>
                <p class="featured-desc">${escapeHTML(feat.description)}</p>
                <button type="button" id="featured-detail-btn" class="featured-cta-btn">${t("Ver detalles →", "View details →")}</button>
            </div>
        `;
        document.getElementById("featured-detail-btn").addEventListener("click", () => openEventModal(feat, rawFeat));
    }

    function renderAgenda(displayUpcoming = upcomingEvents, displayPast = pastEvents) {
        const sourceList = showingPast ? displayPast : displayUpcoming;
        const rawSourceList = showingPast ? pastEvents : upcomingEvents;
        const filtered = activeFilter === "todos" ? sourceList : sourceList.filter((ev) => ev.modality === activeFilter);
        const rawFiltered = activeFilter === "todos" ? rawSourceList : rawSourceList.filter((ev) => ev.modality === activeFilter);

        const labelType = showingPast
            ? t("eventos anteriores", "past events")
            : t("próximos eventos", "upcoming events");
        counterEl.textContent = `${filtered.length} ${labelType}`;

        if (filtered.length === 0) {
            agendaContainer.innerHTML = `<div class="loading-box">${t(`No hay ${labelType} en esta categoría.`, `There are no ${labelType} in this category.`)}</div>`;
            return;
        }

        const monthsFull = getMonthsFull();
        const monthsShort = getMonthsShort();
        const groups = {};
        filtered.forEach((ev, idx) => {
            const { year, monthIndex } = parseLocalDate(ev.event_date);
            const key = `${monthsFull[monthIndex]} ${year}`;
            if (!groups[key]) groups[key] = [];
            groups[key].push({ ev, rawEv: rawFiltered[idx] || ev });
        });

        agendaContainer.innerHTML = "";
        Object.entries(groups).forEach(([monthLabel, itemsInMonth]) => {
            const groupDiv = document.createElement("div");
            groupDiv.className = "month-group";
            groupDiv.innerHTML = `<h3 class="month-heading">${monthLabel}</h3>`;
            const stack = document.createElement("div");
            stack.className = "month-events-stack";

            itemsInMonth.forEach(({ ev, rawEv }) => {
                const { monthIndex, day } = parseLocalDate(ev.event_date);
                const modClass = ev.modality === "virtual" ? "pill-mod-virtual" : "pill-mod-presencial";
                const row = document.createElement("article");
                const evImg = ev.image_path || "https://via.placeholder.com/160x160/1e293b/ffffff?text=FurMeet";
                row.className = "agenda-row-card";
                row.innerHTML = `
                    <div class="date-badge-box">
                        <span class="date-day">${String(day).padStart(2, "0")}</span>
                        <span class="date-month">${monthsShort[monthIndex]}</span>
                    </div>
                    <div class="agenda-thumb-box">
                        <img src="${escapeHTML(evImg)}" alt="${escapeHTML(ev.title)}" loading="lazy">
                    </div>
                    <div class="agenda-info">
                        <div><span class="event-pill ${modClass}">${escapeHTML(formatModalityLabel(ev.modality))}</span></div>
                        <h4 class="agenda-title">${escapeHTML(ev.title)}</h4>
                        <p class="agenda-meta">${escapeHTML(ev.event_time)} · ${escapeHTML(ev.location)}</p>
                        <p class="agenda-desc">${escapeHTML(ev.description)}</p>
                    </div>
                    <button type="button" class="agenda-detail-btn">${t("Ver detalles →", "View details →")}</button>
                `;
                row.querySelector(".agenda-detail-btn").addEventListener("click", () => openEventModal(ev, rawEv));
                stack.appendChild(row);
            });

            groupDiv.appendChild(stack);
            agendaContainer.appendChild(groupDiv);
        });
    }

    async function refreshDynamicEventsLanguage() {
        if (togglePastBtn) {
            togglePastBtn.textContent = showingPast
                ? t("← Ver próximos eventos", "← View upcoming events")
                : t("Eventos anteriores →", "Past events →");
        }

        if (lastLoadError !== null) {
            featuredContainer.innerHTML = `<div class="loading-box">${t(`No se pudo conectar con el servidor (${escapeHTML(lastLoadError)}).`, `Could not connect to the server (${escapeHTML(lastLoadError)}).`)}</div>`;
            agendaContainer.innerHTML = `<div class="loading-box">${t("Verifica la conexión a la base de datos.", "Please check the database connection.")}</div>`;
            return;
        }

        if (getLang() === "en") {
            const [featEn, upEn, pastEn] = await Promise.all([
                translateEventObject(featuredEventData),
                Promise.all(upcomingEvents.map(translateEventObject)),
                Promise.all(pastEvents.map(translateEventObject))
            ]);
            renderFeatured(featEn, featuredEventData);
            renderAgenda(upEn, pastEn);
        } else {
            renderFeatured(featuredEventData, featuredEventData);
            renderAgenda(upcomingEvents, pastEvents);
        }

        if (currentModalEvent && !detailModal.hidden) {
            const modalEv = getLang() === "en"
                ? await translateEventObject(currentModalEvent)
                : currentModalEvent;
            openEventModal(modalEv, currentModalEvent);
        }
    }

    if (i18n) {
        i18n.onLanguageChange(refreshDynamicEventsLanguage);
    }

    filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            activeFilter = btn.dataset.filter;
            refreshDynamicEventsLanguage();
        });
    });

    togglePastBtn.addEventListener("click", () => {
        showingPast = !showingPast;
        refreshDynamicEventsLanguage();

        const agendaSection = document.getElementById("agenda-manada-section");
        if (agendaSection) {
            agendaSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });

    async function loadEventsFromDB() {
        try {
            const response = await fetch(API_URL);
            const data = await response.json();
            if (!data.success) throw new Error(data.error || "Error al cargar datos");
            lastLoadError = null;
            featuredEventData = data.featured;
            upcomingEvents = data.upcoming || [];
            pastEvents = data.past || [];
            await refreshDynamicEventsLanguage();
        } catch (err) {
            lastLoadError = err.message;
            featuredContainer.innerHTML = `<div class="loading-box">${t(`No se pudo conectar con el servidor (${escapeHTML(err.message)}).`, `Could not connect to the server (${escapeHTML(err.message)}).`)}</div>`;
            agendaContainer.innerHTML = `<div class="loading-box">${t("Verifica la conexión a la base de datos.", "Please check the database connection.")}</div>`;
        }
    }

    loadEventsFromDB();
});