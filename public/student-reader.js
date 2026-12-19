const subjectLabels = {
    biology: ["Biology", "الأحياء", "Biologie"],
    physics: ["Physics", "الفيزياء", "Physique"],
    chemistry: ["Chemistry", "الكيمياء", "Chimie"],
};

function studentIntroduction(article, notes) {
    const { element, localized, articleTitle } = basEditorial;
    const panel = element("section", "bas-student-introduction");
    const heading = localized(element("h2"), "From the magazine", "لمحة من المجلّة", "Dans la revue");
    heading.id = "student-introduction-title";
    panel.setAttribute("aria-labelledby", heading.id);
    panel.append(heading);

    if (notes) {
        panel.append(localized(element("p"), ...notes.about));
    } else if (article) {
        const about = element("p");
        about.append(localized(element("span"), "Contributes to BAS with ", "يشارك في مجلّة بشائر بمقال ", "Contribue à BAS avec l’article "));
        about.append(articleTitle(article, element("strong")));
        panel.append(about);
    } else {
        panel.append(localized(element("p"), "Part of the BAS student team at Al Bashaer High School.",
            "ضمن فريق تلاميذ مجلّة بشائر العلميّة في ثانويّة البشائر.", "Fait partie de l’équipe des élèves de BAS au lycée Al Bashaer."));
    }

    const subject = subjectLabels[notes?.subject];
    if (subject) {
        const subjectRow = element("p", "bas-student-subject");
        subjectRow.append(
            localized(element("span"), "Subject in the article", "المادّة المرتبطة بالمقال", "Discipline abordée"),
            localized(element("strong"), ...subject)
        );
        panel.append(subjectRow);
    }

    const voice = notes?.voice || [
        "I could bring a question to the club, explore it with my classmates and write about what we find.",
        "فيني جيب سؤال عالنادي، ونبحث فيه سوا ونكتب شو اكتشفنا.",
        "Je pourrais proposer une question au club, l’explorer avec mes camarades et écrire sur nos découvertes.",
    ];
    const motivation = element("div", "bas-student-motivation");
    motivation.append(
        localized(element("h3"), "Why BAS Science Club?", "ليش نادي العلوم BAS؟", "Pourquoi le club scientifique BAS ?"),
        localized(element("p"), ...voice)
    );
    panel.append(motivation);
    return panel;
}

async function loadStudent() {
    basEditorial.initializeLanguage();
    const { element, localized, status, studentName, studentCard, articleCard, fetchList } = basEditorial;
    const container = document.getElementById("student");
    const list = document.getElementById("articles");
    try {
        const id = new URLSearchParams(location.search).get("id");
        const articlesRequest = id ? fetchList("/api/articles?view=summary").catch(error => {
            console.error("Student articles could not be loaded", error);
            return null;
        }) : Promise.resolve([]);
        const students = id ? await fetchList("/api/students?view=public") : [];
        const student = students.find(item => String(item.id) === id);
        if (!student) {
            status(container, "Student not found.", "ملفّ التلميذ غير موجود.", "Profil introuvable.");
            list.closest("section").hidden = true;
            return;
        }
        const portrait = studentCard(student);
        const profile = element("div", "bas-issue-detail bas-student-profile");
        const portraitFrame = portrait.querySelector(".bas-portrait-frame");
        portraitFrame.querySelector("img")?.setAttribute("loading", "eager");
        const copy = portrait.querySelector(".bas-portrait-copy");
        const name = studentName(element("h1"), student);
        name.dataset.pageTitle = "";
        copy.querySelector("h3").replaceWith(name);
        document.title = name.textContent + " — BAS";
        if (student.biography_en || student.biography_ar || student.biography_fr) {
            copy.append(localized(element("p"), student.biography_en || "", student.biography_ar || "", student.biography_fr?.trim()));
        }
        profile.append(portraitFrame, copy);
        container.replaceChildren(profile);
        const articles = await articlesRequest;
        if (!articles) {
            status(list, "Could not load articles.", "تعذّر تحميل المقالات.", "Impossible de charger les articles.");
            return;
        }
        const selected = articles.filter(article => article.status === "published" &&
            String(article.student_id ?? article.author_id) === String(student.id));
        const lead = selected.find(article => basStudentProfileNotes[article.id]) ?? selected[0];
        copy.append(studentIntroduction(lead, basStudentProfileNotes[lead?.id]));
        if (selected.length) list.replaceChildren(...selected.map(articleCard));
        else status(list, "This student has no published articles yet.", "ما من مقالات منشورة لهذا التلميذ بعد.", "Aucun article publié par cet élève pour le moment.");
    } catch (error) {
        console.error("Student profile could not be loaded", error);
        status(container, "Could not load student.", "تعذّر تحميل بيانات التلميذ.", "Impossible de charger le profil.");
        list.closest("section").hidden = true;
    }
}

loadStudent();
