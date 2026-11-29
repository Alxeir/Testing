(() => {
    let currentLang = localStorage.getItem("furpanama_lang") || "es";
    const languageListeners = [];

    const TRANSLATIONS_ES_TO_EN = {
        // Títulos de pestaña (<title>)
        "FurPanamá - Inicio": "FurPanamá - Home",
        "FurPanamá - ¿Quiénes somos?": "FurPanamá - Who are we?",
        "¿Quiénes Somos? - FurPanamá": "Who Are We? - FurPanamá",
        "FurPanamá · Eventos": "FurPanamá · Events",
        "FurPanamá · Fursuiters": "FurPanamá · Fursuiters",
        "FurPanamá · ¡Apóyanos!": "FurPanamá · Support Us!",

        // Navegación, atributos globales y Footer
        "Volver al inicio": "Back to home",
        "Navegación principal": "Main navigation",
        "Cambiar idioma": "Change language",
        "¿Quienes somos?": "Who are we?",
        "¿Quiénes somos?": "Who are we?",
        "Fursuiters": "Fursuiters",
        "Eventos": "Events",
        "¡APOYANOS!": "SUPPORT US!",
        "¡Apóyanos!": "Support Us!",
        "Todos los derechos reservados": "All rights reserved",

        // Index (Cortina inicial)
        "¡La mayor comunidad Furry de Panamá ya esta aquí!": "Panama's largest Furry community is already here!",
        "¡CONOCENOS!": "MEET US!",
        "¡Conócenos!": "Meet Us!",

        // Index / ¿Quiénes somos? - Hero y Polaroids
        "🐾 ¡COMUNIDAD FURRY DE PANAMÁ! 🐾": "🐾 PANAMA'S FURRY COMMUNITY! 🐾",
        "¿Sabias que hay": "Did you know there are",
        "furros en Panamá?": "furries in Panama?",
        "No es broma. Es FurPanamá.": "No joke. It's FurPanamá.",
        "¡Conocelos y descubre quienes son": "Meet them and discover who the",
        "personas que te dan vida!": "people who bring it to life are!",
        "Conoce la comunidad": "Meet the community",
        "¡Navidad! - 2025": "Christmas! - 2025",
        "¡Tattoo Convention! - 2026": "Tattoo Convention! - 2026",
        "¡Aniversario de la comunidad! - 2026": "Community Anniversary! - 2026",
        "¡Comic Con Panamá! - 2026": "Comic Con Panama! - 2026",
        "Hunter · ¡Listo para la aventura!": "Hunter · Ready for adventure!",

        // Index / ¿Quiénes somos? - Sección 2
        "¿FurPanamá?,": "FurPanamá?,",
        "¿eso se come?": "is that edible?",
        "¡Claro que no tontito!, FurPanamá es la comunidad furry más grande de Panamá.": "Of course not, silly! FurPanamá is the largest furry community in Panama.",
        "Con más de 1 año desde su fundación, es el grupo furry panameño con mayor crecimiento del país, y con mucho futuros por delante.": "With over 1 year since its founding, it is the fastest-growing Panamanian furry group in the country, with a bright future ahead.",

        // Index / ¿Quiénes somos? - Sección 3 (Objetivos)
        "Como comunidad, nuestros objetivos son:": "As a community, our goals are:",
        "Centralizar": "Centralize",
        "Buscamos agrupar a todos los furries que se encuentran dentro de la República de Panamá.": "We aim to bring together all the furries located within the Republic of Panama.",
        "Promover": "Promote",
        "Un espacio seguro para todos, todas y todes, libre de discriminación y promulgando el amor al prójimo.": "A safe space for everyone, free of discrimination and promoting love for one another.",
        "¡Pasarla Genial!": "Have a Blast!",
        "No hay nada mejor que disfrutar espacio con personas que compartimos el mismo amor por la comunidad furry.": "There is nothing better than enjoying time with people who share the same love for the furry community.",

        // Index / ¿Quiénes somos? - Sección 4 (Encargados / Staff)
        "Encargados": "Staff & Leaders",
        "Fundador": "Founder",
        "Administrador General": "General Administrator",
        "Administrador de Marketing y Asociaciones": "Marketing & Partnerships Administrator",
        "Administrador de Reuniones Presenciales": "In-Person Meetups Administrator",
        "Administrador de Marketing": "Marketing Administrator",
        "Administrador de Proyectos": "Projects Administrator",
        "Administrador de Moderación": "Moderation Administrator",
        "Moderador": "Moderator",
        "Coordinador de Actividades Virtuales": "Virtual Activities Coordinator",
        "Consejero": "Advisor",

        // Index / ¿Quiénes somos? - Sección 5 (Aliados)
        "Nuestros queridos aliados": "Our beloved allies",

        // Fursuiters
        "Conozcan a los fursuiters más peluditos": "Meet the fluffiest fursuiters",
        "de nuestra comunidad:": "in our community:",
        "Filtrar por especie": "Filter by species",
        "Paginación de fursuiters": "Fursuiters pagination",
        "🐺 Lobo": "🐺 Wolf",
        "🐶 Canino": "🐶 Canine",
        "🐱 Felino": "🐱 Feline",
        "🐉 Dragón": "🐉 Dragon",
        "🐐 Cabra": "🐐 Goat",
        "Cabra": "Goat",
        "Dragón": "Dragon",
        "Lobo": "Wolf",
        "Canino": "Canine",
        "Felino": "Feline",
        "Foto 1": "Photo 1",
        "Foto 2": "Photo 2",
        "Foto 3": "Photo 3",
        "Ver perfil →": "View profile →",
        "“Y solo ten, mi número telefónico, para cuando te sientas sola 🥵”": "“And just take my phone number, for whenever you feel lonely 🥵”",
        "“Hunter, el lobito espacial alado. 🐺🚀": "“Hunter, the winged space wolf. 🐺🚀",
        "Un ser muy juguetón al que le encantan la Red Bull y los hot dogs. Siempre está dispuesto a dar abrazos y compartir buenos momentos. ¡Prepárate para recibir mucho cariño y diversión! 💙✨”": "A very playful being who loves Red Bull and hot dogs. Always ready to give hugs and share great moments. Get ready to receive lots of affection and fun! 💙✨”",
       "“¡Hola a todos! Soy Catmatzi,": "“Hello everyone! I'm Catmatzi,",
        "Artista de medio tiempo, me gusta mucho el automovilismo y soy muy fan de la fórmula 1 y competencias donde participen autos GT3 🏎️ 🟀”": "Part-time artist, I really like motorsports and I'm a big fan of Formula 1 and competitions where GT3 cars participate 🏎️ 🟀”",
        "“Enyel la 'cabra'.": "“Enyel the 'goat'.",
        "Bastante social que ama los Takis y la fanta de fresa. Siempre dispuesto para apoyar a sus conexiones más cercanas, y siempre dispuesto a conocer a nuevas personas. No muerde aunque así parezca.”": "Quite social, loves Takis and strawberry Fanta. Always willing to support his closest connections, and always ready to meet new people. Doesn't bite, even if it seems like it.”",

        // Eventos (Estático y Dinámico)
        "¡No te pierdas de nuestros eventos!": "Don't miss out on our events!",
        "En persona o desde casita, siempre hay una forma": "In person or from home, there's always a way",
        "de compartir con la manada.": "to hang out with the pack.",
        "El próximo encuentro": "The next gathering",
        "Una nueva excusa para reunir a la comunidad": "A new excuse to bring the community together",
        "Cargando próximo encuentro desde la base de datos...": "Loading next gathering from the database...",
        "No hay encuentro destacado configurado aún.": "No featured gathering configured yet.",
        "Así suena FurPanamá 🐾": "This is what FurPanamá sounds like 🐾",
        "PRÓXIMO MEET": "NEXT MEET",
        "La agenda de la manada": "The pack's schedule",
        "Encuentra tu próximo plan. Todas las horas corresponden a Panamá (UTC-5).": "Find your next plan. All times are in Panama time (UTC-5).",
        "Filtrar eventos": "Filter events",
        "Todos": "All",
        "Presenciales": "In-Person",
        "Virtuales": "Virtual",
        "Presencial": "In-Person",
        "Virtual": "Virtual",
        "presencial": "in-person",
        "virtual": "virtual",
        "PRESENCIAL": "IN-PERSON",
        "VIRTUAL": "VIRTUAL",
        "Cargando...": "Loading...",
        "Cargando agenda de la manada...": "Loading the pack's schedule...",
        "¿Primera vez? No necesitas tener fursuit para participar.": "First time? You don't need a fursuit to participate.",
        "Eventos anteriores →": "Past events →",
        "← Ver próximos eventos": "← View upcoming events",
        "Ver detalles →": "View details →",
        "¡Que no se te escape el próximo meet!": "Don't miss the next meet!",
        "Sigue los anuncios de la comunidad para conocer nuevos planes, confirmar ubicaciones y enterarte de cualquier cambio.": "Follow community announcements to discover new plans, confirm locations, and stay updated on any changes.",
        "Ir al Discord": "Go to Discord",
        "Cerrar": "Close",
        "Título del evento": "Event title",
        "Fecha · Hora · Lugar": "Date · Time · Location",
        "Descripción completa del evento.": "Full event description.",
        "Más información →": "More information →",
        "Verifica la conexión a la base de datos.": "Please check the database connection.",

        // Apóyanos (Estático y Modal Yappy)
        "¡La manada crece contigo!": "The pack grows with you!",
        "Síguenos, comparte y, si está a tu alcance, aporta.": "Follow us, share, and if you can, chip in.",
        "Hay muchas formas de darle una patita a FurPanamá.": "There are many ways to lend a paw to FurPanamá.",
        "Conecta con la comunidad": "Connect with the community",
        "Una conversación, una foto o un video: cada interacción nos acerca.": "A conversation, a photo, or a video: every interaction brings us closer.",
        "Tu punto de encuentro": "Your meeting point",
        "Conversa con la manada, conoce gente y entérate de los próximos meets.": "Chat with the pack, meet new people, and find out about upcoming meets.",
        "Únete a Discord →": "Join Discord →",
        "Nuestros mejores momentos": "Our best moments",
        "Fotos, novedades y recuerdos de lo que vivimos como comunidad.": "Photos, updates, and memories of what we live as a community.",
        "Síguenos en Instagram →": "Follow us on Instagram →",
        "El lado más divertido": "The funniest side",
        "Clips, fursuits y momentos que querrás compartir con tus amigos.": "Clips, fursuits, and moments you'll want to share with your friends.",
        "Encuéntranos en TikTok →": "Find us on TikTok →",
        "Una patita para FurPanamá": "A little paw for FurPanamá",
        "Si deseas hacer un aporte económico, elige la opción que corresponda a tu ubicación.": "If you wish to make a financial contribution, choose the option for your location.",
        "DESDE PANAMÁ": "FROM PANAMA",
        "Para quienes quieren apoyar a la comunidad con una donación nacional desde Panamá.": "For those who want to support the community with a national donation from Panama.",
        "Abre Yappy desde tu aplicación habitual.": "Open Yappy from your usual banking app.",
        "Busca y confirma el destinatario de la comunidad.": "Search and confirm the community recipient.",
        "Elige tu aporte y revisa los datos antes de enviar.": "Choose your contribution and review the details before sending.",
        "Destinatario de Yappy": "Yappy Recipient",
        "Donar con Yappy →": "Donate with Yappy →",
        "DESDE EL EXTRANJERO": "FROM ABROAD",
        "Para quienes nos acompañan desde otros países y quieren aportar a la comunidad.": "For those joining us from other countries who want to support the community.",
        "Accede al enlace de PayPal de la comunidad.": "Go to the community's PayPal link.",
        "Elige el importe que deseas aportar.": "Choose the amount you wish to contribute.",
        "Revisa el destinatario y confirma en PayPal.": "Review the recipient and confirm on PayPal.",
        "Enlace de donación de PayPal": "PayPal Donation Link",
        "Enlace oficial": "Official link",
        "Donar con PayPal →": "Donate with PayPal →",
        "Donar es opcional. Confirma siempre el destinatario antes de enviar tu aporte.": "Donating is optional. Always confirm the recipient before sending your contribution.",
        "Apoyar también es estar presente": "Supporting is also being present",
        "Corre la voz": "Spread the word",
        "Comparte nuestras redes y ayuda a más furries de Panamá a encontrarnos.": "Share our socials and help more furries in Panama find us.",
        "Haz comunidad": "Build community",
        "Da la bienvenida a quienes llegan y súmate a las conversaciones.": "Welcome newcomers and join the conversations.",
        "Súmate a los meets": "Join the meets",
        "Participa en los encuentros y crea nuevos recuerdos con la manada.": "Take part in gatherings and create new memories with the pack.",
        "¡Gracias por darle una patita a la manada!": "Thank you for lending a paw to the pack!",
        "Tu compañía, tus ideas y tu apoyo hacen comunidad. Con o sin donación, eres parte de FurPanamá.": "Your company, ideas, and support build community. With or without a donation, you are part of FurPanamá.",
        "Cerrar ventana": "Close window",
        "Dona con Yappy": "Donate with Yappy",
        "Escanea el código QR desde tu app de Banco General o Yappy:": "Scan the QR code from your Banco General or Yappy app:",
        "Número:": "Number:",
        "Copiar número": "Copy number",
        "¡Número copiado! ✓": "Number copied! ✓"
    };

    const TRANSLATIONS_EN_TO_ES = Object.fromEntries(
        Object.entries(TRANSLATIONS_ES_TO_EN).map(([es, en]) => [en, es])
    );

    function translateText(text, targetLang = currentLang) {
        if (!text) return text;
        const trimmed = text.trim();
        const dict = targetLang === "en" ? TRANSLATIONS_ES_TO_EN : TRANSLATIONS_EN_TO_ES;
        return dict[trimmed] ? text.replace(trimmed, dict[trimmed]) : text;
    }

    function t(esText, enText) {
        return currentLang === "en" ? enText : esText;
    }

    // API pública para los demás scripts
    window.FurPanamaI18n = {
        getLang: () => currentLang,
        t,
        translateText,
        dictEsToEn: TRANSLATIONS_ES_TO_EN,
        onLanguageChange: (fn) => {
            if (typeof fn === "function") languageListeners.push(fn);
        }
    };

    document.addEventListener("DOMContentLoaded", () => {
        const TRANSLATABLE_ATTRS = ["title", "aria-label", "placeholder", "data-caption"];
        let isApplyingLanguage = false;

        function translateSubtree(root, lang) {
            if (!root) return;

            if (root.nodeType === Node.TEXT_NODE) {
                const parentTag = root.parentElement ? root.parentElement.tagName : "";
                if (parentTag !== "SCRIPT" && parentTag !== "STYLE") {
                    const translated = translateText(root.nodeValue, lang);
                    if (translated !== root.nodeValue) {
                        root.nodeValue = translated;
                    }
                }
                return;
            }

            if (root.nodeType !== Node.ELEMENT_NODE) return;
            if (root.tagName === "SCRIPT" || root.tagName === "STYLE") return;

            const elements = [root, ...root.querySelectorAll("*")];
            elements.forEach((el) => {
                if (el.tagName === "SCRIPT" || el.tagName === "STYLE") return;
                TRANSLATABLE_ATTRS.forEach((attr) => {
                    if (el.hasAttribute(attr)) {
                        const currentVal = el.getAttribute(attr);
                        const nextVal = translateText(currentVal, lang);
                        if (nextVal !== currentVal) {
                            el.setAttribute(attr, nextVal);
                        }
                    }
                });
            });

            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
            let node;
            while ((node = walker.nextNode())) {
                const parentTag = node.parentElement ? node.parentElement.tagName : "";
                if (parentTag === "SCRIPT" || parentTag === "STYLE") continue;
                const translated = translateText(node.nodeValue, lang);
                if (translated !== node.nodeValue) {
                    node.nodeValue = translated;
                }
            }
        }

        function applyLanguage(lang) {
            isApplyingLanguage = true;
            try {
                currentLang = lang;
                localStorage.setItem("furpanama_lang", lang);
                document.documentElement.lang = lang;
                document.title = translateText(document.title, lang);

                translateSubtree(document.body, lang);

                languageListeners.forEach((fn) => fn(lang));

                document.querySelectorAll(".lang-btn").forEach((btn) => {
                    btn.innerHTML = lang === "en"
                        ? `<img src="assets/header/Usa.png" alt="United States Flag" class="flag-icon"><span>ENG</span>`
                        : `<img src="assets/header/Pa.png" alt="Bandera de Panamá" class="flag-icon"><span>ESP</span>`;
                });
            } finally {
                isApplyingLanguage = false;
            }
        }

        const domTranslationObserver = new MutationObserver((mutations) => {
            if (isApplyingLanguage || currentLang !== "en") return;
            isApplyingLanguage = true;
            try {
                mutations.forEach((mutation) => {
                    mutation.addedNodes.forEach((addedNode) => {
                        translateSubtree(addedNode, "en");
                    });
                });
            } finally {
                isApplyingLanguage = false;
            }
        });

        domTranslationObserver.observe(document.body, {
            childList: true,
            subtree: true
        });

        document.querySelectorAll(".lang-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const nextLang = currentLang === "es" ? "en" : "es";
                applyLanguage(nextLang);
            });
        });

        if (currentLang === "en") {
            applyLanguage("en");
        }
    });
})();