const basEditorial = (() => {
    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    const supportedLanguages = new Set(["en", "ar", "fr"]);
    const titleElement = document.querySelector("title");
    const defaultTitle = document.title;
    const originalAttributes = new WeakMap();

    function language() {
        const lang = document.documentElement.lang;
        return supportedLanguages.has(lang) ? lang : "en";
    }

    function renderText(node, lang) {
        node.textContent = node.dataset[lang] ?? node.dataset.en;
    }

    function renderAttribute(node, name, lang) {
        let originals = originalAttributes.get(node);
        if (!originals) {
            originals = {};
            originalAttributes.set(node, originals);
        }
        originals[name] ??= node.getAttribute(name);
        node.setAttribute(name, node.getAttribute("data-" + name + "-" + lang) ?? originals[name]);
    }

    function setLanguage(value) {
        const lang = supportedLanguages.has(value) ? value : "en";
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
        try { localStorage.setItem("bas-language", lang); } catch { /* Storage may be disabled. */ }
        document.querySelectorAll("[data-en][data-ar]").forEach(node => {
            renderText(node, lang);
        });
        document.querySelectorAll("img[data-src-en][data-src-ar]").forEach(image => {
            image.src = lang === "ar" ? image.dataset.srcAr : image.dataset.srcEn;
            image.alt = lang === "ar" ? image.dataset.altAr : image.dataset.altEn;
        });
        for (const attribute of ["aria-label", "alt"]) {
            document.querySelectorAll("[data-" + attribute + "-fr]").forEach(node => {
                renderAttribute(node, attribute, lang);
            });
        }
        const pageTitle = document.querySelector("[data-page-title]");
        document.title = pageTitle ? pageTitle.textContent + " — BAS" :
            (lang === "fr" ? titleElement?.dataset.titleFr || defaultTitle : defaultTitle);
        document.querySelectorAll("[data-language]").forEach(button => {
            button.setAttribute("aria-pressed", String(button.dataset.language === lang));
        });
    }

    function localized(node, en, ar, fr) {
        node.dataset.en = en;
        node.dataset.ar = ar;
        if (fr == null) delete node.dataset.fr;
        else node.dataset.fr = fr;
        renderText(node, language());
        return node;
    }

    function initializeLanguage() {
        document.querySelectorAll("[data-language]").forEach(button => {
            button.addEventListener("click", () => setLanguage(button.dataset.language));
        });
        let saved;
        try { saved = localStorage.getItem("bas-language"); } catch { /* Use the default language. */ }
        setLanguage(saved);
    }

    async function fetchList(path) {
        const response = await fetch(path);
        if (!response.ok) throw new Error("HTTP " + response.status);
        const items = await response.json();
        if (!Array.isArray(items)) throw new Error("Expected a list");
        return items;
    }

    function status(container, en, ar, fr) {
        container.replaceChildren(localized(element("p", "bas-status"), en, ar, fr));
    }

    function cleanArabic(value) {
        return String(value ?? "").normalize("NFC")
            .replace(/[ﭐ-﷿ﹰ-ﻼ]/g, letter => letter.normalize("NFKC"))
            .replace(/ھ/g, "ه")
            .replace(/[ \t]+([،؛؟.!:])/g, "$1").trim();
    }

    function articleTitle(article, node) {
        const titleAr = Number(article.id) === 26 ? "حقيقة أم خرافة؟" : cleanArabic(article.title_ar);
        return localized(node, article.title_en?.trim() || "Article", titleAr || "مقال", article.title_fr?.trim() || article.title_en?.trim() || "Article");
    }

    function articleCard(article) {
        const card = element("a", "bas-story-card");
        card.href = "article.html?" + (article.id == null
            ? "slug=" + encodeURIComponent(article.slug ?? "")
            : "id=" + encodeURIComponent(article.id));

        const frame = element("div", "bas-story-image");
        frame.setAttribute("aria-hidden", "true");
        const fallback = element("span", "bas-image-fallback", "BAS");
        frame.append(fallback);
        if (article.main_image) {
            const image = element("img");
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";
            image.addEventListener("error", () => image.remove(), { once: true });
            image.src = article.main_image;
            frame.append(image);
        }
        const details = element("div", "bas-story-copy");
        details.append(articleTitle(article, element("h3")));
        const excerptEn = article.excerpt_en?.trim() || "";
        const excerptAr = cleanArabic(article.excerpt_ar);
        const excerptFr = article.excerpt_fr?.trim();
        if (excerptEn || excerptAr || excerptFr) {
            details.append(localized(element("p", "bas-story-excerpt"), excerptEn, excerptAr, excerptFr));
        }
        const badge = basSkills.createBadge(article.id);
        if (badge) details.append(badge);
        card.append(frame, details);
        return card;
    }

    const arabicStudentNames = new Map(Object.entries({
        "Alma Habib": "ألما حبيب",
        "Ali Karsifi": "علي القرصيفي",
        "Ali Saeed": "علي سعيد",
        "Aya Raad": "آية رعد",
        "Aya Saalouk": "آية صعلوك",
        "Aya Saker": "آية صقر",
        "Batoul Al Ahmad": "بتول الأحمد",
        "Batoul Tahan": "بتول الطحان",
        "Christine Othman": "كرستين عثمان",
        "Fatima Mcheik": "فاطمة مشيك",
        "Fatima Mourad": "فاطمة مراد",
        "Fatima Raad": "فاطمة هلال رعد",
        "Ghazal Chreif": "غزل شريف",
        "Haidar Yaghi": "حيدر ياغي",
        "Jana Makhour": "جنى المقهور",
        "Jihad Jaafar": "جهاد جعفر",
        "Khawla Yazbeck": "خولة يزبك",
        "Lamar El Zein": "لامار الزين",
        "Laura Mazloum": "لورا مظلوم",
        "Leah Jammal": "ليا الجمال",
        "Leah Zaiter": "ليا زعيتر",
        "Malak Al Ahmar": "ملاك الأحمر",
        "Malak Zogheib": "ملك زغيب",
        "Manal Zaiter": "منال زعيتر",
        "Mira El Zein": "ميرا الزين",
        "Nour Al Bazzal": "نور البزال",
        "Nour Jammal": "نور الجمال",
        "Nouraya Obeid": "نوراية عبيد",
        "Rina Saleh": "رينا صالح",
        "Shahed Rifai": "شهد الرفاعي",
        "Yara Mortada": "يارا مرتضى",
        "Youzarsif Tlais": "يوزارسيف طليس",
        "Zahraa Jammal": "زهراء الجمال",
        "Zahraa Tabikh": "زهراء طبيخ",
    }));

    function studentName(node, student, creditedName) {
        const name = student?.name?.trim();
        const english = creditedName || name;
        const arabic = cleanArabic(student?.name_ar) ||
            arabicStudentNames.get(english) || arabicStudentNames.get(name);
        node.dir = "auto";
        return localized(node, english || "Student", arabic || english || "تلميذ");
    }

    function gradeInArabic(gradeName) {
        const grade = /^Grade\s+(\d+)(.*)$/i.exec(gradeName);
        const gradeArabic = {7: "السابع", 8: "الثامن", 9: "التاسع"};
        return grade && gradeArabic[grade[1]] ? "الصف " + gradeArabic[grade[1]] + grade[2] : gradeName;
    }

    function gradeInFrench(gradeName) {
        return gradeName.replace(/^Grade\s+(\d+)/i, "$1e année");
    }

    function studentCard(student) {
        const name = student.name || "";
        const card = element("a", "bas-portrait-card");
        card.href = "student.html?id=" + encodeURIComponent(student.id);
        const frame = element("div", "bas-portrait-frame");
        frame.setAttribute("aria-hidden", "true");
        const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => Array.from(part)[0]).join("");
        frame.append(element("span", "bas-portrait-initials", initials || "BAS"));

        if (student.photo?.trim()) {
            const image = element("img");
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";
            image.addEventListener("error", () => image.remove(), { once: true });
            image.src = student.photo.trim();
            frame.append(image);
            if (/^aya (hicham )?raad$/i.test(name.trim())) frame.classList.add("bas-portrait-top");
        }

        const details = element("div", "bas-portrait-copy");
        const title = studentName(element("h3"), student);
        details.append(title);
        if (student.class_name) details.append(localized(element("p"), student.class_name, gradeInArabic(student.class_name), gradeInFrench(student.class_name)));
        const quoteEn = student.quote_en?.trim();
        const quoteAr = student.quote_ar?.trim();
        const quoteFr = student.quote_fr?.trim();
        if (quoteEn || quoteAr || quoteFr) {
            details.append(localized(element("blockquote"), quoteEn || quoteAr, quoteAr || quoteEn, quoteFr || quoteEn || quoteAr));
        }

        card.append(frame, details);
        return card;
    }

    function studentLens(students) {
        const scene = element("div", "bas-lens-scene");
        const figures = element("div", "bas-lens-figures");
        const pause = localized(element("button", "bas-lens-motion"), "Pause movement", "إيقاف الحركة", "Mettre le mouvement en pause");
        pause.type = "button";
        pause.addEventListener("click", () => {
            const stopped = scene.classList.toggle("is-motion-paused");
            syncMotion();
            localized(pause, stopped ? "Resume movement" : "Pause movement",
                stopped ? "استئناف الحركة" : "إيقاف الحركة",
                stopped ? "Reprendre le mouvement" : "Mettre le mouvement en pause");
        });
        scene.append(figures, pause);

        const dialog = element("dialog", "bas-lens-dialog");
        dialog.setAttribute("aria-labelledby", "bas-lens-student-name");
        const close = localized(element("button", "bas-lens-close"), "Close", "إغلاق", "Fermer");
        close.type = "button";
        close.autofocus = true;
        const preview = element("div", "bas-lens-preview");
        dialog.append(close, preview);
        close.addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", event => {
            if (event.target === dialog) {
                const bounds = dialog.getBoundingClientRect();
                if (event.clientX < bounds.left || event.clientX > bounds.right ||
                    event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
            }
        });

        function openStudent(student) {
            const card = studentCard(student);
            const frame = card.querySelector(".bas-portrait-frame");
            frame.classList.add("bas-lens-magnifier");
            const photo = frame.querySelector("img");
            if (photo) photo.loading = "eager";
            const name = card.querySelector("h3");
            name.id = "bas-lens-student-name";
            const link = localized(element("a", "bas-primary"), "View profile", "عرض الملفّ", "Voir le profil");
            link.href = card.href;
            preview.replaceChildren(frame, card.querySelector(".bas-portrait-copy"), link);
            dialog.showModal();
            syncMotion();
        }

        const bluePoloUniformIds = new Set(["2", "13", "18", "21", "26"]);
        // Positions follow the perspective of the open surface of the dish.
        const ringSpecs = [
            { share: 0.55, xRadius: 33, yRadius: 20, offset: Math.PI / 16 },
            { share: 0.34, xRadius: 21, yRadius: 11, offset: 0 },
            { xRadius: 8, yRadius: 3.5, offset: Math.PI / 2 },
        ];
        let remaining = students.length;
        const positions = ringSpecs.flatMap(({ share, xRadius, yRadius, offset }) => {
            const count = share ? Math.min(remaining, Math.round(students.length * share)) : remaining;
            remaining -= count;
            return Array.from({ length: count }, (_, index) => {
                const angle = offset + index * 2 * Math.PI / count;
                return { angle, xRadius, yRadius };
            });
        });
        const buttons = students.map((student, index) => {
            const button = element("button", "bas-lens-figure");
            button.type = "button";
            button.setAttribute("aria-haspopup", "dialog");
            const person = element("img", "bas-lens-person");
            const poloUniform = bluePoloUniformIds.has(String(student.id));
            const variant = (poloUniform ? 1 : 2) + (index % 2) * 2;
            person.src = "images/student-miniature-beige-" + variant + ".webp";
            person.alt = "";
            person.width = 96;
            person.height = 128;
            person.decoding = "async";
            const name = studentName(element("span", "bas-lens-label"), student);
            button.append(person, name);
            button.addEventListener("click", () => openStudent(student));
            return button;
        });
        figures.replaceChildren(...buttons);

        const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
        const lapDuration = 32000;
        let orbitAngle = 0;
        let previousTime;
        let frameId = 0;
        let visible = false;
        let hovered = false;
        let keyboardFocus = false;

        function placeFigures() {
            buttons.forEach((button, index) => {
                const { angle, xRadius, yRadius } = positions[index];
                const position = angle + orbitAngle;
                button.style.left = (50 + xRadius * Math.cos(position)).toFixed(2) + "%";
                button.style.top = (61 + yRadius * Math.sin(position)).toFixed(2) + "%";
            });
        }

        function advance(time) {
            if (previousTime != null) {
                const elapsed = Math.min(time - previousTime, 50);
                orbitAngle = (orbitAngle + elapsed / lapDuration * 2 * Math.PI) % (2 * Math.PI);
                placeFigures();
            }
            previousTime = time;
            frameId = requestAnimationFrame(advance);
        }

        function syncMotion() {
            const moving = visible && !hovered && !keyboardFocus && !dialog.open &&
                !reducedMotion.matches && !scene.classList.contains("is-motion-paused");
            scene.classList.toggle("is-orbiting", moving);
            if (moving && !frameId) {
                previousTime = undefined;
                frameId = requestAnimationFrame(advance);
            } else if (!moving && frameId) {
                cancelAnimationFrame(frameId);
                frameId = 0;
            }
        }

        for (const button of buttons) {
            button.addEventListener("pointerenter", event => {
                if (event.pointerType !== "mouse") return;
                hovered = true;
                syncMotion();
            });
            button.addEventListener("pointerleave", event => {
                if (event.pointerType !== "mouse") return;
                hovered = false;
                syncMotion();
            });
        }
        figures.addEventListener("focusin", event => {
            keyboardFocus = event.target.matches(":focus-visible");
            syncMotion();
        });
        figures.addEventListener("focusout", () => {
            keyboardFocus = false;
            syncMotion();
        });
        dialog.addEventListener("close", syncMotion);
        reducedMotion.addEventListener("change", syncMotion);
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncMotion();
        });
        observer.observe(scene);
        placeFigures();
        return [scene, dialog];
    }

    async function loadStudents(container) {
        try {
            const students = await fetchList("/api/students?view=public");
            students.sort((a, b) => String(a.name ?? "").localeCompare(
                String(b.name ?? ""), "en", { sensitivity: "base", numeric: true }
            ));
            if (!students.length) {
                status(container, "No student profiles yet.", "لا توجد ملفات للتلاميذ بعد.", "Aucun profil d’élève pour le moment.");
                return;
            }
            container.replaceChildren(...studentLens(students));
        } catch (error) {
            console.error("Student profiles could not be loaded", error);
            status(container, "Could not load student profiles.", "تعذّر تحميل ملفات التلاميذ.", "Impossible de charger les profils.");
        }
    }

    return { element, localized, language, initializeLanguage, fetchList, status, cleanArabic, articleTitle, articleCard, gradeInArabic, gradeInFrench, studentName, studentCard, loadStudents };
})();
