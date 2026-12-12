const basStudentProfileNotes = {
    1: {
        about: ["Introduces BAS through its student writers and the questions they bring to science.", "يعرّف بمجلّة بشائر من خلال كتّابها التلاميذ والأسئلة التي يطرحونها عن العلم.", "Présente BAS à travers ses écrivains étudiants et les questions qu'ils apportent à la science."],
        voice: ["I could bring ideas from my classmates to the club and help turn them into magazine stories.", "فيني آخد أفكار رفقاتي عالنادي ونحوّلها سوا لمقالات بالمجلّة.", "Je pourrais apporter des idées de mes camarades de classe au club et les transformer en magazines."],
    },
    2: {
        subject: "biology",
        about: ["Looks beyond the mushrooms we see to explore the hidden world of fungi.", "تتجاوز في مقالها الفطر الذي نراه لتستكشف عالم الفطريّات الخفيّ.", "Regardons au-delà des champignons que nous voyons pour explorer le monde caché des champignons."],
        voice: ["We could look for fungi in places we pass every day and write about what we find.", "فينا ندوّر عالفطريّات بأماكن منمرق فيها كل يوم ونكتب شو لقينا.", "Nous pourrions chercher des champignons dans des endroits où nous passons tous les jours et écrire sur ce que nous trouvons."],
    },
    3: {
        subject: "biology",
        about: ["Uses glowing organisms to bring readers closer to an unusual side of life.", "تقرّب القارئ من جانب غير مألوف من عالم الأحياء من خلال الكائنات المضيئة.", "Utilise des organismes brillants pour rapprocher les lecteurs d'un aspect inhabituel de la vie."],
        voice: ["What other creatures can glow? That’s a question we could take to the club.", "شو في كائنات تانية بتضوّي؟ هيدا سؤال فينا نبحث فيه سوا بالنادي.", "Quelles autres créatures peuvent briller ? C'est une question qu'on pourrait poser au club."],
    },
    4: {
        subject: "biology",
        about: ["Finds the science behind an everyday food by following how natural sourdough changes a dough.", "تبحث عن العلم في طعامٍ نأكله كلّ يوم، وتتتبّع كيف يغيّر التخمير الطبيعي العجين.", "Trouver la science derrière une nourriture quotidienne en suivant comment le sourdough naturel change une pâte."],
        voice: ["We could try two doughs and see which one rises first, then share what happens.", "فينا نجرّب نوعين عجين ونشوف أي واحد بيختمر قبل، ونشارك النتيجة بالمجلّة.", "On pourrait essayer deux beats et voir lequel se lève d'abord, puis partager ce qui se passe."],
    },
    8: {
        about: ["Asks how algorithms and artificial intelligence can shape the way students think and learn.", "تطرح سؤالًا عن أثر الخوارزميّات والذكاء الاصطناعي في طريقة تفكير التلاميذ وتعلّمهم.", "Demande comment les algorithmes et l'intelligence artificielle peuvent façonner la façon dont les étudiants pensent et apprennent."],
        voice: ["The club would be a place to talk about when AI helps us learn and when it does the thinking for us.", "بالنادي فينا نحكي عن إمتى الذكاء الاصطناعي بيساعدنا نتعلّم، وإمتى منخلّيه يفكّر عنّا.", "Le club serait un endroit où parler quand l'IA nous aide à apprendre et quand il fait la pensée pour nous."],
    },
    10: {
        subject: "physics",
        about: ["Uses the future of space travel to ask how far people might be able to go.", "تطرح من خلال مستقبل السفر الفضائي سؤالًا عن المسافة التي يمكن للبشر أن يبلغوها.", "Utilise l'avenir des voyages dans l'espace pour savoir jusqu'où les gens pourraient aller."],
        voice: ["We could start with one question in the club: what would we need to get to Mars?", "بالنادي فينا نبلّش من سؤال واحد: شو منحتاج لنوصل عالمريخ؟", "Nous pourrions commencer par une question dans le club: de quoi aurions-nous besoin pour arriver à Mars?"],
    },
    11: {
        subject: "physics",
        about: ["Connects changes in our climate with how sunlight and heat move through the atmosphere.", "تربط تغيّرات المناخ بكيفيّة انتقال ضوء الشمس والحرارة في الغلاف الجويّ.", "Relier les changements climatiques à la façon dont la lumière du soleil et la chaleur se déplacent dans l'atmosphère."],
        voice: ["We could look for examples of climate change close to home and tell those stories in the magazine.", "فينا ندوّر عأمثلة عن تغيّر المناخ من بيئتنا ونحكي عنها بالمجلّة.", "Nous pourrions chercher des exemples de changement climatique près de chez nous et raconter ces histoires dans le magazine."],
    },
    12: {
        subject: "chemistry",
        about: ["Explores how the properties of gold explain its uses beyond jewellery.", "تبحث كيف تفسّر خصائص الذهب استعمالاته خارج عالم المجوهرات.", "Explore comment les propriétés de l'or expliquent ses utilisations au-delà des bijoux."],
        voice: ["We could compare metals in the club and see what makes gold useful in a phone.", "فينا نقارن معادن بالنادي ونشوف شو اللي بيخلّي الذهب ينفع بالتليفون.", "On pourrait comparer les métaux dans le club et voir ce qui rend l'or utile dans un téléphone."],
    },
    13: {
        subject: "chemistry",
        about: ["Turns an everyday expression about gold into a question about trace elements in the body.", "تحوّل تعبيرًا مألوفًا عن الذهب إلى سؤال عن العناصر الموجودة بكميّات ضئيلة في الجسم.", "Transforme une expression quotidienne sur l'or en une question sur les oligo-éléments dans le corps."],
        voice: ["We could take a question like “Is there gold in our bodies?” and see where the evidence leads us.", "فينا ناخد سؤال متل «في ذهب بجسمنا؟» ونشوف لوين بيوصّلنا الدليل.", "Nous pourrions répondre à une question comme « Y a-t-il de l'or dans nos corps ? » et voir où les preuves nous mènent."],
    },
    14: {
        subject: "chemistry",
        about: ["Takes a question from the breakfast table and investigates how starch can be detected in labneh.", "تنطلق من مائدة الفطور وتبحث كيف يمكن الكشف عن النشاء في اللبنة.", "Prend une question de la table de petit déjeuner et examine comment l'amidon peut être détecté dans la labneh."],
        voice: ["With the club, a question about labneh could turn into an experiment worth writing about.", "بالنادي، سؤال عن اللبنة ممكن يصير تجربة تستاهل نكتب عنها بالمجلّة.", "Avec le club, une question sur Labneh pourrait se transformer en une expérience qui mérite d'être écrite."],
    },
    15: {
        subject: "biology",
        about: ["Follows the changes in cut watermelon and asks what affects how long it stays fresh.", "تتتبّع ما يتغيّر في البطيخ بعد تقطيعه، وتسأل عمّا يؤثّر في مدّة بقائه طازجًا.", "Suivit les changements de pastèque coupée et demande ce qui affecte le temps qu'il reste frais."],
        voice: ["We could compare two pieces of watermelon and see what keeps one fresh for longer.", "فينا نقارن قطعتين بطّيخ ونشوف شو بيخلّي وحدة تضلّ طازة أكتر.", "Nous pourrions comparer deux morceaux de pastèque et voir ce qui garde un frais plus longtemps."],
    },
    16: {
        subject: "biology",
        about: ["Uses optical illusions to ask how the brain makes sense of what the eyes see.", "تستخدم الأوهام البصريّة لتسأل كيف يفسّر الدماغ ما تراه العينان.", "Utilise des illusions optiques pour demander comment le cerveau est sensé de ce que les yeux voient."],
        voice: ["I could bring an optical illusion to the club and see if we all notice the same thing.", "فيني جيب خدعة بصريّة عالنادي وشوف إذا كلّنا مننتبه لنفس الشي.", "Je pourrais apporter une illusion optique au club et voir si on remarque tous la même chose."],
    },
    17: {
        subject: "biology",
        about: ["Explains the body’s defences through the image of an army that protects us from within.", "يشرح دفاعات الجسم من خلال تشبيه الجهاز المناعيّ بجيش يحمينا من الداخل.", "Explique les défenses du corps à travers l'image d'une armée qui nous protège de l'intérieur."],
        voice: ["We could make a simple model of how the body defends itself and use it to explain immunity.", "فينا نعمل نموذج بسيط عن كيف جسمنا بيدافع عن حاله ونستعمله لنشرح المناعة.", "Nous pourrions faire un modèle simple de la façon dont le corps se défend et l'utiliser pour expliquer l'immunité."],
    },
    18: {
        subject: "biology",
        about: ["Follows the repair of the skin and makes the stages of wound healing easier to picture.", "تتتبّع ترميم الجلد، وتقرّب مراحل التئام الجروح من القارئ.", "Suivre la réparation de la peau et rendre les étapes de la cicatrisation des plaies plus faciles à imaginer."],
        voice: ["We could make a model of how skin heals and use it to explain my article.", "فينا نعمل نموذج بيفرجي كيف الجلد بيلتئم ونستعمله لشرح مقالي.", "Nous pourrions faire un modèle de la façon dont la peau guérit et l'utiliser pour expliquer mon article."],
    },
    19: {
        subject: "biology",
        about: ["Explores how the body supports the growth of a new life during pregnancy.", "تستكشف كيف يدعم الجسم نموّ حياة جديدة خلال الحمل.", "Explore comment le corps soutient la croissance d'une nouvelle vie pendant la grossesse."],
        voice: ["We could use drawings to explain how a baby grows before birth and share them in the magazine.", "فينا نستعمل رسومات لنوضّح كيف بيكبر البيبي قبل الولادة ونشاركها بالمجلّة.", "Nous pourrions utiliser des dessins pour expliquer comment un bébé grandit avant sa naissance et les partager dans le magazine."],
    },
    20: {
        subject: "biology",
        about: ["Connects sport with the changes we can notice in our bodies during exercise.", "تربط الرياضة بالتغيّرات التي نلاحظها في أجسامنا أثناء التمرين.", "Connecte le sport avec les changements que nous pouvons remarquer dans notre corps pendant l'exercice."],
        voice: ["At the club, we could compare our pulse before and after moving and write about what changes.", "بالنادي فينا نقارن نبضنا قبل الحركة وبعدها ونكتب شو تغيّر.", "Au club, nous pourrions comparer notre pouls avant et après le déménagement et écrire sur les changements."],
    },
    21: {
        subject: "chemistry",
        about: ["Starts with a glass of water and asks what tests can reveal about what’s inside it.", "يبدأ بكأس ماء ويسأل عمّا يمكن أن تكشفه الفحوص عمّا فيه.", "Commence avec un verre d'eau et demande quels tests peuvent révéler ce qu'il y a dedans."],
        voice: ["We could take two samples of water that look the same and see what a test can tell us about them.", "فينا ناخد عيّنتين ميّ شكلن نفس الشي ونشوف شو بيخبرنا الفحص عنهن.", "Nous pourrions prendre deux échantillons d'eau qui ressemblent et voir ce qu'un test peut nous dire à leur sujet."],
    },
    22: {
        about: ["Examines the difference between using AI in class and understanding what it tells us.", "يركّز على الفرق بين استخدام الذكاء الاصطناعيّ في الصف وفهم ما يقدّمه لنا.", "Examine la différence entre l'utilisation de l'IA en classe et la compréhension de ce qu'elle nous dit."],
        voice: ["We could bring an answer from AI to the club and see if we can check it ourselves.", "فينا نجيب جواب من الذكاء الاصطناعي عالنادي ونشوف كيف منتحقّق منه لحالنا.", "Nous pourrions apporter une réponse de l'IA au club et voir si nous pouvons vérifier nous-mêmes."],
    },
    23: {
        subject: "biology",
        about: ["Turns biology questions into a challenge with explanations readers can check after playing.", "تحوّل أسئلة الأحياء إلى تحدٍّ يتبعه شرح يستطيع القارئ مراجعته بعد اللعب.", "Transforme les questions de biologie en un défi avec des explications que les lecteurs peuvent vérifier après avoir joué."],
        voice: ["I could bring a biology quiz to the club, see which questions get people talking and put those in the magazine.", "فيني جيب مسابقة أحياء عالنادي، وشوف أيّ أسئلة بتفتح نقاش وحطّها بالمجلّة.", "Je pourrais apporter un quiz de biologie au club, voir quelles questions font parler les gens et mettre ceux dans le magazine."],
    },
    25: {
        subject: "biology",
        about: ["Introduces the Stroop effect through a task that makes readers notice how their attention works.", "تقدّم تأثير ستروب من خلال مهمّة تساعد القارئ على ملاحظة طريقة عمل انتباهه.", "Introduit l'effet Stroop à travers une tâche qui fait remarquer aux lecteurs comment leur attention fonctionne."],
        voice: ["We could try the Stroop challenge in the club and see if the same colours trip us up.", "فينا نجرّب تحدّي ستروب بالنادي ونشوف إذا نفس الألوان بتربكنا.", "Nous pourrions essayer le défi Stroop dans le club et voir si les mêmes couleurs nous emportent."],
    },
    26: {
        about: ["Invites readers to test familiar claims before checking what the evidence says.", "تدعو القرّاء إلى اختبار أفكار شائعة ثمّ مراجعة ما يقوله الدليل عنها.", "Invite les lecteurs à tester des allégations familières avant de vérifier ce que dit la preuve."],
        voice: ["We could pick a claim people repeat and look for enough evidence to call it fact or myth.", "فينا ناخد فكرة كتير منسمعها وندوّر عالدليل لنشوف إذا هي حقيقة أو خرافة.", "Nous pourrions choisir une revendication que les gens répètent et chercher suffisamment de preuves pour l'appeler fait ou mythe."],
    },
    27: {
        subject: "biology",
        about: ["Looks at how the eyes and brain work together, starting with things that can fool our vision.", "تبحث كيف تعمل العينان والدماغ معًا، انطلاقًا ممّا قد يخدع بصرنا.", "Regardez comment les yeux et le cerveau fonctionnent ensemble, en commençant par des choses qui peuvent tromper notre vision."],
        voice: ["We could all look at the same picture and compare what each of us saw first.", "فينا نتطلّع كلّنا عالصورة نفسها ونقارن شو شاف كلّ واحد منّا بالأوّل.", "Nous pourrions tous regarder la même image et comparer ce que chacun d'entre nous a vu en premier."],
    },
    28: {
        subject: "physics",
        about: ["Uses clues and detective cases to engage readers with science questions, including how light behaves.", "تستخدم الأدلة وألغاز التحقيق لتشرك القارئ في أسئلة علميّة، ومنها كيف يتصرّف الضوء.", "Utilise des indices et des cas de détectives pour engager les lecteurs avec des questions scientifiques, y compris la façon dont la lumière se comporte."],
        voice: ["I could bring a new mystery to the club and see if the clues are enough for my classmates to crack it.", "فيني جيب لغز جديد عالنادي وشوف إذا الأدلّة بتكفّي رفقاتي ليحلّوه.", "Je pourrais apporter un nouveau mystère au club et voir si les indices suffisent à mes camarades de classe pour le casser."],
    },
};
