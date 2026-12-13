// Textos da interface. Para um novo idioma, copie um bloco e traduza.
window.DiaryI18n = {
  pt: {
    langName: 'Português', tagline: 'Diário de introdução alimentar',
    tabToday: 'Hoje', tabFoods: 'Alimentos', tabProgress: 'Progresso', tabSettings: 'Definições', dotHint: 'tem algo por fazer', mealLate: 'ainda por registar', certKicker: 'Desafio dos 100 alimentos', certFoods: 'alimentos provados', certAlt: m => `Certificado de ${m} alimentos provados`,
    marcoTitle: m => `${m} alimentos provados!`, marcoLead: (n, m) => n ? `${n} já provou ${m} alimentos diferentes. Guarda o certificado ou partilha-o com a família.` : `Já foram ${m} alimentos diferentes. Guarda o certificado ou partilha-o com a família.`,
    certShare: 'Partilhar certificado', certSave: 'Guardar imagem', certOpen: m => `Ver o certificado de ${m} alimentos`,
    rewardKicker: 'O teu prémio', rewardText: p => `${p}% de desconto na loja Petit Nuvem para celebrar. Usa este código ao finalizar a compra:`, rewardLogin: 'Tens um prémio à espera na loja. Inicia sessão com a tua conta da loja Petit Nuvem para veres o código.', rewardLoginBtn: 'Iniciar sessão', rewardWaitDate: d => `O prémio da loja fica disponível a ${d}. Continua a registar as refeições e volta cá pelas medalhas do Progresso.`, rewardWaitCount: (n, d) => `Para o prémio da loja contam os alimentos registados nas refeições, no próprio dia ou até ${d} dias depois, com um máximo de ${n} alimentos novos por dia. Continua a registar e o prémio aparece aqui.`, rewardFine: min => `Válido em compras a partir de ${min} €, exceto kits e packs. Uma utilização por cliente. Não acumula com outros descontos.`, rewardShop: 'Usar na loja', sameYesterday: 'Igual a ontem', planDone: 'Comeu o planeado', recentFoods: 'Recentes',
    today: 'Hoje', prevDay: 'Dia anterior', nextDay: 'Dia seguinte',
    addFood: '+ Registar alimento', emptyDay: 'Ainda sem registos neste dia.',
    ageMonths: n => n === 1 ? '1 mês' : `${n} meses`, ageLine: (name, age) => `${name} · ${age}`,
    setupHint: 'Indica o nome e a data de nascimento nas Definições para ver a idade aqui.',
    search: 'Procurar alimento…', all: 'Todos', noResults: 'Nenhum alimento encontrado.',
    cat: { veg: 'Legumes', fruit: 'Fruta', grain: 'Cereais', protein: 'Proteínas', dairy: 'Laticínios', herb: 'Ervas e especiarias', other: 'Outros' },
    allergenName: { egg: 'Ovo', milk: 'Leite', peanut: 'Amendoim', nuts: 'Frutos secos', gluten: 'Glúten', fish: 'Peixe', shellfish: 'Marisco', soy: 'Soja', sesame: 'Sésamo' },
    allergenBadge: 'Alergénio', triedTimes: n => n === 1 ? 'Provou 1 vez' : `Provou ${n} vezes`, notTried: 'Ainda não provou',
    infoAllergen: a => `Alergénio comum (${a}). Oferece em pequena quantidade, um alergénio novo de cada vez, e observa nas horas seguintes.`,
    infoMin12: 'Não oferecer antes dos 12 meses.',
    infoChoke: 'Risco de engasgamento: oferece esmagado, moído ou cortado em pedaços pequenos, nunca inteiro.',
    history: 'Histórico', logThis: 'Registar este alimento',
    howWasIt: 'Como correu?', liked: 'Gostou', neutral: 'Assim-assim', disliked: 'Não gostou',
    suspectReaction: 'Suspeita de reação (pele, vómitos, outro)', note: 'Nota (opcional)',
    save: 'Guardar', cancel: 'Cancelar', remove: 'Apagar', close: 'Fechar', reactionFlag: 'Suspeita de reação',
    foodsTried: 'alimentos provados', byCategory: 'Por categoria', allergensTitle: 'Alergénios introduzidos',
    introduced: 'Introduzido', pending: 'Por introduzir', reactionsTitle: 'Suspeitas de reação', noReactions: 'Nenhuma suspeita registada.',
    reactionAdvice: 'Fala com o pediatra antes de voltares a oferecer estes alimentos.',
    language: 'Idioma', babyName: 'Nome do bebé', birthDate: 'Data de nascimento',
    data: 'Os teus dados', dataNote: 'Tudo fica guardado apenas neste dispositivo. Faz uma cópia para não perderes os registos.',
    exportData: 'Exportar cópia', importData: 'Importar cópia', clearData: 'Apagar tudo',
    confirmClear: 'Apagar todos os registos? Não é possível desfazer.', importOk: 'Cópia importada.', importFail: 'Ficheiro inválido.',
    disclaimer: 'Esta app é um diário e não substitui o aconselhamento médico. As recomendações variam de país para país: segue as indicações do pediatra do teu bebé. Em caso de dificuldade em respirar ou inchaço da cara, liga para o 112 (número de emergência em Portugal e na União Europeia).',
    tips: ['Um alimento novo de cada vez ajuda a perceber o que o bebé gosta e tolera.', 'Recusar à primeira é normal. Volta a oferecer noutro dia, sem insistir.', 'Sem sal e sem açúcar adicionados nas primeiras refeições.', 'O bebé deve comer sentado e sempre acompanhado por um adulto.', 'Oferece alergénios novos de manhã, para poderes observar durante o dia.']
  },
  en: {
    langName: 'English', tagline: 'Starting solids diary',
    tabToday: 'Today', tabFoods: 'Foods', tabProgress: 'Progress', tabSettings: 'Settings', dotHint: 'something to do', mealLate: 'not logged yet', certKicker: 'The 100 foods challenge', certFoods: 'foods tried', certAlt: m => `Certificate for ${m} foods tried`,
    marcoTitle: m => `${m} foods tried!`, marcoLead: (n, m) => n ? `${n} has now tried ${m} different foods. Save the certificate or share it with the family.` : `That's ${m} different foods so far. Save the certificate or share it with the family.`,
    certShare: 'Share certificate', certSave: 'Save image', certOpen: m => `View the ${m} foods certificate`,
    rewardKicker: 'Your reward', rewardText: p => `${p}% off at the Petit Nuvem shop to celebrate. Use this code at checkout:`, rewardLogin: 'You have a reward waiting in the shop. Sign in with your Petit Nuvem shop account to see the code.', rewardLoginBtn: 'Sign in', rewardWaitDate: d => `The shop reward will be available on ${d}. Keep logging meals and come back through the Progress medals.`, rewardWaitCount: (n, d) => `The shop reward counts foods logged in meals, on the day or up to ${d} days later, with at most ${n} new foods a day. Keep logging and the reward will appear here.`, rewardFine: min => `Valid on orders from ${min} €, excluding kits and packs. One use per customer. Cannot be combined with other discounts.`, rewardShop: 'Use in the shop', sameYesterday: 'Same as yesterday', planDone: 'Ate what was planned', recentFoods: 'Recent',
    today: 'Today', prevDay: 'Previous day', nextDay: 'Next day',
    addFood: '+ Log a food', emptyDay: 'Nothing logged for this day yet.',
    ageMonths: n => n === 1 ? '1 month' : `${n} months`, ageLine: (name, age) => `${name} · ${age}`,
    setupHint: "Add your baby's name and date of birth in Settings to see their age here.",
    search: 'Search foods…', all: 'All', noResults: 'No foods found.',
    cat: { veg: 'Vegetables', fruit: 'Fruit', grain: 'Grains', protein: 'Proteins', dairy: 'Dairy', herb: 'Herbs & spices', other: 'Other' },
    allergenName: { egg: 'Egg', milk: 'Milk', peanut: 'Peanut', nuts: 'Tree nuts', gluten: 'Gluten', fish: 'Fish', shellfish: 'Shellfish', soy: 'Soy', sesame: 'Sesame' },
    allergenBadge: 'Allergen', triedTimes: n => n === 1 ? 'Tried once' : `Tried ${n} times`, notTried: 'Not tried yet',
    infoAllergen: a => `Common allergen (${a}). Offer a small amount, one new allergen at a time, and watch over the following hours.`,
    infoMin12: 'Do not offer before 12 months.',
    infoChoke: 'Choking risk: offer mashed, ground or cut into small pieces, never whole.',
    history: 'History', logThis: 'Log this food',
    howWasIt: 'How did it go?', liked: 'Liked it', neutral: 'So-so', disliked: 'Disliked it',
    suspectReaction: 'Suspected reaction (skin, vomiting, other)', note: 'Note (optional)',
    save: 'Save', cancel: 'Cancel', remove: 'Delete', close: 'Close', reactionFlag: 'Suspected reaction',
    foodsTried: 'foods tried', byCategory: 'By category', allergensTitle: 'Allergens introduced',
    introduced: 'Introduced', pending: 'Not yet', reactionsTitle: 'Suspected reactions', noReactions: 'No suspected reactions logged.',
    reactionAdvice: 'Talk to your paediatrician before offering these foods again.',
    language: 'Language', babyName: "Baby's name", birthDate: 'Date of birth',
    data: 'Your data', dataNote: 'Everything is stored only on this device. Export a backup so you do not lose your records.',
    exportData: 'Export backup', importData: 'Import backup', clearData: 'Delete everything',
    confirmClear: 'Delete all records? This cannot be undone.', importOk: 'Backup imported.', importFail: 'Invalid file.',
    disclaimer: "This app is a diary and does not replace medical advice. Guidance varies between countries: follow your baby's paediatrician. If your baby has trouble breathing or facial swelling, call your emergency number (112 in the EU, 999 in the UK, 911 in the US).",
    tips: ['One new food at a time helps you see what your baby likes and tolerates.', 'Refusing at first is normal. Offer it again another day, without pressure.', 'No added salt or sugar in first foods.', 'Your baby should eat sitting up, always with an adult present.', 'Offer new allergens in the morning so you can watch during the day.']
  },
  es: {
    langName: 'Español', tagline: 'Diario de alimentación complementaria',
    tabToday: 'Hoy', tabFoods: 'Alimentos', tabProgress: 'Progreso', tabSettings: 'Ajustes', dotHint: 'tienes algo pendiente', mealLate: 'aún sin registrar', certKicker: 'El reto de los 100 alimentos', certFoods: 'alimentos probados', certAlt: m => `Certificado de ${m} alimentos probados`,
    marcoTitle: m => `¡${m} alimentos probados!`, marcoLead: (n, m) => n ? `${n} ya ha probado ${m} alimentos diferentes. Guarda el certificado o compártelo con la familia.` : `Ya van ${m} alimentos diferentes. Guarda el certificado o compártelo con la familia.`,
    certShare: 'Compartir certificado', certSave: 'Guardar imagen', certOpen: m => `Ver el certificado de ${m} alimentos`,
    rewardKicker: 'Tu premio', rewardText: p => `${p}% de descuento en la tienda Petit Nuvem para celebrarlo. Usa este código al finalizar la compra:`, rewardLogin: 'Tienes un premio esperándote en la tienda. Inicia sesión con tu cuenta de la tienda Petit Nuvem para ver el código.', rewardLoginBtn: 'Iniciar sesión', rewardWaitDate: d => `El premio de la tienda estará disponible el ${d}. Sigue registrando las comidas y vuelve desde las medallas de Progreso.`, rewardWaitCount: (n, d) => `Para el premio de la tienda cuentan los alimentos registrados en las comidas, el mismo día o hasta ${d} días después, con un máximo de ${n} alimentos nuevos al día. Sigue registrando y el premio aparecerá aquí.`, rewardFine: min => `Válido en compras desde ${min} €, excepto kits y packs. Un uso por cliente. No se acumula con otros descuentos.`, rewardShop: 'Usar en la tienda', sameYesterday: 'Igual que ayer', planDone: 'Comió lo planeado', recentFoods: 'Recientes',
    today: 'Hoy', prevDay: 'Día anterior', nextDay: 'Día siguiente',
    addFood: '+ Registrar alimento', emptyDay: 'Aún no hay registros este día.',
    ageMonths: n => n === 1 ? '1 mes' : `${n} meses`, ageLine: (name, age) => `${name} · ${age}`,
    setupHint: 'Indica el nombre y la fecha de nacimiento en Ajustes para ver aquí la edad.',
    search: 'Buscar alimento…', all: 'Todos', noResults: 'No se encontró ningún alimento.',
    cat: { veg: 'Verduras', fruit: 'Fruta', grain: 'Cereales', protein: 'Proteínas', dairy: 'Lácteos', herb: 'Hierbas y especias', other: 'Otros' },
    allergenName: { egg: 'Huevo', milk: 'Leche', peanut: 'Cacahuete', nuts: 'Frutos secos', gluten: 'Gluten', fish: 'Pescado', shellfish: 'Marisco', soy: 'Soja', sesame: 'Sésamo' },
    allergenBadge: 'Alérgeno', triedTimes: n => n === 1 ? 'Lo probó 1 vez' : `Lo probó ${n} veces`, notTried: 'Aún no lo ha probado',
    infoAllergen: a => `Alérgeno frecuente (${a}). Ofrece una cantidad pequeña, un alérgeno nuevo cada vez, y observa en las horas siguientes.`,
    infoMin12: 'No ofrecer antes de los 12 meses.',
    infoChoke: 'Riesgo de atragantamiento: ofrécelo aplastado, molido o en trozos pequeños, nunca entero.',
    history: 'Historial', logThis: 'Registrar este alimento',
    howWasIt: '¿Cómo fue?', liked: 'Le gustó', neutral: 'Regular', disliked: 'No le gustó',
    suspectReaction: 'Sospecha de reacción (piel, vómitos, otro)', note: 'Nota (opcional)',
    save: 'Guardar', cancel: 'Cancelar', remove: 'Borrar', close: 'Cerrar', reactionFlag: 'Sospecha de reacción',
    foodsTried: 'alimentos probados', byCategory: 'Por categoría', allergensTitle: 'Alérgenos introducidos',
    introduced: 'Introducido', pending: 'Pendiente', reactionsTitle: 'Sospechas de reacción', noReactions: 'Ninguna sospecha registrada.',
    reactionAdvice: 'Habla con el pediatra antes de volver a ofrecer estos alimentos.',
    language: 'Idioma', babyName: 'Nombre del bebé', birthDate: 'Fecha de nacimiento',
    data: 'Tus datos', dataNote: 'Todo se guarda solo en este dispositivo. Exporta una copia para no perder los registros.',
    exportData: 'Exportar copia', importData: 'Importar copia', clearData: 'Borrar todo',
    confirmClear: '¿Borrar todos los registros? No se puede deshacer.', importOk: 'Copia importada.', importFail: 'Archivo no válido.',
    disclaimer: 'Esta app es un diario y no sustituye el consejo médico. Las recomendaciones varían según el país: sigue las indicaciones del pediatra de tu bebé. Si tiene dificultad para respirar o hinchazón en la cara, llama al 112 (número de emergencias en España y en la Unión Europea).',
    tips: ['Un alimento nuevo cada vez ayuda a ver qué le gusta y qué tolera.', 'Rechazarlo al principio es normal. Vuelve a ofrecerlo otro día, sin insistir.', 'Sin sal ni azúcar añadidos en las primeras comidas.', 'El bebé debe comer sentado y siempre acompañado por un adulto.', 'Ofrece los alérgenos nuevos por la mañana para poder observar durante el día.']
  },
  fr: {
    langName: 'Français', tagline: 'Journal de diversification alimentaire',
    tabToday: "Aujourd'hui", tabFoods: 'Aliments', tabProgress: 'Progrès', tabSettings: 'Réglages', dotHint: 'quelque chose à faire', mealLate: 'pas encore noté', certKicker: 'Le défi des 100 aliments', certFoods: 'aliments goûtés', certAlt: m => `Certificat de ${m} aliments goûtés`,
    marcoTitle: m => `${m} aliments goûtés !`, marcoLead: (n, m) => n ? `${n} a déjà goûté ${m} aliments différents. Gardez le certificat ou partagez-le avec la famille.` : `Déjà ${m} aliments différents. Gardez le certificat ou partagez-le avec la famille.`,
    certShare: 'Partager le certificat', certSave: "Enregistrer l'image", certOpen: m => `Voir le certificat des ${m} aliments`,
    rewardKicker: 'Votre récompense', rewardText: p => `${p} % de réduction dans la boutique Petit Nuvem pour fêter ça. Utilisez ce code au paiement :`, rewardLogin: 'Une récompense vous attend dans la boutique. Connectez-vous avec votre compte de la boutique Petit Nuvem pour voir le code.', rewardLoginBtn: 'Se connecter', rewardWaitDate: d => `La récompense de la boutique sera disponible le ${d}. Continuez à noter les repas et revenez par les médailles de Progrès.`, rewardWaitCount: (n, d) => `Pour la récompense de la boutique, seuls comptent les aliments notés dans les repas, le jour même ou jusqu’à ${d} jours après, avec au plus ${n} nouveaux aliments par jour. Continuez à noter et la récompense apparaîtra ici.`, rewardFine: min => `Valable dès ${min} € d’achat, hors kits et packs. Une utilisation par client. Non cumulable avec d’autres réductions.`, rewardShop: 'Utiliser en boutique', sameYesterday: 'Comme hier', planDone: 'A mangé le prévu', recentFoods: 'Récents',
    today: "Aujourd'hui", prevDay: 'Jour précédent', nextDay: 'Jour suivant',
    addFood: '+ Noter un aliment', emptyDay: 'Rien de noté pour ce jour.',
    ageMonths: n => `${n} mois`, ageLine: (name, age) => `${name} · ${age}`,
    setupHint: "Indiquez le prénom et la date de naissance dans Réglages pour voir l'âge ici.",
    search: 'Chercher un aliment…', all: 'Tous', noResults: 'Aucun aliment trouvé.',
    cat: { veg: 'Légumes', fruit: 'Fruits', grain: 'Céréales', protein: 'Protéines', dairy: 'Laitages', herb: 'Herbes et épices', other: 'Autres' },
    allergenName: { egg: 'Œuf', milk: 'Lait', peanut: 'Arachide', nuts: 'Fruits à coque', gluten: 'Gluten', fish: 'Poisson', shellfish: 'Crustacés', soy: 'Soja', sesame: 'Sésame' },
    allergenBadge: 'Allergène', triedTimes: n => n === 1 ? 'Goûté 1 fois' : `Goûté ${n} fois`, notTried: 'Pas encore goûté',
    infoAllergen: a => `Allergène courant (${a}). Proposez une petite quantité, un seul nouvel allergène à la fois, et observez dans les heures qui suivent.`,
    infoMin12: 'Ne pas proposer avant 12 mois.',
    infoChoke: "Risque d'étouffement : proposez écrasé, moulu ou coupé en petits morceaux, jamais entier.",
    history: 'Historique', logThis: 'Noter cet aliment',
    howWasIt: "Comment ça s'est passé ?", liked: 'A aimé', neutral: 'Bof', disliked: "N'a pas aimé",
    suspectReaction: 'Réaction suspectée (peau, vomissements, autre)', note: 'Note (facultatif)',
    save: 'Enregistrer', cancel: 'Annuler', remove: 'Supprimer', close: 'Fermer', reactionFlag: 'Réaction suspectée',
    foodsTried: 'aliments goûtés', byCategory: 'Par catégorie', allergensTitle: 'Allergènes introduits',
    introduced: 'Introduit', pending: 'À introduire', reactionsTitle: 'Réactions suspectées', noReactions: 'Aucune réaction suspectée notée.',
    reactionAdvice: 'Parlez-en au pédiatre avant de proposer à nouveau ces aliments.',
    language: 'Langue', babyName: 'Prénom du bébé', birthDate: 'Date de naissance',
    data: 'Vos données', dataNote: 'Tout est enregistré uniquement sur cet appareil. Exportez une copie pour ne rien perdre.',
    exportData: 'Exporter une copie', importData: 'Importer une copie', clearData: 'Tout supprimer',
    confirmClear: 'Supprimer toutes les notes ? Cette action est définitive.', importOk: 'Copie importée.', importFail: 'Fichier invalide.',
    disclaimer: "Cette app est un journal et ne remplace pas un avis médical. Les recommandations varient selon les pays : suivez les conseils du pédiatre de votre bébé. En cas de difficulté à respirer ou de gonflement du visage, appelez le 112 (numéro d’urgence en France et dans l’Union européenne).",
    tips: ["Un seul nouvel aliment à la fois aide à voir ce que bébé aime et tolère.", "Refuser au début est normal. Proposez à nouveau un autre jour, sans insister.", 'Ni sel ni sucre ajoutés dans les premiers repas.', "Bébé doit manger assis, toujours en présence d'un adulte.", 'Proposez les nouveaux allergènes le matin pour pouvoir observer dans la journée.']
  }
};

// Boas-vindas, marcos e relatório.
Object.assign(window.DiaryI18n.pt, {
  obTitle: 'Vais começar os sólidos e não sabes por onde?',
  obLead: 'O que dar primeiro, quando entram os alergénios, como servir cada alimento. Num minuto fica feito um plano para o teu bebé.',
  obPoints: ['Um plano semana a semana, com poucos alimentos novos de cada vez.', 'Como servir cada alimento na idade do bebé.', 'Os alergénios registados, um a um.'],
  obYes: 'Sim, sou eu',
  obMaking: n => n ? `A criar o plano para ${n}…` : 'A criar o plano do teu bebé…',
  obMakingSteps: ['A ver a idade do bebé', 'A escolher os primeiros alimentos', 'A ordenar os alergénios'],
  obPlanTitle: n => n ? `O plano para ${n} está pronto.` : 'O plano do teu bebé está pronto.',
  obPlanLead: n => `Primeira semana: ${n} alimentos simples para começar.`,
  obPlanAlg: (w, a) => `Primeiro alergénio na semana ${w}: ${a}.`,
  obPlanFine: 'É uma sugestão de ordem, que podes mudar quando quiseres. Segue sempre as indicações do pediatra.',
  obPlanCta: 'Continuar',
  obAccept: 'Compreendo que esta app é um diário e não substitui o aconselhamento do pediatra.',
  obPrivacy: 'Sem conta e sem publicidade. Os dados ficam apenas neste dispositivo.',
  obStart: 'Começar',
  nextMilestone: n => `Próximo marco: ${n} alimentos`, allDone: 'Completaste os 100 alimentos.',
  reportOpen: 'Relatório para o pediatra', reportTitle: 'Relatório de introdução alimentar', reportBack: 'Voltar ao progresso', reportPrint: 'Imprimir ou guardar em PDF',
  reportDate: d => `Emitido a ${d}`, reportAge: a => `Idade: ${a}`,
  reportFood: 'Alimento', reportFirst: 'Primeira vez', reportTimes: 'Vezes', reportDateCol: 'Data', reportNoteCol: 'Nota', reportAllergen: 'Alergénio',
  reportFoods: 'Alimentos provados', reportNone: 'Ainda sem registos.'
});
Object.assign(window.DiaryI18n.en, {
  obTitle: 'Starting solids and not sure where to begin?',
  obLead: 'What to offer first, when allergens come in, how to serve each food. In one minute you get a plan for your baby.',
  obPoints: ['A week-by-week plan, with only a few new foods at a time.', "How to serve each food at your baby's age.", 'Allergens logged, one by one.'],
  obYes: "Yes, that's me",
  obMaking: n => n ? `Creating the plan for ${n}…` : "Creating your baby's plan…",
  obMakingSteps: ["Checking your baby's age", 'Choosing the first foods', 'Ordering the allergens'],
  obPlanTitle: n => n ? `The plan for ${n} is ready.` : "Your baby's plan is ready.",
  obPlanLead: n => `Week one: ${n} simple foods to start with.`,
  obPlanAlg: (w, a) => `First allergen in week ${w}: ${a}.`,
  obPlanFine: "It is a suggested order that you can change whenever you like. Always follow your paediatrician's advice.",
  obPlanCta: 'Continue',
  obAccept: "I understand this app is a diary and does not replace my paediatrician's advice.",
  obPrivacy: 'No account and no ads. Your data stays on this device only.',
  obStart: 'Get started',
  nextMilestone: n => `Next milestone: ${n} foods`, allDone: 'All 100 foods completed.',
  reportOpen: 'Report for the paediatrician', reportTitle: 'Starting solids report', reportBack: 'Back to progress', reportPrint: 'Print or save as PDF',
  reportDate: d => `Issued on ${d}`, reportAge: a => `Age: ${a}`,
  reportFood: 'Food', reportFirst: 'First time', reportTimes: 'Times', reportDateCol: 'Date', reportNoteCol: 'Note', reportAllergen: 'Allergen',
  reportFoods: 'Foods tried', reportNone: 'Nothing logged yet.'
});
Object.assign(window.DiaryI18n.es, {
  obTitle: '¿Vas a empezar con los sólidos y no sabes por dónde?',
  obLead: 'Qué dar primero, cuándo entran los alérgenos, cómo servir cada alimento. En un minuto queda hecho un plan para tu bebé.',
  obPoints: ['Un plan semana a semana, con pocos alimentos nuevos cada vez.', 'Cómo servir cada alimento a la edad del bebé.', 'Los alérgenos registrados, uno a uno.'],
  obYes: 'Sí, soy yo',
  obMaking: n => n ? `Creando el plan para ${n}…` : 'Creando el plan de tu bebé…',
  obMakingSteps: ['Mirando la edad del bebé', 'Eligiendo los primeros alimentos', 'Ordenando los alérgenos'],
  obPlanTitle: n => n ? `El plan para ${n} está listo.` : 'El plan de tu bebé está listo.',
  obPlanLead: n => `Primera semana: ${n} alimentos sencillos para empezar.`,
  obPlanAlg: (w, a) => `Primer alérgeno en la semana ${w}: ${a}.`,
  obPlanFine: 'Es un orden sugerido, que puedes cambiar cuando quieras. Sigue siempre las indicaciones del pediatra.',
  obPlanCta: 'Continuar',
  obAccept: 'Entiendo que esta app es un diario y no sustituye el consejo del pediatra.',
  obPrivacy: 'Sin cuenta y sin publicidad. Los datos se quedan solo en este dispositivo.',
  obStart: 'Empezar',
  nextMilestone: n => `Próximo hito: ${n} alimentos`, allDone: 'Has completado los 100 alimentos.',
  reportOpen: 'Informe para el pediatra', reportTitle: 'Informe de alimentación complementaria', reportBack: 'Volver al progreso', reportPrint: 'Imprimir o guardar en PDF',
  reportDate: d => `Emitido el ${d}`, reportAge: a => `Edad: ${a}`,
  reportFood: 'Alimento', reportFirst: 'Primera vez', reportTimes: 'Veces', reportDateCol: 'Fecha', reportNoteCol: 'Nota', reportAllergen: 'Alérgeno',
  reportFoods: 'Alimentos probados', reportNone: 'Aún no hay registros.'
});
Object.assign(window.DiaryI18n.fr, {
  obTitle: 'Vous commencez la diversification sans savoir par où ?',
  obLead: "Quoi proposer en premier, quand arrivent les allergènes, comment servir chaque aliment. En une minute, un plan est prêt pour votre bébé.",
  obPoints: ['Un plan semaine après semaine, avec peu de nouveaux aliments à la fois.', "Comment servir chaque aliment à l'âge de bébé.", 'Les allergènes notés, un par un.'],
  obYes: "Oui, c'est moi",
  obMaking: n => n ? `Création du plan pour ${n}…` : 'Création du plan de votre bébé…',
  obMakingSteps: ["On regarde l'âge de bébé", 'On choisit les premiers aliments', 'On ordonne les allergènes'],
  obPlanTitle: n => n ? `Le plan pour ${n} est prêt.` : 'Le plan de votre bébé est prêt.',
  obPlanLead: n => `Première semaine : ${n} aliments simples pour commencer.`,
  obPlanAlg: (w, a) => `Premier allergène en semaine ${w} : ${a}.`,
  obPlanFine: "C'est un ordre suggéré, que vous pouvez modifier à tout moment. Suivez toujours les conseils du pédiatre.",
  obPlanCta: 'Continuer',
  obAccept: "Je comprends que cette app est un journal et ne remplace pas l'avis du pédiatre.",
  obPrivacy: 'Sans compte et sans publicité. Vos données restent uniquement sur cet appareil.',
  obStart: 'Commencer',
  nextMilestone: n => `Prochaine étape : ${n} aliments`, allDone: 'Les 100 aliments sont complétés.',
  reportOpen: 'Compte rendu pour le pédiatre', reportTitle: 'Compte rendu de diversification', reportBack: 'Retour aux progrès', reportPrint: 'Imprimer ou enregistrer en PDF',
  reportDate: d => `Établi le ${d}`, reportAge: a => `Âge : ${a}`,
  reportFood: 'Aliment', reportFirst: 'Première fois', reportTimes: 'Fois', reportDateCol: 'Date', reportNoteCol: 'Note', reportAllergen: 'Allergène',
  reportFoods: 'Aliments goûtés', reportNone: 'Rien de noté pour le moment.'
});

// Semana, observação de alergénios, sugestão do dia e estatísticas.
Object.assign(window.DiaryI18n.pt, {
  prevWeek: 'Semana anterior', nextWeek: 'Semana seguinte',
  checkEyebrow: 'Alergénio em observação', checkTitle: f => `${f}: houve alguma reação?`, checkNone: 'Sem reação', checkYes: 'Houve reação',
  suggestTitle: 'Sugestão de hoje', logShort: 'Registar',
  statLogs: n => n === 1 ? 'registo' : 'registos', statStreak: n => n === 1 ? 'dia seguido' : 'dias seguidos', statDays: n => n === 1 ? 'dia com registo' : 'dias com registo',
  lastOffered: d => `Última vez: ${d}`,
  allergenKeep: 'Depois de introduzido sem reação, é habitual manter o alergénio na alimentação regular. Confirma a frequência com o pediatra.',
  retryTitle: 'Para voltar a oferecer', retryNote: 'Recusar à primeira é normal: muitos bebés precisam de provar várias vezes.'
});
Object.assign(window.DiaryI18n.en, {
  prevWeek: 'Previous week', nextWeek: 'Next week',
  checkEyebrow: 'Allergen under watch', checkTitle: f => `${f}: any reaction?`, checkNone: 'No reaction', checkYes: 'There was a reaction',
  suggestTitle: "Today's suggestion", logShort: 'Log',
  statLogs: n => n === 1 ? 'entry' : 'entries', statStreak: n => 'day streak', statDays: n => n === 1 ? 'day logged' : 'days logged',
  lastOffered: d => `Last time: ${d}`,
  allergenKeep: 'Once introduced without a reaction, allergens are usually kept in the regular diet. Check how often with your paediatrician.',
  retryTitle: 'Worth offering again', retryNote: 'Refusing at first is normal: many babies need several tries.'
});
Object.assign(window.DiaryI18n.es, {
  prevWeek: 'Semana anterior', nextWeek: 'Semana siguiente',
  checkEyebrow: 'Alérgeno en observación', checkTitle: f => `${f}: ¿hubo alguna reacción?`, checkNone: 'Sin reacción', checkYes: 'Hubo reacción',
  suggestTitle: 'Sugerencia de hoy', logShort: 'Registrar',
  statLogs: n => n === 1 ? 'registro' : 'registros', statStreak: n => n === 1 ? 'día seguido' : 'días seguidos', statDays: n => n === 1 ? 'día con registro' : 'días con registro',
  lastOffered: d => `Última vez: ${d}`,
  allergenKeep: 'Una vez introducido sin reacción, lo habitual es mantener el alérgeno en la alimentación. Consulta la frecuencia con el pediatra.',
  retryTitle: 'Para volver a ofrecer', retryNote: 'Rechazarlo al principio es normal: muchos bebés necesitan probarlo varias veces.'
});
Object.assign(window.DiaryI18n.fr, {
  prevWeek: 'Semaine précédente', nextWeek: 'Semaine suivante',
  checkEyebrow: 'Allergène à surveiller', checkTitle: f => `${f} : une réaction ?`, checkNone: 'Aucune réaction', checkYes: 'Il y a eu une réaction',
  suggestTitle: 'Suggestion du jour', logShort: 'Noter',
  statLogs: n => n === 1 ? 'note' : 'notes', statStreak: n => n === 1 ? 'jour de suite' : 'jours de suite', statDays: n => n === 1 ? 'jour noté' : 'jours notés',
  lastOffered: d => `Dernière fois : ${d}`,
  allergenKeep: "Une fois introduit sans réaction, l'allergène est généralement maintenu dans l'alimentation. Vérifiez la fréquence avec le pédiatre.",
  retryTitle: 'À proposer de nouveau', retryNote: "Refuser au début est normal : beaucoup de bébés ont besoin de plusieurs essais."
});

// Receitas.
Object.assign(window.DiaryI18n.pt, {
  tabRecipes: 'Receitas', recipeOfDay: 'Receita do dia', recipesAll: 'Todas', stage: n => `${n}+ meses`, searchRecipes: 'Procurar receita…',
  ingredients: 'Ingredientes', howTo: 'Como fazer', recipeFoods: 'Alimentos desta receita', recipeFoodsHint: 'Toca num alimento para o registares no dia de hoje.',
  recipesWith: 'Receitas com este alimento', recipesEmpty: 'Nenhuma receita encontrada.',
  recipeNote: 'Adapta a textura à fase do bebé e segue as orientações do pediatra sobre a introdução de novos alimentos.',
  bookTitle: 'Mais receitas no livro «A Primeira Colher»', bookText: 'Livro digital com receitas dos 6 aos 12 meses, organizadas por fase.', bookCta: 'Ver o livro'
});
Object.assign(window.DiaryI18n.en, {
  tabRecipes: 'Recipes', recipeOfDay: 'Recipe of the day', recipesAll: 'All', stage: n => `${n}+ months`, searchRecipes: 'Search recipes…',
  ingredients: 'Ingredients', howTo: 'Method', recipeFoods: 'Foods in this recipe', recipeFoodsHint: 'Tap a food to log it for today.',
  recipesWith: 'Recipes with this food', recipesEmpty: 'No recipes found.',
  recipeNote: "Adapt the texture to your baby's stage and follow your paediatrician's guidance on new foods.",
  bookTitle: 'More recipes in the book “The First Spoon”', bookText: 'A digital book with recipes from 6 to 12 months, organised by stage.', bookCta: 'See the book'
});
Object.assign(window.DiaryI18n.es, {
  tabRecipes: 'Recetas', recipeOfDay: 'Receta del día', recipesAll: 'Todas', stage: n => `${n}+ meses`, searchRecipes: 'Buscar receta…',
  ingredients: 'Ingredientes', howTo: 'Preparación', recipeFoods: 'Alimentos de esta receta', recipeFoodsHint: 'Toca un alimento para registrarlo hoy.',
  recipesWith: 'Recetas con este alimento', recipesEmpty: 'No se encontró ninguna receta.',
  recipeNote: 'Adapta la textura a la etapa del bebé y sigue las indicaciones del pediatra sobre los alimentos nuevos.',
  bookTitle: 'Más recetas en el libro', bookText: 'Libro digital con recetas de los 6 a los 12 meses, organizadas por etapa.', bookCta: 'Ver el libro'
});
Object.assign(window.DiaryI18n.fr, {
  tabRecipes: 'Recettes', recipeOfDay: 'Recette du jour', recipesAll: 'Toutes', stage: n => `${n}+ mois`, searchRecipes: 'Chercher une recette…',
  ingredients: 'Ingrédients', howTo: 'Préparation', recipeFoods: 'Aliments de cette recette', recipeFoodsHint: "Touchez un aliment pour le noter aujourd'hui.",
  recipesWith: 'Recettes avec cet aliment', recipesEmpty: 'Aucune recette trouvée.',
  recipeNote: "Adaptez la texture à l'étape de bébé et suivez les conseils du pédiatre sur les nouveaux aliments.",
  bookTitle: 'Plus de recettes dans le livre', bookText: 'Livre numérique avec des recettes de 6 à 12 mois, classées par étape.', bookCta: 'Voir le livre'
});

// Calorias das receitas.
Object.assign(window.DiaryI18n.pt, {
  kcal: { portion: n => `≈ ${n} kcal por porção`, unit: n => `≈ ${n} kcal por unidade`, family: n => `≈ ${n} kcal por porção de adulto` },
  kcalNote: 'Calorias estimadas a partir dos ingredientes. Servem de referência, não de meta: o apetite do bebé varia de dia para dia.'
});
Object.assign(window.DiaryI18n.en, {
  kcal: { portion: n => `≈ ${n} kcal per serving`, unit: n => `≈ ${n} kcal each`, family: n => `≈ ${n} kcal per adult serving` },
  kcalNote: "Calories are estimated from the ingredients. They are a reference, not a target: a baby's appetite varies from day to day."
});
Object.assign(window.DiaryI18n.es, {
  kcal: { portion: n => `≈ ${n} kcal por ración`, unit: n => `≈ ${n} kcal por unidad`, family: n => `≈ ${n} kcal por ración de adulto` },
  kcalNote: 'Calorías estimadas a partir de los ingredientes. Sirven de referencia, no de objetivo: el apetito del bebé varía de un día a otro.'
});
Object.assign(window.DiaryI18n.fr, {
  kcal: { portion: n => `≈ ${n} kcal par portion`, unit: n => `≈ ${n} kcal pièce`, family: n => `≈ ${n} kcal par portion adulte` },
  kcalNote: "Calories estimées à partir des ingrédients. Elles servent de repère, pas d'objectif : l'appétit de bébé varie d'un jour à l'autre."
});

// Vários bebés, plano da semana e lista de compras.
Object.assign(window.DiaryI18n.pt, {
  babies: 'Bebés', babyDefault: 'Bebé', addBaby: '+ Adicionar bebé', removeBaby: 'Remover este bebé',
  confirmRemoveBaby: n => `Remover ${n} e todos os seus registos? Não é possível desfazer.`,
  segPlan: 'Plano da semana', segShop: 'Lista de compras', planAdd: '+ Adicionar receita', planSuggest: 'Sugerir a semana', planClear: 'Limpar a semana',
  planEmpty: 'Sem receitas neste dia.', planDay: 'Plano do dia', addToPlan: 'Adicionar ao plano', chooseDay: 'Escolhe o dia', removeFromPlan: 'Remover do plano',
  planAdded: 'Adicionada ao plano.', shopEmpty: 'Adiciona receitas ao plano desta semana para veres aqui a lista de compras.',
  shopNote: 'Ingredientes das receitas do plano desta semana. Marca o que já tens.'
});
Object.assign(window.DiaryI18n.en, {
  babies: 'Babies', babyDefault: 'Baby', addBaby: '+ Add a baby', removeBaby: 'Remove this baby',
  confirmRemoveBaby: n => `Remove ${n} and all their records? This cannot be undone.`,
  segPlan: 'Weekly plan', segShop: 'Shopping list', planAdd: '+ Add a recipe', planSuggest: 'Suggest a week', planClear: 'Clear the week',
  planEmpty: 'No recipes for this day.', planDay: 'Plan for the day', addToPlan: 'Add to plan', chooseDay: 'Choose the day', removeFromPlan: 'Remove from plan',
  planAdded: 'Added to the plan.', shopEmpty: "Add recipes to this week's plan to see the shopping list here.",
  shopNote: "Ingredients for the recipes in this week's plan. Tick what you already have."
});
Object.assign(window.DiaryI18n.es, {
  babies: 'Bebés', babyDefault: 'Bebé', addBaby: '+ Añadir bebé', removeBaby: 'Quitar este bebé',
  confirmRemoveBaby: n => `¿Quitar a ${n} y todos sus registros? No se puede deshacer.`,
  segPlan: 'Plan semanal', segShop: 'Lista de la compra', planAdd: '+ Añadir receta', planSuggest: 'Sugerir la semana', planClear: 'Vaciar la semana',
  planEmpty: 'Sin recetas este día.', planDay: 'Plan del día', addToPlan: 'Añadir al plan', chooseDay: 'Elige el día', removeFromPlan: 'Quitar del plan',
  planAdded: 'Añadida al plan.', shopEmpty: 'Añade recetas al plan de esta semana para ver aquí la lista de la compra.',
  shopNote: 'Ingredientes de las recetas del plan de esta semana. Marca lo que ya tienes.'
});
Object.assign(window.DiaryI18n.fr, {
  babies: 'Bébés', babyDefault: 'Bébé', addBaby: '+ Ajouter un bébé', removeBaby: 'Retirer ce bébé',
  confirmRemoveBaby: n => `Retirer ${n} et toutes ses notes ? Cette action est définitive.`,
  segPlan: 'Menu de la semaine', segShop: 'Liste de courses', planAdd: '+ Ajouter une recette', planSuggest: 'Proposer une semaine', planClear: 'Vider la semaine',
  planEmpty: 'Aucune recette ce jour-là.', planDay: 'Menu du jour', addToPlan: 'Ajouter au menu', chooseDay: 'Choisissez le jour', removeFromPlan: 'Retirer du menu',
  planAdded: 'Ajoutée au menu.', shopEmpty: 'Ajoutez des recettes au menu de cette semaine pour voir ici la liste de courses.',
  shopNote: 'Ingrédients des recettes du menu de cette semaine. Cochez ce que vous avez déjà.'
});

// Subscrição.
Object.assign(window.DiaryI18n.pt, {
  premium: 'Premium', subTitle: 'Petit Nuvem Premium', subLead: 'Tudo o que precisas para acompanhar a alimentação do teu bebé.',
  planYearly: 'Anual', planMonthly: 'Mensal', perYear: p => `${p} por ano`, perMonth: p => `${p} por mês`, subSave: n => `Poupa ${n}%`,
  trialNote: n => `Começa com ${n} dias grátis. Cancela quando quiseres.`, subStart: 'Começar o teste grátis',
  subSoon: 'Os pagamentos ainda não estão ativos.', subTest: 'Durante o lançamento, está tudo desbloqueado para toda a gente.', subActive: 'Subscrição ativa.', subFree: 'Estás no plano gratuito.',
  subSee: 'Ver planos', subscription: 'Subscrição'
});
Object.assign(window.DiaryI18n.en, {
  premium: 'Premium', subTitle: 'Petit Nuvem Premium', subLead: "Everything you need to follow your baby's first foods.",
  planYearly: 'Yearly', planMonthly: 'Monthly', perYear: p => `${p} per year`, perMonth: p => `${p} per month`, subSave: n => `Save ${n}%`,
  trialNote: n => `Start with ${n} days free. Cancel any time.`, subStart: 'Start the free trial',
  subSoon: 'Payments are not active yet.', subTest: 'During the launch, everything is unlocked for everyone.', subActive: 'Subscription active.', subFree: 'You are on the free plan.',
  subSee: 'See plans', subscription: 'Subscription'
});
Object.assign(window.DiaryI18n.es, {
  premium: 'Premium', subTitle: 'Petit Nuvem Premium', subLead: 'Todo lo que necesitas para seguir la alimentación de tu bebé.',
  planYearly: 'Anual', planMonthly: 'Mensual', perYear: p => `${p} al año`, perMonth: p => `${p} al mes`, subSave: n => `Ahorra un ${n} %`,
  trialNote: n => `Empieza con ${n} días gratis. Cancela cuando quieras.`, subStart: 'Empezar la prueba gratis',
  subSoon: 'Los pagos aún no están activos.', subTest: 'Durante el lanzamiento, todo está desbloqueado para todos.', subActive: 'Suscripción activa.', subFree: 'Estás en el plan gratuito.',
  subSee: 'Ver planes', subscription: 'Suscripción'
});
Object.assign(window.DiaryI18n.fr, {
  premium: 'Premium', subTitle: 'Petit Nuvem Premium', subLead: "Tout ce qu'il faut pour suivre l'alimentation de votre bébé.",
  planYearly: 'Annuel', planMonthly: 'Mensuel', perYear: p => `${p} par an`, perMonth: p => `${p} par mois`, subSave: n => `Économisez ${n} %`,
  trialNote: n => `Commencez par ${n} jours gratuits. Résiliez quand vous voulez.`, subStart: "Commencer l'essai gratuit",
  subSoon: 'Les paiements ne sont pas encore actifs.', subTest: 'Pendant le lancement, tout est débloqué pour tout le monde.', subActive: 'Abonnement actif.', subFree: 'Vous utilisez la formule gratuite.',
  subSee: 'Voir les formules', subscription: 'Abonnement'
});

// Ficha do alimento: como servir por idade.
Object.assign(window.DiaryI18n.pt, {
  serveTitle: 'Como servir', serveNow: 'Agora', badgeAllergen: a => `Alergénio: ${a}`, badgeChoke: 'Risco de engasgamento', badgeMin12: 'Só depois dos 12 meses',
  serveNote: 'Orientações gerais. Cada bebé tem o seu ritmo: adapta e confirma com o pediatra. O bebé come sempre sentado e vigiado.'
});
Object.assign(window.DiaryI18n.en, {
  serveTitle: 'How to serve', serveNow: 'Now', badgeAllergen: a => `Allergen: ${a}`, badgeChoke: 'Choking risk', badgeMin12: 'Only after 12 months',
  serveNote: 'General guidance. Every baby is different: adapt it and check with your paediatrician. Your baby should always eat sitting up and supervised.'
});
Object.assign(window.DiaryI18n.es, {
  serveTitle: 'Cómo servir', serveNow: 'Ahora', badgeAllergen: a => `Alérgeno: ${a}`, badgeChoke: 'Riesgo de atragantamiento', badgeMin12: 'Solo después de los 12 meses',
  serveNote: 'Orientaciones generales. Cada bebé tiene su ritmo: adáptalas y confírmalas con el pediatra. El bebé come siempre sentado y vigilado.'
});
Object.assign(window.DiaryI18n.fr, {
  serveTitle: 'Comment servir', serveNow: 'Maintenant', badgeAllergen: a => `Allergène : ${a}`, badgeChoke: "Risque d'étouffement", badgeMin12: 'Seulement après 12 mois',
  serveNote: 'Repères généraux. Chaque bébé avance à son rythme : adaptez et vérifiez avec le pédiatre. Bébé mange toujours assis et sous surveillance.'
});

// Calendário do mês e resumo do dia.
Object.assign(window.DiaryI18n.pt, {
  prevMonth: 'Mês anterior', nextMonth: 'Mês seguinte', daySummary: 'Resumo do dia', calDay: (d, n) => n ? `${d}, ${n} registos` : d,
  sumFoods: n => n === 1 ? '1 alimento' : `${n} alimentos`, sumNew: n => n === 1 ? '1 novo' : `${n} novos`,
  sumReactions: n => n === 1 ? '1 suspeita de reação' : `${n} suspeitas de reação`, sumPlanned: n => n === 1 ? '1 receita no plano' : `${n} receitas no plano`
});
Object.assign(window.DiaryI18n.en, {
  prevMonth: 'Previous month', nextMonth: 'Next month', daySummary: 'Day summary', calDay: (d, n) => n ? `${d}, ${n} entries` : d,
  sumFoods: n => n === 1 ? '1 food' : `${n} foods`, sumNew: n => `${n} new`,
  sumReactions: n => n === 1 ? '1 suspected reaction' : `${n} suspected reactions`, sumPlanned: n => n === 1 ? '1 planned recipe' : `${n} planned recipes`
});
Object.assign(window.DiaryI18n.es, {
  prevMonth: 'Mes anterior', nextMonth: 'Mes siguiente', daySummary: 'Resumen del día', calDay: (d, n) => n ? `${d}, ${n} registros` : d,
  sumFoods: n => n === 1 ? '1 alimento' : `${n} alimentos`, sumNew: n => n === 1 ? '1 nuevo' : `${n} nuevos`,
  sumReactions: n => n === 1 ? '1 sospecha de reacción' : `${n} sospechas de reacción`, sumPlanned: n => n === 1 ? '1 receta en el plan' : `${n} recetas en el plan`
});
Object.assign(window.DiaryI18n.fr, {
  prevMonth: 'Mois précédent', nextMonth: 'Mois suivant', daySummary: 'Résumé du jour', calDay: (d, n) => n ? `${d}, ${n} notes` : d,
  sumFoods: n => n === 1 ? '1 aliment' : `${n} aliments`, sumNew: n => n === 1 ? '1 nouveau' : `${n} nouveaux`,
  sumReactions: n => n === 1 ? '1 réaction suspectée' : `${n} réactions suspectées`, sumPlanned: n => n === 1 ? '1 recette au menu' : `${n} recettes au menu`
});

// Calendário com pontos por tipo, filtros, botão de adicionar e notas do dia.
Object.assign(window.DiaryI18n.pt, {
  legendFoods: 'Alimentos', legendPlan: 'Receitas', legendNotes: 'Notas', legendReactions: 'Reações', filterNew: 'Novos',
  add: 'Adicionar', addWhat: 'O que queres registar?', optFood: 'Alimento', optFoodHint: 'O que o bebé provou',
  optRecipe: 'Receita', optRecipeHint: 'Juntar ao plano deste dia', optNote: 'Nota', optNoteHint: 'Sono, apetite, humor, o que quiseres lembrar',
  noteTitle: 'Nota do dia', notePlaceholder: 'Escreve aqui…', editNote: 'Editar nota'
});
Object.assign(window.DiaryI18n.en, {
  legendFoods: 'Foods', legendPlan: 'Recipes', legendNotes: 'Notes', legendReactions: 'Reactions', filterNew: 'New',
  add: 'Add', addWhat: 'What would you like to log?', optFood: 'Food', optFoodHint: 'Something your baby tried',
  optRecipe: 'Recipe', optRecipeHint: "Add to this day's plan", optNote: 'Note', optNoteHint: 'Sleep, appetite, mood, anything worth remembering',
  noteTitle: 'Note for the day', notePlaceholder: 'Write here…', editNote: 'Edit note'
});
Object.assign(window.DiaryI18n.es, {
  legendFoods: 'Alimentos', legendPlan: 'Recetas', legendNotes: 'Notas', legendReactions: 'Reacciones', filterNew: 'Nuevos',
  add: 'Añadir', addWhat: '¿Qué quieres registrar?', optFood: 'Alimento', optFoodHint: 'Lo que probó el bebé',
  optRecipe: 'Receta', optRecipeHint: 'Añadir al plan de este día', optNote: 'Nota', optNoteHint: 'Sueño, apetito, humor, lo que quieras recordar',
  noteTitle: 'Nota del día', notePlaceholder: 'Escribe aquí…', editNote: 'Editar nota'
});
Object.assign(window.DiaryI18n.fr, {
  legendFoods: 'Aliments', legendPlan: 'Recettes', legendNotes: 'Notes', legendReactions: 'Réactions', filterNew: 'Nouveaux',
  add: 'Ajouter', addWhat: 'Que voulez-vous noter ?', optFood: 'Aliment', optFoodHint: 'Ce que bébé a goûté',
  optRecipe: 'Recette', optRecipeHint: 'Ajouter au menu de ce jour', optNote: 'Note', optNoteHint: "Sommeil, appétit, humeur, ce que vous voulez retenir",
  noteTitle: 'Note du jour', notePlaceholder: 'Écrivez ici…', editNote: 'Modifier la note'
});

// Ficha completa, programa de alergénios, próximos alimentos, guias, páginas legais e sobre o conteúdo.
// A REVER POR PROFISSIONAL DE SAÚDE: os textos de alergénios (alg*) abaixo.
Object.assign(window.DiaryI18n.pt, {
  fromAge: n => `A partir dos ${n} meses`, chokeLevel: { low: 'Engasgamento: risco baixo', medium: 'Engasgamento: risco médio', high: 'Engasgamento: risco alto' },
  nutriTitle: 'Destaques nutricionais', tipTitle: 'Dica',
  nextFoods: 'Próximos alimentos a provar', nextFoodsHint: 'Ainda não provados e adequados à idade.',
  algTitle: 'Programa de alergénios', algOpen: 'Abrir o programa de alergénios',
  algIntro: 'Os nove alergénios mais comuns, um de cada vez. Regista cada vez que os ofereces e a app mostra em que ponto estás.',
  algBefore: 'Antes de começares, fala com o pediatra se o bebé tem eczema grave, uma alergia alimentar já conhecida ou se já houve alguma suspeita de reação.',
  algState: { todo: 'Por introduzir', doing: 'Em curso', done: 'Introduzido', reaction: 'Suspeita de reação' },
  algCount: (n, m) => `${n} de ${m} vezes sem reação`, algNext: 'Próximo passo',
  algStep: { todo: 'Primeira vez: oferece uma pequena quantidade, de manhã, num dia em que o bebé esteja bem. Não introduzas outro alergénio novo no mesmo dia e observa nas horas seguintes.',
    doing: 'Repete nos próximos dias e vai aumentando a quantidade aos poucos, se não houver reação.',
    done: 'Mantém este alergénio na alimentação habitual do bebé.',
    reaction: 'Não voltes a oferecer antes de falares com o pediatra.' },
  algDue: n => `Não é oferecido há ${n} dias. Volta a oferecer para o manter na rotina.`, algDueCard: n => n === 1 ? '1 alergénio para voltar a oferecer' : `${n} alergénios para voltar a oferecer`,
  algFoods: 'Alimentos com este alergénio', algEmergency: 'Em caso de dificuldade em respirar ou inchaço da cara, liga para o 112 (número de emergência em Portugal e na União Europeia).',
  guidesTitle: 'Guias', guidesHint: 'O essencial para começar com segurança.', guideSources: s => `Base: orientações gerais de ${s}.`, firstAidLink: 'Formação em primeiros socorros pediátricos',
  aboutTitle: 'Sobre o conteúdo', aboutText: 'Os textos desta app são informação geral sobre introdução alimentar.',
  aboutReviewed: (who, when) => `Revisto por ${who}${when ? ' em ' + when : ''}.`, aboutNotReviewed: 'Ainda não foi revisto por um profissional de saúde.',
  aboutSources: s => `Fontes de referência: ${s}.`,
  legalTitle: 'Informação legal', legalPrivacy: 'Política de privacidade', legalTerms: 'Termos de utilização', legalMedical: 'Aviso médico',
  legalDraft: 'Rascunho, ainda sem revisão jurídica.', legalNoContact: '(contacto a indicar)'
});
Object.assign(window.DiaryI18n.en, {
  fromAge: n => `From ${n} months`, chokeLevel: { low: 'Choking: low risk', medium: 'Choking: medium risk', high: 'Choking: high risk' },
  nutriTitle: 'Nutrition highlights', tipTitle: 'Tip',
  nextFoods: 'Next foods to try', nextFoodsHint: "Not tried yet and right for your baby's age.",
  algTitle: 'Allergen programme', algOpen: 'Open the allergen programme',
  algIntro: 'The nine most common allergens, one at a time. Log each time you offer them and the app shows where you are.',
  algBefore: 'Before you start, talk to your paediatrician if your baby has severe eczema, a known food allergy, or has already had a suspected reaction.',
  algState: { todo: 'Not introduced', doing: 'In progress', done: 'Introduced', reaction: 'Suspected reaction' },
  algCount: (n, m) => `${n} of ${m} times without a reaction`, algNext: 'Next step',
  algStep: { todo: 'First time: offer a small amount, in the morning, on a day your baby is well. Do not introduce another new allergen on the same day, and watch over the following hours.',
    doing: 'Repeat over the next few days and increase the amount little by little, if there is no reaction.',
    done: "Keep this allergen in your baby's regular diet.",
    reaction: 'Do not offer it again before talking to your paediatrician.' },
  algDue: n => `Not offered for ${n} days. Offer it again to keep it in the routine.`, algDueCard: n => n === 1 ? '1 allergen to offer again' : `${n} allergens to offer again`,
  algFoods: 'Foods with this allergen', algEmergency: 'If your baby has trouble breathing or facial swelling, call your emergency number (112 in the EU, 999 in the UK, 911 in the US).',
  guidesTitle: 'Guides', guidesHint: 'The essentials for a safe start.', guideSources: s => `Based on general guidance from ${s}.`, firstAidLink: 'Paediatric first-aid training',
  aboutTitle: 'About the content', aboutText: 'The texts in this app are general information about starting solids.',
  aboutReviewed: (who, when) => `Reviewed by ${who}${when ? ' on ' + when : ''}.`, aboutNotReviewed: 'Not yet reviewed by a health professional.',
  aboutSources: s => `Reference sources: ${s}.`,
  legalTitle: 'Legal information', legalPrivacy: 'Privacy policy', legalTerms: 'Terms of use', legalMedical: 'Medical notice',
  legalDraft: 'Draft, not yet reviewed by a lawyer.', legalNoContact: '(contact to be added)'
});
Object.assign(window.DiaryI18n.es, {
  fromAge: n => `A partir de los ${n} meses`, chokeLevel: { low: 'Atragantamiento: riesgo bajo', medium: 'Atragantamiento: riesgo medio', high: 'Atragantamiento: riesgo alto' },
  nutriTitle: 'Aspectos nutricionales', tipTitle: 'Consejo',
  nextFoods: 'Próximos alimentos para probar', nextFoodsHint: 'Aún sin probar y adecuados a su edad.',
  algTitle: 'Programa de alérgenos', algOpen: 'Abrir el programa de alérgenos',
  algIntro: 'Los nueve alérgenos más comunes, de uno en uno. Registra cada vez que los ofreces y la app te muestra en qué punto estás.',
  algBefore: 'Antes de empezar, habla con el pediatra si el bebé tiene eccema grave, una alergia alimentaria ya conocida o si ya hubo alguna sospecha de reacción.',
  algState: { todo: 'Por introducir', doing: 'En curso', done: 'Introducido', reaction: 'Sospecha de reacción' },
  algCount: (n, m) => `${n} de ${m} veces sin reacción`, algNext: 'Siguiente paso',
  algStep: { todo: 'Primera vez: ofrece una cantidad pequeña, por la mañana, un día en que el bebé esté bien. No introduzcas otro alérgeno nuevo el mismo día y observa en las horas siguientes.',
    doing: 'Repite en los próximos días y aumenta la cantidad poco a poco, si no hay reacción.',
    done: 'Mantén este alérgeno en la alimentación habitual del bebé.',
    reaction: 'No vuelvas a ofrecerlo antes de hablar con el pediatra.' },
  algDue: n => `No se ofrece desde hace ${n} días. Vuelve a ofrecerlo para mantenerlo en la rutina.`, algDueCard: n => n === 1 ? '1 alérgeno para volver a ofrecer' : `${n} alérgenos para volver a ofrecer`,
  algFoods: 'Alimentos con este alérgeno', algEmergency: 'Si tiene dificultad para respirar o hinchazón en la cara, llama al 112 (número de emergencias en España y en la Unión Europea).',
  guidesTitle: 'Guías', guidesHint: 'Lo esencial para empezar con seguridad.', guideSources: s => `Base: orientaciones generales de ${s}.`, firstAidLink: 'Formación en primeros auxilios pediátricos',
  aboutTitle: 'Sobre el contenido', aboutText: 'Los textos de esta app son información general sobre alimentación complementaria.',
  aboutReviewed: (who, when) => `Revisado por ${who}${when ? ' el ' + when : ''}.`, aboutNotReviewed: 'Aún no ha sido revisado por un profesional sanitario.',
  aboutSources: s => `Fuentes de referencia: ${s}.`,
  legalTitle: 'Información legal', legalPrivacy: 'Política de privacidad', legalTerms: 'Términos de uso', legalMedical: 'Aviso médico',
  legalDraft: 'Borrador, aún sin revisión jurídica.', legalNoContact: '(contacto por indicar)'
});
Object.assign(window.DiaryI18n.fr, {
  fromAge: n => `À partir de ${n} mois`, chokeLevel: { low: "Étouffement : risque faible", medium: "Étouffement : risque moyen", high: "Étouffement : risque élevé" },
  nutriTitle: 'Atouts nutritionnels', tipTitle: 'Astuce',
  nextFoods: 'Prochains aliments à goûter', nextFoodsHint: "Pas encore goûtés et adaptés à l'âge de bébé.",
  algTitle: 'Programme allergènes', algOpen: 'Ouvrir le programme allergènes',
  algIntro: "Les neuf allergènes les plus courants, un à la fois. Notez chaque fois que vous les proposez et l'app montre où vous en êtes.",
  algBefore: "Avant de commencer, parlez au pédiatre si bébé a un eczéma sévère, une allergie alimentaire déjà connue ou s'il y a déjà eu une réaction suspectée.",
  algState: { todo: 'À introduire', doing: 'En cours', done: 'Introduit', reaction: 'Réaction suspectée' },
  algCount: (n, m) => `${n} fois sur ${m} sans réaction`, algNext: 'Prochaine étape',
  algStep: { todo: "Première fois : proposez une petite quantité, le matin, un jour où bébé va bien. N'introduisez pas d'autre nouvel allergène le même jour et observez dans les heures qui suivent.",
    doing: "Recommencez dans les jours suivants et augmentez la quantité petit à petit, s'il n'y a pas de réaction.",
    done: "Gardez cet allergène dans l'alimentation habituelle de bébé.",
    reaction: "Ne le proposez plus avant d'en avoir parlé au pédiatre." },
  algDue: n => `Pas proposé depuis ${n} jours. Proposez-le à nouveau pour le garder dans la routine.`, algDueCard: n => n === 1 ? '1 allergène à proposer de nouveau' : `${n} allergènes à proposer de nouveau`,
  algFoods: 'Aliments contenant cet allergène', algEmergency: 'En cas de difficulté à respirer ou de gonflement du visage, appelez le 112 (numéro d’urgence en France et dans l’Union européenne).',
  guidesTitle: 'Guides', guidesHint: "L'essentiel pour commencer en sécurité.", guideSources: s => `Base : repères généraux de ${s}.`, firstAidLink: 'Formation aux premiers secours pédiatriques',
  aboutTitle: 'À propos du contenu', aboutText: "Les textes de cette app sont des informations générales sur la diversification alimentaire.",
  aboutReviewed: (who, when) => `Relu par ${who}${when ? ' le ' + when : ''}.`, aboutNotReviewed: "Pas encore relu par un professionnel de santé.",
  aboutSources: s => `Sources de référence : ${s}.`,
  legalTitle: 'Informations légales', legalPrivacy: 'Politique de confidentialité', legalTerms: "Conditions d'utilisation", legalMedical: 'Avertissement médical',
  legalDraft: 'Brouillon, pas encore relu par un juriste.', legalNoContact: '(contact à préciser)'
});

// Diário dos pais: texto e gravações de voz.
Object.assign(window.DiaryI18n.pt, {
  journalTitle: 'Diário', journalHint: 'Escreve ou grava como correu. Fica só neste dispositivo.', journalNew: '+ Nova entrada',
  journalEmpty: 'Ainda não escreveste nada. Como correu hoje?', journalTitleField: 'Título (opcional)', journalText: 'O que queres guardar?',
  journalPlaceholder: 'A primeira colherada, uma careta, um dia difícil…', date: 'Data',
  recStart: 'Gravar voz', recStop: 'Parar', recDelete: 'Apagar gravação', recording: 'A gravar', voiceNote: 'Gravação de voz', listen: 'Ouvir', edit: 'Editar',
  recHint: n => `Até ${n} minutos. A gravação fica só neste dispositivo.`, recUnsupported: 'Este browser não permite gravar voz.',
  micDenied: 'Não foi possível usar o microfone. Verifica a permissão.', journalNeed: 'Escreve algo ou grava a tua voz.', audioFail: 'Não foi possível guardar a gravação.',
  journalDelete: 'Apagar esta entrada do diário? Não é possível desfazer.', optJournal: 'Diário', optJournalHint: 'Escreve ou fala sobre o dia',
  backupNoAudio: 'A cópia inclui os registos e também as fotos e as gravações de voz do diário.', dictateTip: 'Para ditar em vez de escrever, usa o microfone do teclado do telemóvel.'
});
Object.assign(window.DiaryI18n.en, {
  journalTitle: 'Journal', journalHint: 'Write or record how it went. It stays on this device only.', journalNew: '+ New entry',
  journalEmpty: 'Nothing written yet. How did today go?', journalTitleField: 'Title (optional)', journalText: 'What would you like to keep?',
  journalPlaceholder: 'The first spoonful, a funny face, a hard day…', date: 'Date',
  recStart: 'Record voice', recStop: 'Stop', recDelete: 'Delete recording', recording: 'Recording', voiceNote: 'Voice recording', listen: 'Listen', edit: 'Edit',
  recHint: n => `Up to ${n} minutes. The recording stays on this device only.`, recUnsupported: 'This browser cannot record voice.',
  micDenied: 'Could not use the microphone. Check the permission.', journalNeed: 'Write something or record your voice.', audioFail: 'The recording could not be saved.',
  journalDelete: 'Delete this journal entry? This cannot be undone.', optJournal: 'Journal', optJournalHint: 'Write or talk about the day',
  backupNoAudio: 'The backup includes your records as well as the journal photos and voice recordings.', dictateTip: "To dictate instead of typing, use the microphone on your phone's keyboard."
});
Object.assign(window.DiaryI18n.es, {
  journalTitle: 'Diario', journalHint: 'Escribe o graba cómo fue. Se queda solo en este dispositivo.', journalNew: '+ Nueva entrada',
  journalEmpty: 'Aún no has escrito nada. ¿Cómo fue hoy?', journalTitleField: 'Título (opcional)', journalText: '¿Qué quieres guardar?',
  journalPlaceholder: 'La primera cucharada, una mueca, un día difícil…', date: 'Fecha',
  recStart: 'Grabar voz', recStop: 'Parar', recDelete: 'Borrar grabación', recording: 'Grabando', voiceNote: 'Grabación de voz', listen: 'Escuchar', edit: 'Editar',
  recHint: n => `Hasta ${n} minutos. La grabación se queda solo en este dispositivo.`, recUnsupported: 'Este navegador no permite grabar voz.',
  micDenied: 'No se pudo usar el micrófono. Comprueba el permiso.', journalNeed: 'Escribe algo o graba tu voz.', audioFail: 'No se pudo guardar la grabación.',
  journalDelete: '¿Borrar esta entrada del diario? No se puede deshacer.', optJournal: 'Diario', optJournalHint: 'Escribe o habla sobre el día',
  backupNoAudio: 'La copia incluye los registros y también las fotos y las grabaciones de voz del diario.', dictateTip: 'Para dictar en vez de escribir, usa el micrófono del teclado del móvil.'
});
Object.assign(window.DiaryI18n.fr, {
  journalTitle: 'Journal', journalHint: "Écrivez ou enregistrez comment ça s'est passé. Tout reste sur cet appareil.", journalNew: '+ Nouvelle entrée',
  journalEmpty: "Rien d'écrit pour le moment. Comment s'est passée la journée ?", journalTitleField: 'Titre (facultatif)', journalText: 'Que voulez-vous garder ?',
  journalPlaceholder: 'La première cuillère, une grimace, une journée difficile…', date: 'Date',
  recStart: 'Enregistrer la voix', recStop: 'Arrêter', recDelete: "Supprimer l'enregistrement", recording: 'Enregistrement', voiceNote: 'Enregistrement vocal', listen: 'Écouter', edit: 'Modifier',
  recHint: n => `Jusqu'à ${n} minutes. L'enregistrement reste sur cet appareil.`, recUnsupported: "Ce navigateur ne permet pas d'enregistrer la voix.",
  micDenied: "Impossible d'utiliser le micro. Vérifiez l'autorisation.", journalNeed: 'Écrivez quelque chose ou enregistrez votre voix.', audioFail: "L'enregistrement n'a pas pu être sauvegardé.",
  journalDelete: 'Supprimer cette entrée du journal ? Cette action est définitive.', optJournal: 'Journal', optJournalHint: 'Écrivez ou parlez de la journée',
  backupNoAudio: "La copie contient vos notes ainsi que les photos et les enregistrements vocaux du journal.", dictateTip: 'Pour dicter au lieu de taper, utilisez le micro du clavier de votre téléphone.'
});

// Diário com toque pessoal: capa, idade em cada memória, sentimentos, ideias para escrever e foto.
Object.assign(window.DiaryI18n.pt, {
  journalOf: n => `Diário de ${n}`, journalYours: 'O teu diário', memories: n => n === 1 ? '1 memória' : `${n} memórias`, since: d => `desde ${d}`,
  ageLong: (m, d) => [m ? (m === 1 ? '1 mês' : `${m} meses`) : '', d ? (d === 1 ? '1 dia' : `${d} dias`) : ''].filter(Boolean).join(' e ') || 'recém-nascido',
  ageThen: (n, a) => n ? `${n} tinha ${a}` : a,
  moodTitle: 'Como te sentiste?', moods: { joy: 'Alegria', proud: 'Orgulho', tender: 'Ternura', laugh: 'Riso', tired: 'Cansaço', worry: 'Preocupação' },
  promptsTitle: 'Sem ideias? Experimenta uma destas:',
  prompts: ['A careta de hoje', 'O que mais me surpreendeu', 'Um momento que quero guardar', 'O que correu mal e me fez rir', 'O que aprendi hoje', 'Uma coisa que lhe quero contar um dia'],
  thatDay: 'Nesse dia provou', addPhoto: 'Juntar uma foto', removePhoto: 'Tirar a foto', photoFail: 'Não foi possível usar essa foto.', photoHint: 'A foto fica só neste dispositivo.',
  journalFirst: 'A primeira página está em branco. Escreve, grava ou junta uma foto do momento.'
});
Object.assign(window.DiaryI18n.en, {
  journalOf: n => `${n}'s journal`, journalYours: 'Your journal', memories: n => n === 1 ? '1 memory' : `${n} memories`, since: d => `since ${d}`,
  ageLong: (m, d) => [m ? (m === 1 ? '1 month' : `${m} months`) : '', d ? (d === 1 ? '1 day' : `${d} days`) : ''].filter(Boolean).join(' and ') || 'newborn',
  ageThen: (n, a) => n ? `${n} was ${a} old` : a,
  moodTitle: 'How did you feel?', moods: { joy: 'Joy', proud: 'Pride', tender: 'Tenderness', laugh: 'Laughter', tired: 'Tiredness', worry: 'Worry' },
  promptsTitle: 'Stuck? Try one of these:',
  prompts: ["Today's funny face", 'What surprised me most', 'A moment I want to keep', 'What went wrong and made me laugh', 'What I learned today', 'Something I want to tell them one day'],
  thatDay: 'That day they tried', addPhoto: 'Add a photo', removePhoto: 'Remove the photo', photoFail: 'That photo could not be used.', photoHint: 'The photo stays on this device only.',
  journalFirst: 'The first page is blank. Write, record or add a photo of the moment.'
});
Object.assign(window.DiaryI18n.es, {
  journalOf: n => `Diario de ${n}`, journalYours: 'Tu diario', memories: n => n === 1 ? '1 recuerdo' : `${n} recuerdos`, since: d => `desde el ${d}`,
  ageLong: (m, d) => [m ? (m === 1 ? '1 mes' : `${m} meses`) : '', d ? (d === 1 ? '1 día' : `${d} días`) : ''].filter(Boolean).join(' y ') || 'recién nacido',
  ageThen: (n, a) => n ? `${n} tenía ${a}` : a,
  moodTitle: '¿Cómo te sentiste?', moods: { joy: 'Alegría', proud: 'Orgullo', tender: 'Ternura', laugh: 'Risa', tired: 'Cansancio', worry: 'Preocupación' },
  promptsTitle: '¿Sin ideas? Prueba una de estas:',
  prompts: ['La mueca de hoy', 'Lo que más me sorprendió', 'Un momento que quiero guardar', 'Lo que salió mal y me hizo reír', 'Lo que aprendí hoy', 'Algo que quiero contarle algún día'],
  thatDay: 'Ese día probó', addPhoto: 'Añadir una foto', removePhoto: 'Quitar la foto', photoFail: 'No se pudo usar esa foto.', photoHint: 'La foto se queda solo en este dispositivo.',
  journalFirst: 'La primera página está en blanco. Escribe, graba o añade una foto del momento.'
});
Object.assign(window.DiaryI18n.fr, {
  journalOf: n => `Journal de ${n}`, journalYours: 'Votre journal', memories: n => n === 1 ? '1 souvenir' : `${n} souvenirs`, since: d => `depuis le ${d}`,
  ageLong: (m, d) => [m ? `${m} mois` : '', d ? (d === 1 ? '1 jour' : `${d} jours`) : ''].filter(Boolean).join(' et ') || 'nouveau-né',
  ageThen: (n, a) => n ? `${n} avait ${a}` : a,
  moodTitle: 'Comment vous sentiez-vous ?', moods: { joy: 'Joie', proud: 'Fierté', tender: 'Tendresse', laugh: 'Rire', tired: 'Fatigue', worry: 'Inquiétude' },
  promptsTitle: "En panne d'idées ? Essayez l'une de celles-ci :",
  prompts: ["La grimace du jour", 'Ce qui m\'a le plus surprise', 'Un moment que je veux garder', "Ce qui a raté et m'a fait rire", "Ce que j'ai appris aujourd'hui", 'Une chose que je veux lui raconter un jour'],
  thatDay: 'Ce jour-là, bébé a goûté', addPhoto: 'Ajouter une photo', removePhoto: 'Retirer la photo', photoFail: "Cette photo n'a pas pu être utilisée.", photoHint: 'La photo reste sur cet appareil.',
  journalFirst: 'La première page est blanche. Écrivez, enregistrez ou ajoutez une photo du moment.'
});

// Boas-vindas por passos e cartão "Para começar".
Object.assign(window.DiaryI18n.pt, {
  next: 'Seguinte', back: 'Voltar', yes: 'Sim', notYet: 'Ainda não', stepOf: (a, b) => `Passo ${a} de ${b}`,
  obQ1: 'Em que precisas de mais ajuda?', obQ1Hint: 'Podes escolher mais do que uma.',
  goals: { safe: ['Começar com segurança', 'Texturas, cortes e a diferença entre reflexo de vómito e engasgamento.'],
    allergens: ['Introduzir alergénios', 'Um de cada vez, com um registo claro do que já foi oferecido.'],
    meals: ['Ideias para as refeições', 'Receitas por fase, plano da semana e lista de compras.'],
    what: ['Saber o que oferecer', 'Como servir cada alimento em cada idade.'],
    browse: ['Só estou a ver', 'Sem pressa. Fica tudo aqui para quando precisares.'] },
  obQ2: 'O bebé já começou a comer?', obQ2Hint: 'Purés, pedaços ou alergénios: tudo conta.',
  obQ3: 'Como se chama o bebé?', obQ3Hint: 'Fica só neste dispositivo e serve para personalizar a app. Podes deixar em branco.',
  obQ4: 'Só mais uma coisa',
  startTitle: 'Para começar', startHide: 'Ocultar', startFoods: 'Ver os alimentos e como os servir', startLog: 'Regista o primeiro alimento'
});
Object.assign(window.DiaryI18n.en, {
  next: 'Next', back: 'Back', yes: 'Yes', notYet: 'Not yet', stepOf: (a, b) => `Step ${a} of ${b}`,
  obQ1: 'Where do you need the most help?', obQ1Hint: 'You can choose more than one.',
  goals: { safe: ['Starting safely', 'Textures, shapes and the difference between gagging and choking.'],
    allergens: ['Introducing allergens', 'One at a time, with a clear record of what has been offered.'],
    meals: ['Meal ideas', 'Recipes by stage, a weekly plan and a shopping list.'],
    what: ['Knowing what to offer', 'How to serve each food at each age.'],
    browse: ['Just looking', 'No rush. It will all be here when you need it.'] },
  obQ2: 'Has your baby started eating yet?', obQ2Hint: 'Purées, finger foods or allergens: it all counts.',
  obQ3: "What is your baby's name?", obQ3Hint: 'It stays on this device only and is used to personalise the app. You can leave it blank.',
  obQ4: 'One last thing',
  startTitle: 'Getting started', startHide: 'Hide', startFoods: 'See the foods and how to serve them', startLog: 'Log the first food'
});
Object.assign(window.DiaryI18n.es, {
  next: 'Siguiente', back: 'Volver', yes: 'Sí', notYet: 'Todavía no', stepOf: (a, b) => `Paso ${a} de ${b}`,
  obQ1: '¿En qué necesitas más ayuda?', obQ1Hint: 'Puedes elegir más de una.',
  goals: { safe: ['Empezar con seguridad', 'Texturas, cortes y la diferencia entre arcadas y atragantamiento.'],
    allergens: ['Introducir alérgenos', 'De uno en uno, con un registro claro de lo que ya se ha ofrecido.'],
    meals: ['Ideas para las comidas', 'Recetas por etapa, plan semanal y lista de la compra.'],
    what: ['Saber qué ofrecer', 'Cómo servir cada alimento a cada edad.'],
    browse: ['Solo estoy mirando', 'Sin prisa. Todo estará aquí cuando lo necesites.'] },
  obQ2: '¿El bebé ya ha empezado a comer?', obQ2Hint: 'Purés, trozos o alérgenos: todo cuenta.',
  obQ3: '¿Cómo se llama el bebé?', obQ3Hint: 'Se queda solo en este dispositivo y sirve para personalizar la app. Puedes dejarlo en blanco.',
  obQ4: 'Solo una cosa más',
  startTitle: 'Para empezar', startHide: 'Ocultar', startFoods: 'Ver los alimentos y cómo servirlos', startLog: 'Registra el primer alimento'
});
Object.assign(window.DiaryI18n.fr, {
  next: 'Suivant', back: 'Retour', yes: 'Oui', notYet: 'Pas encore', stepOf: (a, b) => `Étape ${a} sur ${b}`,
  obQ1: "Où avez-vous le plus besoin d'aide ?", obQ1Hint: 'Vous pouvez en choisir plusieurs.',
  goals: { safe: ['Commencer en sécurité', "Textures, découpes et la différence entre haut-le-cœur et étouffement."],
    allergens: ['Introduire les allergènes', "Un à la fois, avec une trace claire de ce qui a déjà été proposé."],
    meals: ['Des idées de repas', 'Recettes par étape, menu de la semaine et liste de courses.'],
    what: ['Savoir quoi proposer', 'Comment servir chaque aliment à chaque âge.'],
    browse: ['Je regarde seulement', "Rien ne presse. Tout sera là quand vous en aurez besoin."] },
  obQ2: 'Bébé a-t-il déjà commencé à manger ?', obQ2Hint: 'Purées, morceaux ou allergènes : tout compte.',
  obQ3: "Comment s'appelle bébé ?", obQ3Hint: "Le prénom reste sur cet appareil et sert à personnaliser l'app. Vous pouvez laisser vide.",
  obQ4: 'Une dernière chose',
  startTitle: 'Pour commencer', startHide: 'Masquer', startFoods: 'Voir les aliments et comment les servir', startLog: 'Notez le premier aliment'
});

// Plano guiado, perfil do bebé e pesquisa de receitas no ecrã Alimentos.
// A REVER POR PROFISSIONAL DE SAÚDE: notas sobre eczema, prematuridade e alergias.
Object.assign(window.DiaryI18n.pt, {
  pathTitle: 'Plano guiado', pathIntro: n => `Uma ordem sugerida para o bebé ir provando os alimentos: cerca de ${n} novos por semana e, no máximo, um alergénio novo de cada vez.`,
  pathNote: 'É só uma sugestão. Vai ao ritmo do bebé e segue as indicações do pediatra.',
  pathWeekN: n => `Semana ${n}`, pathNow: 'Atual', pathOpen: 'Ver o plano', pathToday: n => `Plano guiado · semana ${n}`, pathTodayHint: 'Os próximos alimentos a provar.',
  pathLate: 'Depois dos 12 meses', pathDone: 'Plano completo. Parabéns!', pathCount: (a, b) => `${a} de ${b} alimentos provados`,
  pathExcluded: n => n === 1 ? '1 alimento fica fora do plano por causa do perfil do bebé.' : `${n} alimentos ficam fora do plano por causa do perfil do bebé.`,
  profTitle: 'Perfil do bebé', profOpen: 'Perfil do bebé', profHint: 'Opcional. Serve para adaptar o plano e avisar nos alimentos certos. Fica só neste dispositivo.',
  obQm: 'Como preferes oferecer os alimentos?', obQmHint: 'Não há resposta certa, e podes mudar quando quiseres.',
  methods: { blw: ['Pedaços (BLW)', 'O bebé pega nos alimentos e come sozinho.'], spoon: ['Colher', 'Purés e papas dados à colher.'], both: ['As duas', 'Umas vezes pedaços, outras vezes colher.'], unsure: ['Ainda não sei', 'Podes decidir mais tarde.'] },
  profAvoid: 'Alergias já confirmadas', profAvoidHint: 'Os alimentos destes grupos saem do plano e ficam assinalados.',
  profDiet: 'Alimentação da família', diets: { none: 'Sem restrições', veg: 'Vegetariana', vegan: 'Vegana' },
  profPremature: 'Nasceu antes das 37 semanas', profPrematureNote: 'Nos bebés prematuros, o momento certo para começar pode ser diferente. Fala com o pediatra.',
  profEczema: 'Tem eczema', profEczemaNote: 'Bebés com eczema, sobretudo se for grave, podem ter maior risco de alergia alimentar. Fala com o pediatra antes de introduzir os alergénios.',
  profVeganNote: 'Uma alimentação vegana no primeiro ano deve ser acompanhada por um profissional de saúde.',
  avoidWarn: name => `Marcaste alergia a ${name} no perfil do bebé. Segue as indicações do médico antes de oferecer este alimento.`,
  dietNote: 'Este alimento não faz parte da alimentação que escolheste no perfil do bebé.',
  recipeAvoid: names => `Atenção: esta receita leva ${names}, que marcaste como alergia no perfil do bebé.`,
  avoidMark: 'alergia assinalada', startProfile: 'Completa o perfil do bebé'
});
Object.assign(window.DiaryI18n.en, {
  pathTitle: 'Guided plan', pathIntro: n => `A suggested order for your baby to try foods: about ${n} new ones a week and no more than one new allergen at a time.`,
  pathNote: "It is only a suggestion. Go at your baby's pace and follow your paediatrician's advice.",
  pathWeekN: n => `Week ${n}`, pathNow: 'Current', pathOpen: 'See the plan', pathToday: n => `Guided plan · week ${n}`, pathTodayHint: 'The next foods to try.',
  pathLate: 'After 12 months', pathDone: 'Plan complete. Well done!', pathCount: (a, b) => `${a} of ${b} foods tried`,
  pathExcluded: n => n === 1 ? "1 food is left out of the plan because of your baby's profile." : `${n} foods are left out of the plan because of your baby's profile.`,
  profTitle: "Baby's profile", profOpen: "Baby's profile", profHint: 'Optional. It adapts the plan and flags the right foods. It stays on this device only.',
  obQm: 'How would you like to offer food?', obQmHint: 'There is no right answer, and you can change it any time.',
  methods: { blw: ['Finger foods (BLW)', 'Your baby picks food up and feeds themselves.'], spoon: ['Spoon', 'Purées and porridge offered on a spoon.'], both: ['Both', 'Sometimes finger foods, sometimes the spoon.'], unsure: ["I'm not sure yet", 'You can decide later.'] },
  profAvoid: 'Confirmed allergies', profAvoidHint: 'Foods in these groups are left out of the plan and flagged.',
  profDiet: 'Family diet', diets: { none: 'No restrictions', veg: 'Vegetarian', vegan: 'Vegan' },
  profPremature: 'Born before 37 weeks', profPrematureNote: 'For babies born early, the right time to start may be different. Talk to your paediatrician.',
  profEczema: 'Has eczema', profEczemaNote: 'Babies with eczema, especially severe eczema, may be at higher risk of food allergy. Talk to your paediatrician before introducing allergens.',
  profVeganNote: 'A vegan diet in the first year should be supervised by a health professional.',
  avoidWarn: name => `You marked an allergy to ${name} in your baby's profile. Follow your doctor's advice before offering this food.`,
  dietNote: "This food is not part of the diet you chose in your baby's profile.",
  recipeAvoid: names => `Note: this recipe contains ${names}, which you marked as an allergy in your baby's profile.`,
  avoidMark: 'allergy flagged', startProfile: "Complete your baby's profile"
});
Object.assign(window.DiaryI18n.es, {
  pathTitle: 'Plan guiado', pathIntro: n => `Un orden sugerido para que el bebé vaya probando alimentos: unos ${n} nuevos por semana y, como máximo, un alérgeno nuevo cada vez.`,
  pathNote: 'Es solo una sugerencia. Ve al ritmo del bebé y sigue las indicaciones del pediatra.',
  pathWeekN: n => `Semana ${n}`, pathNow: 'Actual', pathOpen: 'Ver el plan', pathToday: n => `Plan guiado · semana ${n}`, pathTodayHint: 'Los próximos alimentos por probar.',
  pathLate: 'Después de los 12 meses', pathDone: 'Plan completo. ¡Enhorabuena!', pathCount: (a, b) => `${a} de ${b} alimentos probados`,
  pathExcluded: n => n === 1 ? '1 alimento queda fuera del plan por el perfil del bebé.' : `${n} alimentos quedan fuera del plan por el perfil del bebé.`,
  profTitle: 'Perfil del bebé', profOpen: 'Perfil del bebé', profHint: 'Opcional. Sirve para adaptar el plan y avisar en los alimentos adecuados. Se queda solo en este dispositivo.',
  obQm: '¿Cómo prefieres ofrecer los alimentos?', obQmHint: 'No hay respuesta correcta, y puedes cambiarla cuando quieras.',
  methods: { blw: ['Trozos (BLW)', 'El bebé coge los alimentos y come solo.'], spoon: ['Cuchara', 'Purés y papillas con cuchara.'], both: ['Las dos', 'Unas veces trozos, otras veces cuchara.'], unsure: ['Todavía no lo sé', 'Puedes decidirlo más adelante.'] },
  profAvoid: 'Alergias ya confirmadas', profAvoidHint: 'Los alimentos de estos grupos salen del plan y quedan señalados.',
  profDiet: 'Alimentación de la familia', diets: { none: 'Sin restricciones', veg: 'Vegetariana', vegan: 'Vegana' },
  profPremature: 'Nació antes de las 37 semanas', profPrematureNote: 'En los bebés prematuros, el momento adecuado para empezar puede ser distinto. Habla con el pediatra.',
  profEczema: 'Tiene eccema', profEczemaNote: 'Los bebés con eccema, sobre todo si es grave, pueden tener más riesgo de alergia alimentaria. Habla con el pediatra antes de introducir los alérgenos.',
  profVeganNote: 'Una alimentación vegana en el primer año debe estar supervisada por un profesional de la salud.',
  avoidWarn: name => `Has marcado alergia a ${name} en el perfil del bebé. Sigue las indicaciones del médico antes de ofrecer este alimento.`,
  dietNote: 'Este alimento no forma parte de la alimentación que elegiste en el perfil del bebé.',
  recipeAvoid: names => `Atención: esta receta lleva ${names}, que marcaste como alergia en el perfil del bebé.`,
  avoidMark: 'alergia señalada', startProfile: 'Completa el perfil del bebé'
});
Object.assign(window.DiaryI18n.fr, {
  pathTitle: 'Plan guidé', pathIntro: n => `Un ordre suggéré pour faire découvrir les aliments à bébé : environ ${n} nouveaux par semaine et, au plus, un nouvel allergène à la fois.`,
  pathNote: "Ce n'est qu'une suggestion. Allez au rythme de bébé et suivez les conseils du pédiatre.",
  pathWeekN: n => `Semaine ${n}`, pathNow: 'En cours', pathOpen: 'Voir le plan', pathToday: n => `Plan guidé · semaine ${n}`, pathTodayHint: 'Les prochains aliments à découvrir.',
  pathLate: 'Après 12 mois', pathDone: 'Plan terminé. Bravo !', pathCount: (a, b) => `${a} aliments goûtés sur ${b}`,
  pathExcluded: n => n === 1 ? '1 aliment est exclu du plan à cause du profil de bébé.' : `${n} aliments sont exclus du plan à cause du profil de bébé.`,
  profTitle: 'Profil de bébé', profOpen: 'Profil de bébé', profHint: "Facultatif. Il sert à adapter le plan et à signaler les bons aliments. Il reste sur cet appareil.",
  obQm: 'Comment préférez-vous proposer les aliments ?', obQmHint: "Il n'y a pas de bonne réponse, et vous pouvez changer à tout moment.",
  methods: { blw: ['Morceaux (DME)', 'Bébé attrape les aliments et mange seul.'], spoon: ['Cuillère', 'Purées et bouillies données à la cuillère.'], both: ['Les deux', 'Parfois des morceaux, parfois la cuillère.'], unsure: ['Je ne sais pas encore', 'Vous pourrez décider plus tard.'] },
  profAvoid: 'Allergies déjà confirmées', profAvoidHint: 'Les aliments de ces groupes sortent du plan et sont signalés.',
  profDiet: 'Alimentation de la famille', diets: { none: 'Sans restriction', veg: 'Végétarienne', vegan: 'Végane' },
  profPremature: 'Né avant 37 semaines', profPrematureNote: 'Chez les bébés prématurés, le bon moment pour commencer peut être différent. Parlez-en au pédiatre.',
  profEczema: "A de l'eczéma", profEczemaNote: "Les bébés qui ont de l'eczéma, surtout sévère, peuvent avoir un risque plus élevé d'allergie alimentaire. Parlez-en au pédiatre avant d'introduire les allergènes.",
  profVeganNote: 'Une alimentation végane la première année doit être suivie par un professionnel de santé.',
  avoidWarn: name => `Vous avez indiqué une allergie (${name}) dans le profil de bébé. Suivez les conseils du médecin avant de proposer cet aliment.`,
  dietNote: "Cet aliment ne fait pas partie de l'alimentation choisie dans le profil de bébé.",
  recipeAvoid: names => `Attention : cette recette contient ${names}, indiqué comme allergie dans le profil de bébé.`,
  avoidMark: 'allergie signalée', startProfile: 'Complétez le profil de bébé'
});

// Guias com ilustração e tempo de leitura.
Object.assign(window.DiaryI18n.pt, { readMin: n => `${n} min de leitura`, guidesAll: n => `Ver os ${n} guias` });
Object.assign(window.DiaryI18n.en, { readMin: n => `${n} min read`, guidesAll: n => `See all ${n} guides` });
Object.assign(window.DiaryI18n.es, { readMin: n => `${n} min de lectura`, guidesAll: n => `Ver las ${n} guías` });
Object.assign(window.DiaryI18n.fr, { readMin: n => `${n} min de lecture`, guidesAll: n => `Voir les ${n} guides` });

// Registo por refeição.
Object.assign(window.DiaryI18n.pt, {
  meals: { breakfast: 'Pequeno-almoço', lunch: 'Almoço', snack: 'Lanche', dinner: 'Jantar' }, mealOther: 'Sem refeição', mealLabel: 'Refeição',
  mealPick: 'Qual refeição?', mealEmpty: 'Ainda sem alimentos', addToMeal: name => `Adicionar alimentos: ${name}`, addN: n => n ? `Adicionar (${n})` : 'Adicionar',
  pickFoodsHint: 'Toca nos alimentos que o bebé comeu. Depois podes dizer se gostou.', newTag: 'novo',
  mealAdded: (n, meal) => n === 1 ? `1 alimento adicionado: ${meal}` : `${n} alimentos adicionados: ${meal}`,
  optMeal: 'Refeição', optMealHint: 'Os alimentos que o bebé comeu'
});
Object.assign(window.DiaryI18n.en, {
  meals: { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' }, mealOther: 'No meal', mealLabel: 'Meal',
  mealPick: 'Which meal?', mealEmpty: 'No foods yet', addToMeal: name => `Add foods: ${name}`, addN: n => n ? `Add (${n})` : 'Add',
  pickFoodsHint: 'Tap the foods your baby ate. You can say how it went afterwards.', newTag: 'new',
  mealAdded: (n, meal) => n === 1 ? `1 food added: ${meal}` : `${n} foods added: ${meal}`,
  optMeal: 'Meal', optMealHint: 'The foods your baby ate'
});
Object.assign(window.DiaryI18n.es, {
  meals: { breakfast: 'Desayuno', lunch: 'Comida', snack: 'Merienda', dinner: 'Cena' }, mealOther: 'Sin comida asignada', mealLabel: 'Momento del día',
  mealPick: '¿En qué comida?', mealEmpty: 'Aún sin alimentos', addToMeal: name => `Añadir alimentos: ${name}`, addN: n => n ? `Añadir (${n})` : 'Añadir',
  pickFoodsHint: 'Toca los alimentos que comió el bebé. Después puedes indicar si le gustó.', newTag: 'nuevo',
  mealAdded: (n, meal) => n === 1 ? `1 alimento añadido: ${meal}` : `${n} alimentos añadidos: ${meal}`,
  optMeal: 'Comida', optMealHint: 'Los alimentos que comió el bebé'
});
Object.assign(window.DiaryI18n.fr, {
  meals: { breakfast: 'Petit-déjeuner', lunch: 'Déjeuner', snack: 'Goûter', dinner: 'Dîner' }, mealOther: 'Sans repas', mealLabel: 'Repas',
  mealPick: 'Quel repas ?', mealEmpty: "Pas encore d'aliments", addToMeal: name => `Ajouter des aliments : ${name}`, addN: n => n ? `Ajouter (${n})` : 'Ajouter',
  pickFoodsHint: 'Touchez les aliments que bébé a mangés. Vous pourrez ensuite noter comment ça s\'est passé.', newTag: 'nouveau',
  mealAdded: (n, meal) => n === 1 ? `1 aliment ajouté : ${meal}` : `${n} aliments ajoutés : ${meal}`,
  optMeal: 'Repas', optMealHint: 'Les aliments que bébé a mangés'
});

// Registar receitas numa refeição.
Object.assign(window.DiaryI18n.pt, { pickRecipesHint: 'Escolhe a receita: cada ingrediente fica registado como um alimento.', fromRecipe: name => `Receita: ${name}`, logRecipe: 'Registar numa refeição' });
Object.assign(window.DiaryI18n.en, { pickRecipesHint: 'Choose a recipe: each ingredient is logged as a food.', fromRecipe: name => `Recipe: ${name}`, logRecipe: 'Log as a meal' });
Object.assign(window.DiaryI18n.es, { pickRecipesHint: 'Elige la receta: cada ingrediente queda registrado como un alimento.', fromRecipe: name => `Receta: ${name}`, logRecipe: 'Registrar en una comida' });
Object.assign(window.DiaryI18n.fr, { pickRecipesHint: 'Choisissez la recette : chaque ingrédient est noté comme un aliment.', fromRecipe: name => `Recette : ${name}`, logRecipe: 'Noter dans un repas' });

// Favoritos e lista de alimentos com fotos.
Object.assign(window.DiaryI18n.pt, { favs: 'Favoritos', favAdd: 'Guardar nos favoritos', favOn: 'Nos favoritos', allergenShort: 'Alergénio' });
Object.assign(window.DiaryI18n.en, { favs: 'Favourites', favAdd: 'Save to favourites', favOn: 'In favourites', allergenShort: 'Allergen' });
Object.assign(window.DiaryI18n.es, { favs: 'Favoritos', favAdd: 'Guardar en favoritos', favOn: 'En favoritos', allergenShort: 'Alérgeno' });
Object.assign(window.DiaryI18n.fr, { favs: 'Favoris', favAdd: 'Ajouter aux favoris', favOn: 'Dans les favoris', allergenShort: 'Allergène' });

// Receitas por refeição.
Object.assign(window.DiaryI18n.pt, { recipesShowAll: 'Ver todas as receitas' });
Object.assign(window.DiaryI18n.en, { recipesShowAll: 'See all recipes' });
Object.assign(window.DiaryI18n.es, { recipesShowAll: 'Ver todas las recetas' });
Object.assign(window.DiaryI18n.fr, { recipesShowAll: 'Voir toutes les recettes' });

// Diário em forma de caderno: perguntas para responder.
Object.assign(window.DiaryI18n.pt, { otherQuestion: 'outra pergunta', questions: ['O que é que o bebé provou hoje e como reagiu?', 'Qual foi a careta mais engraçada de hoje?', 'O que mais te surpreendeu hoje?', 'Que momento de hoje queres guardar para sempre?', 'O que correu mal e acabou por te fazer rir?', 'O que gostavas de lhe contar um dia sobre hoje?', 'Como te sentiste hoje à mesa?'] });
Object.assign(window.DiaryI18n.en, { otherQuestion: 'another question', questions: ['What did your baby try today, and how did it go?', "What was today's funniest face?", 'What surprised you most today?', 'Which moment from today do you want to keep forever?', 'What went wrong and ended up making you laugh?', 'What would you like to tell them one day about today?', 'How did you feel at the table today?'] });
Object.assign(window.DiaryI18n.es, { otherQuestion: 'otra pregunta', questions: ['¿Qué probó hoy el bebé y cómo reaccionó?', '¿Cuál fue la mueca más divertida de hoy?', '¿Qué fue lo que más te sorprendió hoy?', '¿Qué momento de hoy quieres guardar para siempre?', '¿Qué salió mal y acabó haciéndote reír?', '¿Qué te gustaría contarle algún día sobre hoy?', '¿Cómo te sentiste hoy en la mesa?'] });
Object.assign(window.DiaryI18n.fr, { otherQuestion: 'une autre question', questions: ["Qu'est-ce que bébé a goûté aujourd'hui, et comment a-t-il réagi ?", "Quelle a été la grimace la plus drôle aujourd'hui ?", "Qu'est-ce qui vous a le plus surprise aujourd'hui ?", "Quel moment d'aujourd'hui voulez-vous garder pour toujours ?", "Qu'est-ce qui a raté et a fini par vous faire rire ?", "Qu'aimeriez-vous lui raconter un jour sur cette journée ?", "Comment vous êtes-vous sentie à table aujourd'hui ?"] });

// Diário com uma página por dia.
Object.assign(window.DiaryI18n.pt, { jToday: 'Hoje', jPrev: 'Página anterior', jNext: 'Página seguinte', jPageOf: (a, b) => `página ${a} de ${b}`, jContinue: 'Continua a escrever…', jSavePage: 'Guardar na página', jSaved: 'Guardado na página deste dia',
  jMedia: 'Foto ou voz', jNoQuestion: 'sem pergunta', jDayMood: 'Como foi o dia?', jPages: 'Páginas', jGoTo: 'Abrir outro dia', jPagesCount: n => n === 1 ? '1 página escrita' : `${n} páginas escritas` });
Object.assign(window.DiaryI18n.en, { jToday: 'Today', jPrev: 'Previous page', jNext: 'Next page', jPageOf: (a, b) => `page ${a} of ${b}`, jContinue: 'Keep writing…', jSavePage: 'Save to the page', jSaved: "Saved to this day's page",
  jMedia: 'Photo or voice', jNoQuestion: 'no question', jDayMood: 'How was the day?', jPages: 'Pages', jGoTo: 'Open another day', jPagesCount: n => n === 1 ? '1 page written' : `${n} pages written` });
Object.assign(window.DiaryI18n.es, { jToday: 'Hoy', jPrev: 'Página anterior', jNext: 'Página siguiente', jPageOf: (a, b) => `página ${a} de ${b}`, jContinue: 'Sigue escribiendo…', jSavePage: 'Guardar en la página', jSaved: 'Guardado en la página de este día',
  jMedia: 'Foto o voz', jNoQuestion: 'sin pregunta', jDayMood: '¿Cómo fue el día?', jPages: 'Páginas', jGoTo: 'Abrir otro día', jPagesCount: n => n === 1 ? '1 página escrita' : `${n} páginas escritas` });
Object.assign(window.DiaryI18n.fr, { jToday: "Aujourd'hui", jPrev: 'Page précédente', jNext: 'Page suivante', jPageOf: (a, b) => `page ${a} sur ${b}`, jContinue: 'Continuez à écrire…', jSavePage: 'Enregistrer sur la page', jSaved: 'Enregistré sur la page de ce jour',
  jMedia: 'Photo ou voix', jNoQuestion: 'sans question', jDayMood: 'Comment était la journée ?', jPages: 'Pages', jGoTo: 'Ouvrir un autre jour', jPagesCount: n => n === 1 ? '1 page écrite' : `${n} pages écrites` });

// Dois cadernos (bebé e pais) e livro para imprimir.
Object.assign(window.DiaryI18n.pt, { journalBaby: 'Diário do bebé', journalParents: 'Diário dos pais',
  questionsParents: ['Como te sentes hoje?', 'De que é que te orgulhas hoje?', 'O que foi mais difícil hoje?', 'O que queres lembrar desta fase?', 'O que fizeste hoje só para ti?', 'Que ajuda te soube bem hoje?', 'O que aprendeste hoje sobre ti?'],
  jExportTitle: 'Livro do diário', jExportHint: 'Junta todas as páginas num só livro, para imprimir ou guardar e partilhar com os filhos mais tarde.', jExportOpen: 'Ver o livro',
  jExportPrint: 'Imprimir ou guardar em PDF', jExportNote: 'O livro inclui os textos e as fotos de todas as páginas deste diário. As gravações de voz não cabem num PDF: ficam indicadas, mas só se ouvem na app.' });
Object.assign(window.DiaryI18n.en, { journalBaby: "Baby's journal", journalParents: "Parents' journal",
  questionsParents: ['How are you feeling today?', 'What are you proud of today?', 'What was hardest today?', 'What do you want to remember about this stage?', 'What did you do today just for you?', 'What help felt good today?', 'What did you learn about yourself today?'],
  jExportTitle: 'Journal book', jExportHint: 'Gather every page into one book, to print or save and share with your children later.', jExportOpen: 'See the book',
  jExportPrint: 'Print or save as PDF', jExportNote: 'The book includes the text and photos from every page of this journal. Voice recordings cannot go in a PDF: they are noted, but can only be played in the app.' });
Object.assign(window.DiaryI18n.es, { journalBaby: 'Diario del bebé', journalParents: 'Diario de los padres',
  questionsParents: ['¿Cómo te sientes hoy?', '¿Qué te hizo sentir orgullo hoy?', '¿Qué fue lo más difícil hoy?', '¿Qué quieres recordar de esta etapa?', '¿Qué hiciste hoy solo para ti?', '¿Qué ayuda te vino bien hoy?', '¿Qué aprendiste hoy sobre ti?'],
  jExportTitle: 'Libro del diario', jExportHint: 'Reúne todas las páginas en un solo libro, para imprimir o guardar y compartir con los hijos más adelante.', jExportOpen: 'Ver el libro',
  jExportPrint: 'Imprimir o guardar en PDF', jExportNote: 'El libro incluye los textos y las fotos de todas las páginas de este diario. Las grabaciones de voz no caben en un PDF: quedan indicadas, pero solo se escuchan en la app.' });
Object.assign(window.DiaryI18n.fr, { journalBaby: 'Journal de bébé', journalParents: 'Journal des parents',
  questionsParents: ["Comment vous sentez-vous aujourd'hui ?", "De quoi êtes-vous fière aujourd'hui ?", "Qu'est-ce qui a été le plus difficile aujourd'hui ?", 'Que voulez-vous retenir de cette période ?', "Qu'avez-vous fait aujourd'hui rien que pour vous ?", "Quelle aide vous a fait du bien aujourd'hui ?", "Qu'avez-vous appris sur vous aujourd'hui ?"],
  jExportTitle: 'Livre du journal', jExportHint: 'Réunit toutes les pages en un seul livre, à imprimer ou à garder pour le partager plus tard avec vos enfants.', jExportOpen: 'Voir le livre',
  jExportPrint: 'Imprimer ou enregistrer en PDF', jExportNote: "Le livre contient les textes et les photos de toutes les pages de ce journal. Les enregistrements vocaux ne tiennent pas dans un PDF : ils sont signalés, mais ne s'écoutent que dans l'app." });
// 12/11: aviso quando o registo não fica guardado e cartão «Instalar no telemóvel» (Definições).
Object.assign(window.DiaryI18n.pt, { installAskTitle: 'Guarda o diário no ecrã principal', installAskLead: 'Com a app no ecrã principal abres mais depressa e os teus registos ficam mais protegidos.', installAskIos: 'No iPhone, se usares o diário só no Safari, o Safari pode apagar os registos quando passas uns dias sem o abrir. Com a app no ecrã principal ficam guardados. Demora 10 segundos:', installIosSteps: ['No Safari, toca em Partilhar (o quadrado com a seta para cima).', 'Escolhe «Adicionar ao ecrã principal».', 'Toca em «Adicionar» e abre o diário pelo ícone novo.'], installAskOk: 'Já está', installAskCopy: 'Fazer uma cópia de segurança', saveFail: 'Não foi possível guardar: o armazenamento deste dispositivo está cheio ou bloqueado. Exporta uma cópia em Definições.', installTitle: 'Instalar no telemóvel', installText: 'Com a app no ecrã principal abres mais depressa e os teus registos ficam mais protegidos.', installBtn: 'Instalar a app', installIos: 'No iPhone ou iPad: abre no Safari, toca em Partilhar e escolhe «Adicionar ao ecrã principal».', installAndroid: 'No Android: abre o menu do browser (⋮) e escolhe «Adicionar ao ecrã principal» ou «Instalar app».', installDone: 'A app já está instalada neste dispositivo.' });
Object.assign(window.DiaryI18n.en, { installAskTitle: 'Keep the journal on your home screen', installAskLead: 'With the app on your home screen it opens faster and your records are better protected.', installAskIos: 'On iPhone, if you only use the journal in Safari, Safari may delete your records when you go a few days without opening it. On the home screen they stay safe. It takes 10 seconds:', installIosSteps: ['In Safari, tap Share (the square with the arrow pointing up).', 'Choose “Add to Home Screen”.', 'Tap “Add” and open the journal from the new icon.'], installAskOk: 'Done', installAskCopy: 'Make a backup copy', saveFail: 'Could not save: this device\u2019s storage is full or blocked. Export a backup in Settings.', installTitle: 'Install on your phone', installText: 'With the app on your home screen it opens faster and your records are better protected.', installBtn: 'Install the app', installIos: 'On iPhone or iPad: open in Safari, tap Share and choose \u201cAdd to Home Screen\u201d.', installAndroid: 'On Android: open the browser menu (⋮) and choose \u201cAdd to Home screen\u201d or \u201cInstall app\u201d.', installDone: 'The app is already installed on this device.' });
Object.assign(window.DiaryI18n.es, { installAskTitle: 'Guarda el diario en la pantalla de inicio', installAskLead: 'Con la app en la pantalla de inicio se abre más rápido y tus registros quedan más protegidos.', installAskIos: 'En el iPhone, si solo usas el diario en Safari, Safari puede borrar tus registros si pasas unos días sin abrirlo. En la pantalla de inicio quedan guardados. Tarda 10 segundos:', installIosSteps: ['En Safari, toca Compartir (el cuadrado con la flecha hacia arriba).', 'Elige «Añadir a pantalla de inicio».', 'Toca «Añadir» y abre el diario desde el icono nuevo.'], installAskOk: 'Hecho', installAskCopy: 'Hacer una copia de seguridad', saveFail: 'No se pudo guardar: el almacenamiento de este dispositivo está lleno o bloqueado. Exporta una copia en Ajustes.', installTitle: 'Instalar en el móvil', installText: 'Con la app en la pantalla de inicio se abre más rápido y tus registros quedan mejor protegidos.', installBtn: 'Instalar la app', installIos: 'En iPhone o iPad: abre en Safari, toca Compartir y elige «Añadir a pantalla de inicio».', installAndroid: 'En Android: abre el menú del navegador (⋮) y elige «Añadir a pantalla de inicio» o «Instalar aplicación».', installDone: 'La app ya está instalada en este dispositivo.' });
Object.assign(window.DiaryI18n.fr, { installAskTitle: 'Gardez le journal sur l\u2019écran d\u2019accueil', installAskLead: 'Avec l\u2019app sur l\u2019écran d\u2019accueil, elle s\u2019ouvre plus vite et vos notes sont mieux protégées.', installAskIos: 'Sur iPhone, si vous utilisez le journal seulement dans Safari, Safari peut effacer vos notes si vous ne l\u2019ouvrez pas pendant quelques jours. Sur l\u2019écran d\u2019accueil, elles restent en sécurité. Cela prend 10 secondes :', installIosSteps: ['Dans Safari, touchez Partager (le carré avec la flèche vers le haut).', 'Choisissez « Sur l\u2019écran d\u2019accueil ».', 'Touchez « Ajouter » et ouvrez le journal depuis la nouvelle icône.'], installAskOk: 'C\u2019est fait', installAskCopy: 'Faire une copie de sauvegarde', saveFail: 'Enregistrement impossible : le stockage de cet appareil est plein ou bloqué. Exportez une copie dans les Réglages.', installTitle: 'Installer sur le téléphone', installText: 'Avec l\u2019app sur l\u2019écran d\u2019accueil, elle s\u2019ouvre plus vite et vos données sont mieux protégées.', installBtn: 'Installer l\u2019app', installIos: 'Sur iPhone ou iPad : ouvrez dans Safari, touchez Partager puis « Sur l\u2019écran d\u2019accueil ».', installAndroid: 'Sur Android : ouvrez le menu du navigateur (⋮) puis « Ajouter à l\u2019écran d\u2019accueil » ou « Installer l\u2019application ».', installDone: 'L\u2019app est déjà installée sur cet appareil.' });

// Plano gratuito e Premium, e notas no relatório.
Object.assign(window.DiaryI18n.pt, { trialHead: n => `Experimenta ${n} dias grátis`, thenPerMonth: (m, y) => `Depois ${m} por mês, faturado uma vez por ano (${y}).`,
  premiumTitle: 'Com o Premium', freeTitle: 'No plano gratuito',
  subPoints: ['Todas as receitas, dos 6 aos 12+ meses', 'Plano guiado completo dos 100 alimentos', 'Plano da semana com lista de compras', 'Diário dos pais e livro do diário em PDF', 'Vários bebés'],
  freePoints: ['Registo das refeições e calendário', 'Os 100 alimentos e como servir em cada idade', 'Programa de alergénios', 'Todos os guias', 'Relatório para o pediatra', 'Diário do bebé, com fotos e voz', 'Receitas dos 6 meses e as primeiras semanas do plano guiado', 'Cópia de segurança: exportar e importar'],
  reportNotesToggle: 'Incluir as notas do calendário e do diário do bebé', reportNotes: 'Notas', reportNotesNone: 'Ainda não há notas.' });
Object.assign(window.DiaryI18n.en, { trialHead: n => `Try ${n} days free`, thenPerMonth: (m, y) => `Then ${m} a month, billed once a year (${y}).`,
  premiumTitle: 'With Premium', freeTitle: 'On the free plan',
  subPoints: ['All recipes, from 6 to 12+ months', 'The full guided plan for the 100 foods', 'Weekly plan with shopping list', "Parents' journal and the journal book as a PDF", 'Several babies'],
  freePoints: ['Meal log and calendar', 'The 100 foods and how to serve them at each age', 'Allergen programme', 'All guides', 'Report for the paediatrician', "Baby's journal, with photos and voice", 'Recipes from 6 months and the first weeks of the guided plan', 'Backup: export and import'],
  reportNotesToggle: "Include notes from the calendar and the baby's journal", reportNotes: 'Notes', reportNotesNone: 'No notes yet.' });
Object.assign(window.DiaryI18n.es, { trialHead: n => `Prueba ${n} días gratis`, thenPerMonth: (m, y) => `Después ${m} al mes, con un solo pago al año (${y}).`,
  premiumTitle: 'Con Premium', freeTitle: 'En el plan gratuito',
  subPoints: ['Todas las recetas, de los 6 a los 12+ meses', 'El plan guiado completo de los 100 alimentos', 'Plan semanal con lista de la compra', 'Diario de los padres y libro del diario en PDF', 'Varios bebés'],
  freePoints: ['Registro de las comidas y calendario', 'Los 100 alimentos y cómo servirlos a cada edad', 'Programa de alérgenos', 'Todas las guías', 'Informe para el pediatra', 'Diario del bebé, con fotos y voz', 'Recetas de los 6 meses y las primeras semanas del plan guiado', 'Copia de seguridad: exportar e importar'],
  reportNotesToggle: 'Incluir las notas del calendario y del diario del bebé', reportNotes: 'Notas', reportNotesNone: 'Aún no hay notas.' });
Object.assign(window.DiaryI18n.fr, { trialHead: n => `Essayez ${n} jours gratuits`, thenPerMonth: (m, y) => `Ensuite ${m} par mois, facturé une fois par an (${y}).`,
  premiumTitle: 'Avec Premium', freeTitle: 'Avec la formule gratuite',
  subPoints: ['Toutes les recettes, de 6 à 12+ mois', 'Le plan guidé complet des 100 aliments', 'Menu de la semaine avec liste de courses', 'Journal des parents et livre du journal en PDF', 'Plusieurs bébés'],
  freePoints: ['Suivi des repas et calendrier', 'Les 100 aliments et comment les servir à chaque âge', 'Programme allergènes', 'Tous les guides', 'Bilan pour le pédiatre', 'Journal de bébé, avec photos et voix', 'Recettes dès 6 mois et premières semaines du plan guidé', 'Sauvegarde : exporter et importer'],
  reportNotesToggle: 'Inclure les notes du calendrier et du journal de bébé', reportNotes: 'Notes', reportNotesNone: 'Pas encore de notes.' });

// Cópia de segurança completa.
Object.assign(window.DiaryI18n.pt, { exportBusy: 'A preparar a cópia…', exportFail: 'Não foi possível criar a cópia.', importMedia: n => n === 1 ? 'Cópia importada, com 1 foto ou gravação.' : `Cópia importada, com ${n} fotos e gravações.` });
Object.assign(window.DiaryI18n.en, { exportBusy: 'Preparing the backup…', exportFail: 'The backup could not be created.', importMedia: n => n === 1 ? 'Backup imported, with 1 photo or recording.' : `Backup imported, with ${n} photos and recordings.` });
Object.assign(window.DiaryI18n.es, { exportBusy: 'Preparando la copia…', exportFail: 'No se pudo crear la copia.', importMedia: n => n === 1 ? 'Copia importada, con 1 foto o grabación.' : `Copia importada, con ${n} fotos y grabaciones.` });
Object.assign(window.DiaryI18n.fr, { exportBusy: 'Préparation de la copie…', exportFail: "La copie n'a pas pu être créée.", importMedia: n => n === 1 ? 'Copie importée, avec 1 photo ou enregistrement.' : `Copie importée, avec ${n} photos et enregistrements.` });

// Sugestões da loja.
Object.assign(window.DiaryI18n.pt, { shopTitle: 'Na loja Petit Nuvem', shopSugNote: 'Sugestões da nossa loja. Não são precisas para usar a app.', notNow: 'Agora não', phaseTitle: { 6: 'Para as primeiras refeições', 7: 'Para os 7 e 8 meses', 9: 'Para quem já quer comer sozinho' }, shopServe: 'Na loja:' });
Object.assign(window.DiaryI18n.en, { shopTitle: 'In the Petit Nuvem shop', shopSugNote: 'Suggestions from our shop. You do not need them to use the app.', notNow: 'Not now', phaseTitle: { 6: 'For the first meals', 7: 'For 7 and 8 months', 9: 'For little ones who want to feed themselves' }, shopServe: 'In the shop:' });
Object.assign(window.DiaryI18n.es, { shopTitle: 'En la tienda Petit Nuvem', shopSugNote: 'Sugerencias de nuestra tienda. No hacen falta para usar la app.', notNow: 'Ahora no', phaseTitle: { 6: 'Para las primeras comidas', 7: 'Para los 7 y 8 meses', 9: 'Para quien ya quiere comer solo' }, shopServe: 'En la tienda:' });
Object.assign(window.DiaryI18n.fr, { shopTitle: 'Dans la boutique Petit Nuvem', shopSugNote: "Suggestions de notre boutique. Elles ne sont pas nécessaires pour utiliser l'app.", notNow: 'Pas maintenant', phaseTitle: { 6: 'Pour les premiers repas', 7: 'Pour 7 et 8 mois', 9: 'Pour ceux qui veulent manger seuls' }, shopServe: 'Dans la boutique :' });

// Preços: anual com preço de lançamento, mensal e renovação.
Object.assign(window.DiaryI18n.pt, { launchBadge: 'Preço de lançamento', perYearFirst: p => `${p} no primeiro ano`, equalsPerMonth: m => `Um só pagamento. Equivale a ${m} por mês.`,
  launchNote: n => `Preço normal: ${n} por ano.`, launchUntil: (d, n) => `Preço de lançamento até ${d}. Preço normal: ${n} por ano.`,
  renewAuto: 'A subscrição renova automaticamente no fim de cada período, ao preço em vigor, até a cancelares.',
  renewNone: 'Sem renovação automática: pagas uma vez e, quando o período acabar, decides se queres continuar.',
  subBuy: 'Subscrever', trialNote: n => `Começa com ${n} dias grátis.` });
Object.assign(window.DiaryI18n.en, { launchBadge: 'Launch price', perYearFirst: p => `${p} for the first year`, equalsPerMonth: m => `One payment. That works out at ${m} a month.`,
  launchNote: n => `Regular price: ${n} a year.`, launchUntil: (d, n) => `Launch price until ${d}. Regular price: ${n} a year.`,
  renewAuto: 'The subscription renews automatically at the end of each period, at the price then in force, until you cancel.',
  renewNone: 'No automatic renewal: you pay once and, when the period ends, you decide whether to continue.',
  subBuy: 'Subscribe', trialNote: n => `Starts with ${n} days free.` });
Object.assign(window.DiaryI18n.es, { launchBadge: 'Precio de lanzamiento', perYearFirst: p => `${p} el primer año`, equalsPerMonth: m => `Un solo pago. Equivale a ${m} al mes.`,
  launchNote: n => `Precio normal: ${n} al año.`, launchUntil: (d, n) => `Precio de lanzamiento hasta el ${d}. Precio normal: ${n} al año.`,
  renewAuto: 'La suscripción se renueva automáticamente al final de cada periodo, al precio vigente, hasta que la canceles.',
  renewNone: 'Sin renovación automática: pagas una vez y, cuando termine el periodo, decides si quieres continuar.',
  subBuy: 'Suscribirme', trialNote: n => `Empieza con ${n} días gratis.` });
Object.assign(window.DiaryI18n.fr, { launchBadge: 'Prix de lancement', perYearFirst: p => `${p} la première année`, equalsPerMonth: m => `Un seul paiement. Cela revient à ${m} par mois.`,
  launchNote: n => `Prix normal : ${n} par an.`, launchUntil: (d, n) => `Prix de lancement jusqu'au ${d}. Prix normal : ${n} par an.`,
  renewAuto: "L'abonnement se renouvelle automatiquement à la fin de chaque période, au prix en vigueur, jusqu'à votre résiliation.",
  renewNone: "Pas de renouvellement automatique : vous payez une fois et, à la fin de la période, vous décidez de continuer ou non.",
  subBuy: "S'abonner", trialNote: n => `Commence par ${n} jours gratuits.` });

// Conta (conta de cliente da loja).
Object.assign(window.DiaryI18n.pt, { accTitle: 'Conta', accLead: 'Entra com a tua conta da loja Petit Nuvem. Recebes um código por email, sem palavra-passe.',
  accSignIn: 'Entrar ou criar conta', accSignOut: 'Sair', accAs: e => `Sessão iniciada: ${e}`, accPremiumUntil: d => `Premium ativo até ${d}.`, accNoPremium: 'Esta conta ainda não tem o Premium.',
  accRefresh: 'Atualizar', accFail: 'Não foi possível iniciar sessão. Tenta de novo.', accChecked: 'Conta atualizada.', accOffline: 'Não foi possível confirmar a conta. Verifica a ligação.',
  accSignedIn: 'Sessão iniciada.', accPremiumOn: 'Sessão iniciada. O Premium está ativo.', accBuyHint: 'O Premium compra-se na loja Petit Nuvem. Depois, entra na app com o mesmo email da compra.', accHave: 'Já comprei: entrar' });
Object.assign(window.DiaryI18n.en, { accTitle: 'Account', accLead: 'Sign in with your Petit Nuvem shop account. You get a code by email, no password.',
  accSignIn: 'Sign in or create an account', accSignOut: 'Sign out', accAs: e => `Signed in: ${e}`, accPremiumUntil: d => `Premium active until ${d}.`, accNoPremium: 'This account does not have Premium yet.',
  accRefresh: 'Refresh', accFail: 'Could not sign in. Please try again.', accChecked: 'Account updated.', accOffline: 'Could not check the account. Check your connection.',
  accSignedIn: 'Signed in.', accPremiumOn: 'Signed in. Premium is active.', accBuyHint: 'Premium is bought in the Petit Nuvem shop. Then sign in to the app with the same email you used to buy.', accHave: 'Already bought: sign in' });
Object.assign(window.DiaryI18n.es, { accTitle: 'Cuenta', accLead: 'Entra con tu cuenta de la tienda Petit Nuvem. Recibes un código por correo, sin contraseña.',
  accSignIn: 'Entrar o crear cuenta', accSignOut: 'Salir', accAs: e => `Sesión iniciada: ${e}`, accPremiumUntil: d => `Premium activo hasta el ${d}.`, accNoPremium: 'Esta cuenta todavía no tiene Premium.',
  accRefresh: 'Actualizar', accFail: 'No se pudo iniciar sesión. Inténtalo de nuevo.', accChecked: 'Cuenta actualizada.', accOffline: 'No se pudo comprobar la cuenta. Revisa la conexión.',
  accSignedIn: 'Sesión iniciada.', accPremiumOn: 'Sesión iniciada. Premium está activo.', accBuyHint: 'Premium se compra en la tienda Petit Nuvem. Después, entra en la app con el mismo correo de la compra.', accHave: 'Ya lo compré: entrar' });
Object.assign(window.DiaryI18n.fr, { accTitle: 'Compte', accLead: 'Connectez-vous avec votre compte de la boutique Petit Nuvem. Vous recevez un code par e-mail, sans mot de passe.',
  accSignIn: 'Se connecter ou créer un compte', accSignOut: 'Se déconnecter', accAs: e => `Connecté : ${e}`, accPremiumUntil: d => `Premium actif jusqu'au ${d}.`, accNoPremium: "Ce compte n'a pas encore Premium.",
  accRefresh: 'Actualiser', accFail: 'Connexion impossible. Veuillez réessayer.', accChecked: 'Compte mis à jour.', accOffline: 'Impossible de vérifier le compte. Vérifiez la connexion.',
  accSignedIn: 'Connecté.', accPremiumOn: 'Connecté. Premium est actif.', accBuyHint: "Premium s'achète dans la boutique Petit Nuvem. Connectez-vous ensuite à l'app avec le même e-mail que pour l'achat.", accHave: "Déjà acheté : se connecter" });

// Premium anual em compra única, com preço de lançamento.
Object.assign(window.DiaryI18n.pt, { launchLine: p => `${p} (preço de lançamento)`, launchFrom: (d, n) => `A partir de ${d}, ${n}.`, launchLater: n => `Depois do lançamento, ${n}.`,
  oneYear: 'Um só pagamento por um ano de Premium.', subBuy: 'Comprar o Premium', renewNone: 'Sem renovação automática: pagas uma vez e, ao fim de um ano, decides se queres continuar.' });
Object.assign(window.DiaryI18n.en, { launchLine: p => `${p} (launch price)`, launchFrom: (d, n) => `From ${d}, ${n}.`, launchLater: n => `After the launch, ${n}.`,
  oneYear: 'One payment for one year of Premium.', subBuy: 'Buy Premium', renewNone: 'No automatic renewal: you pay once and, after a year, you decide whether to continue.' });
Object.assign(window.DiaryI18n.es, { launchLine: p => `${p} (precio de lanzamiento)`, launchFrom: (d, n) => `A partir del ${d}, ${n}.`, launchLater: n => `Después del lanzamiento, ${n}.`,
  oneYear: 'Un solo pago por un año de Premium.', subBuy: 'Comprar Premium', renewNone: 'Sin renovación automática: pagas una vez y, al cabo de un año, decides si quieres continuar.' });
Object.assign(window.DiaryI18n.fr, { launchLine: p => `${p} (prix de lancement)`, launchFrom: (d, n) => `À partir du ${d}, ${n}.`, launchLater: n => `Après le lancement, ${n}.`,
  oneYear: "Un seul paiement pour un an de Premium.", subBuy: 'Acheter Premium', renewNone: "Pas de renouvellement automatique : vous payez une fois et, au bout d'un an, vous décidez de continuer ou non." });

// Passo «Cria a tua conta», dicas por email e lembrete.
Object.assign(window.DiaryI18n.pt, { accStepTitle: 'Cria a tua conta', accStepLead: 'É a mesma conta da loja Petit Nuvem. Se quiseres, recebes por email dicas sobre a alimentação do bebé.',
  accSkip: 'Continuar sem conta', accLater: 'Agora não', newsLabel: 'Quero receber dicas e novidades da Petit Nuvem por email', newsNote: 'Opcional. Podes deixar de receber quando quiseres.',
  newsOn: 'Vais receber as dicas e novidades por email.', newsOff: 'Deixaste de receber os emails.', newsFail: 'Não foi possível guardar a tua escolha. Tenta mais tarde.',
  obPrivacy: 'Sem publicidade. A conta é opcional e os registos ficam apenas neste dispositivo.' });
Object.assign(window.DiaryI18n.en, { accStepTitle: 'Create your account', accStepLead: "It is the same account as the Petit Nuvem shop. If you like, you get tips about your baby's food by email.",
  accSkip: 'Continue without an account', accLater: 'Not now', newsLabel: 'I want to receive tips and news from Petit Nuvem by email', newsNote: 'Optional. You can stop receiving them whenever you like.',
  newsOn: 'You will receive tips and news by email.', newsOff: 'You will no longer receive the emails.', newsFail: 'Your choice could not be saved. Please try again later.',
  obPrivacy: 'No ads. The account is optional and your records stay on this device only.' });
Object.assign(window.DiaryI18n.es, { accStepTitle: 'Crea tu cuenta', accStepLead: 'Es la misma cuenta de la tienda Petit Nuvem. Si quieres, recibes por correo consejos sobre la alimentación del bebé.',
  accSkip: 'Continuar sin cuenta', accLater: 'Ahora no', newsLabel: 'Quiero recibir consejos y novedades de Petit Nuvem por correo', newsNote: 'Opcional. Puedes dejar de recibirlos cuando quieras.',
  newsOn: 'Recibirás los consejos y novedades por correo.', newsOff: 'Has dejado de recibir los correos.', newsFail: 'No se pudo guardar tu elección. Inténtalo más tarde.',
  obPrivacy: 'Sin publicidad. La cuenta es opcional y los registros se quedan solo en este dispositivo.' });
Object.assign(window.DiaryI18n.fr, { accStepTitle: 'Créez votre compte', accStepLead: "C'est le même compte que celui de la boutique Petit Nuvem. Si vous le souhaitez, vous recevez par e-mail des conseils sur l'alimentation de bébé.",
  accSkip: 'Continuer sans compte', accLater: 'Pas maintenant', newsLabel: 'Je souhaite recevoir les conseils et les nouveautés de Petit Nuvem par e-mail', newsNote: 'Facultatif. Vous pouvez vous désinscrire à tout moment.',
  newsOn: 'Vous recevrez les conseils et les nouveautés par e-mail.', newsOff: 'Vous ne recevrez plus les e-mails.', newsFail: "Votre choix n'a pas pu être enregistré. Réessayez plus tard.",
  obPrivacy: 'Sans publicité. Le compte est facultatif et vos notes restent sur cet appareil.' });

// Lembrete e data da cópia de segurança.
Object.assign(window.DiaryI18n.pt, { backupTitle: 'Guarda uma cópia do diário', backupLead: 'Os registos, as fotos e as gravações estão só neste dispositivo. Guarda uma cópia nos Ficheiros, no iCloud ou no Google Drive, para não os perderes se trocares de telemóvel.',
  backupNow: 'Guardar agora', backupLater: 'Mais tarde', backupLast: d => `Última cópia: ${d}.`, backupNever: 'Ainda não guardaste nenhuma cópia.', backupDone: 'Cópia guardada.',
  backupReady: 'A cópia está pronta. Escolhe onde a queres guardar.', backupShare: 'Escolher onde guardar' });
Object.assign(window.DiaryI18n.en, { backupTitle: 'Save a copy of your journal', backupLead: 'Your records, photos and recordings are on this device only. Save a copy to Files, iCloud or Google Drive so you do not lose them if you change phone.',
  backupNow: 'Save now', backupLater: 'Later', backupLast: d => `Last backup: ${d}.`, backupNever: 'You have not saved a backup yet.', backupDone: 'Backup saved.',
  backupReady: 'The backup is ready. Choose where to save it.', backupShare: 'Choose where to save' });
Object.assign(window.DiaryI18n.es, { backupTitle: 'Guarda una copia del diario', backupLead: 'Los registros, las fotos y las grabaciones están solo en este dispositivo. Guarda una copia en Archivos, iCloud o Google Drive para no perderlos si cambias de móvil.',
  backupNow: 'Guardar ahora', backupLater: 'Más tarde', backupLast: d => `Última copia: ${d}.`, backupNever: 'Todavía no has guardado ninguna copia.', backupDone: 'Copia guardada.',
  backupReady: 'La copia está lista. Elige dónde quieres guardarla.', backupShare: 'Elegir dónde guardar' });
Object.assign(window.DiaryI18n.fr, { backupTitle: 'Gardez une copie du journal', backupLead: "Vos notes, photos et enregistrements sont uniquement sur cet appareil. Gardez-en une copie dans Fichiers, iCloud ou Google Drive pour ne rien perdre si vous changez de téléphone.",
  backupNow: 'Enregistrer maintenant', backupLater: 'Plus tard', backupLast: d => `Dernière copie : ${d}.`, backupNever: "Vous n'avez pas encore enregistré de copie.", backupDone: 'Copie enregistrée.',
  backupReady: 'La copie est prête. Choisissez où l\'enregistrer.', backupShare: "Choisir où l'enregistrer" });

// A nuvem (protótipo, só em português). As respostas da nuvem estão em nuvem.js.
Object.assign(window.DiaryI18n.pt, {
  nvPlaceholder: 'Escreve o que me queres dizer', nvSend: 'Enviar', nvListen: 'Falar', nvStop: 'Parar', nvWrite: 'Prefiro escrever',
  nvCheck: 'Percebi isto. Está certo?', nvNext: 'Seguinte', nvSkip: 'Saltar', nvStart: 'Começar', nvSayYes: 'Diz «sim» para guardar, ou toca no botão.', nvTapAgain: 'Toca em mim quando quiseres falar.', nvJournalCheck: 'Escrevo isto no diário?', nvJournalSave: 'Guardar no diário', nvSave: n => n === 1 ? 'Guardar 1 alimento' : `Guardar ${n} alimentos`, nvRemove: f => `Tirar ${f}`,
  nvVoice: 'A nuvem responde em voz alta', nvVoiceSample: 'Olá, sou a nuvem. Estou aqui contigo.', nvVoicePick: n => `Voz: ${n} · experimentar outra`, nvBreath: 'Respirar um minuto com a nuvem', nvHint: 'Fala-me de ti, conta-me o que o bebé comeu, ou diz «escreve no diário…».', nvTry: ['Podes dizer-me: «Ao almoço comeu cenoura e gostou.»', 'Podes perguntar-me: «O que é que comeu hoje?»', 'Podes dizer-me: «O ovo correu bem.»', 'Podes dizer-me: «Afinal não foi cenoura, foi abóbora.»', 'Podes perguntar-me: «O que lhe dou hoje?»', 'Podes dizer-me: «Apaga o lanche.»'], nvTryDock: 'Toca em mim e diz, por exemplo: «Ao almoço comeu cenoura e gostou.»',
  nvOpenDay: 'Abrir o dia', nvUndo: 'Desfazer', nvCheckSave: 'Guardar a resposta', nvFixTitle: 'Corrigir o registo', nvFixSave: 'Corrigir', nvDelTitle: 'Apagar do diário', nvDelSave: n => n === 1 ? 'Apagar 1 registo' : `Apagar ${n} registos`, nvLikeTitle: 'Mudar se gostou', nvReadGuide: g => `Ler «${g}»`, nvCallSns: 'Ligar SNS 24', nvCall112: 'Ligar 112',
  nvMicDenied: 'O microfone está bloqueado. Podes permitir nas definições do telemóvel, ou escrever.',
  nvNoSpeech: 'Não ouvi nada. Toca em mim e tenta outra vez.', nvMicFail: 'Não consegui usar o microfone. Podes escrever, ou usar o microfone do teclado.',
  nvPrivacy: 'Para passar a voz a texto, o telemóvel usa o serviço da Apple ou da Google. A app não grava nem guarda o áudio. A nuvem não dá conselhos de saúde.',
  nvNoMic: 'Escreve como correu, ou usa o microfone do teclado. A nuvem não dá conselhos de saúde.',
  // Modo IA (só em teste).
  nvAiTitle: 'Nuvem com IA (teste)', nvAiKey: 'Chave da API do Claude', nvAiSave: 'Guardar chave', nvAiRemove: 'Desligar a IA e apagar a chave', nvAiForget: 'Apagar a memória da nuvem',
  nvAiOn: 'A IA está ligada neste telemóvel: a nuvem responde com o Claude.', nvAiOff: 'A IA está desligada: a nuvem responde com as frases feitas. Cola uma chave da API do Claude para a ligar.',
  nvAiKeyBad: 'Essa chave não parece certa. Começa por sk-ant-.', nvAiSaved: 'IA ligada', nvAiRemoved: 'IA desligada', nvAiForgot: 'Memória apagada',
  nvAiPrivacy: 'Só para teste. A chave fica guardada apenas neste telemóvel. Com a IA ligada, o que dizes à nuvem, o que ela se lembra de ti e o resumo do dia do bebé são enviados à Anthropic (Claude) para ela responder, e cada resposta gasta crédito da tua conta da API.',
  nvAiFail: m => `Respondi sem IA: ${m}`, nvAiBadKey: 'a chave não é válida.', nvAiLimit: 'limite de pedidos ou conta sem crédito.', nvAiBusy: 'o Claude está ocupado, tenta daqui a pouco.',
  nvAiRefused: 'o pedido não foi aceite.', nvAiOffline: 'sem ligação à IA.',
  nvMemTitle: 'O que a nuvem sabe de mim', nvMemLead: 'Fica só neste telemóvel. Toca no ✕ para a nuvem esquecer uma coisa.', nvMemProfile: 'O que é estável',
  nvMemNotes: 'Notas das conversas', nvMemEmpty: 'Ainda nada.', nvMemDel: 'Esquecer', nvMemClear: 'Esquecer tudo',
  nvTimesAvg: (n, sent, end) => `${n === 1 ? 'Última resposta' : `Média das últimas ${n} respostas`}: 1.ª frase ${sent}, fim ${end}.`
});

// «Hoje» numa só tela: títulos das folhas e dos botões.
Object.assign(window.DiaryI18n.pt, { forYou: 'Para ti hoje', calTitle: 'Calendário', moreTitle: 'Mais', dayOpen: 'Ver o dia' });
Object.assign(window.DiaryI18n.en, { forYou: 'For you today', calTitle: 'Calendar', moreTitle: 'More', dayOpen: 'See the day' });
Object.assign(window.DiaryI18n.es, { forYou: 'Para ti hoy', calTitle: 'Calendario', moreTitle: 'Más', dayOpen: 'Ver el día' });
Object.assign(window.DiaryI18n.fr, { forYou: "Pour vous aujourd'hui", calTitle: 'Calendrier', moreTitle: 'Plus', dayOpen: 'Voir la journée' });
Object.assign(window.DiaryI18n.pt, { calMonth: 'Ver o mês', calWeek: 'Ver a semana', nextWeek: 'Semana seguinte' });
Object.assign(window.DiaryI18n.en, { calMonth: 'See month', calWeek: 'See week', nextWeek: 'Next week' });
Object.assign(window.DiaryI18n.es, { calMonth: 'Ver el mes', calWeek: 'Ver la semana', nextWeek: 'Semana siguiente' });
Object.assign(window.DiaryI18n.fr, { calMonth: 'Voir le mois', calWeek: 'Voir la semaine', nextWeek: 'Semaine suivante' });
Object.assign(window.DiaryI18n.pt, { planMonths: n => n === 12 ? '1 ano' : n === 1 ? '1 mês' : `${n} meses`, planEach: (p, m) => `${p} · ${m} por mês`, planBest: 'Recomendado',
  onePay: 'Pagas uma vez, sem renovação automática.', planLaunchNote: s => `1 ano com preço de lançamento. ${s}` });
window.DiaryI18n.pt.renewNone = 'Sem renovação automática: pagas uma vez e, quando o período acabar, decides se queres continuar.';
Object.assign(window.DiaryI18n.en, { planMonths: n => n === 12 ? '1 year' : n === 1 ? '1 month' : `${n} months`, planEach: (p, m) => `${p} · ${m} a month`, planBest: 'Recommended',
  onePay: 'You pay once, with no automatic renewal.', planLaunchNote: s => `1 year at the launch price. ${s}` });
window.DiaryI18n.en.renewNone = 'No automatic renewal: you pay once and, when the period ends, you decide whether to continue.';
Object.assign(window.DiaryI18n.es, { planMonths: n => n === 12 ? '1 año' : n === 1 ? '1 mes' : `${n} meses`, planEach: (p, m) => `${p} · ${m} al mes`, planBest: 'Recomendado',
  onePay: 'Pagas una vez, sin renovación automática.', planLaunchNote: s => `1 año con precio de lanzamiento. ${s}` });
window.DiaryI18n.es.renewNone = 'Sin renovación automática: pagas una vez y, cuando termine el periodo, decides si quieres continuar.';
Object.assign(window.DiaryI18n.fr, { planMonths: n => n === 12 ? '1 an' : n === 1 ? '1 mois' : `${n} mois`, planEach: (p, m) => `${p} · ${m} par mois`, planBest: 'Recommandé',
  onePay: 'Vous payez une fois, sans renouvellement automatique.', planLaunchNote: s => `1 an au prix de lancement. ${s}` });
window.DiaryI18n.fr.renewNone = "Pas de renouvellement automatique : vous payez une fois et, à la fin de la période, vous décidez de continuer ou non.";
window.DiaryI18n.pt.aboutArt = 'A personagem da nuvem foi criada com Grok Imagine.';
window.DiaryI18n.en.aboutArt = 'The cloud character was created with Grok Imagine.';
window.DiaryI18n.es.aboutArt = 'El personaje de la nube se creó con Grok Imagine.';
window.DiaryI18n.fr.aboutArt = 'Le personnage du nuage a été créé avec Grok Imagine.';
Object.assign(window.DiaryI18n.pt, { buyDoneTitle: 'Obrigada! O Premium está ativo', buyDoneText: 'Já tens todas as receitas, o plano guiado completo, o plano da semana, o diário dos pais e vários bebés.', buyDoneBtn: 'Começar',
  buyBackTitle: 'Já fizeste a compra?', buyBackText: 'Para ativar o Premium, entra na app com o mesmo email que usaste na loja.', buyBackLater: 'Agora não' });
Object.assign(window.DiaryI18n.en, { buyDoneTitle: 'Thank you! Premium is active', buyDoneText: 'You now have all the recipes, the full guided plan, the week plan, the parents’ diary and several babies.', buyDoneBtn: 'Get started',
  buyBackTitle: 'Have you made the purchase?', buyBackText: 'To activate Premium, sign in to the app with the same email you used in the shop.', buyBackLater: 'Not now' });
Object.assign(window.DiaryI18n.es, { buyDoneTitle: '¡Gracias! Premium está activo', buyDoneText: 'Ya tienes todas las recetas, el plan guiado completo, el plan de la semana, el diario de los padres y varios bebés.', buyDoneBtn: 'Empezar',
  buyBackTitle: '¿Ya has hecho la compra?', buyBackText: 'Para activar Premium, entra en la app con el mismo email que usaste en la tienda.', buyBackLater: 'Ahora no' });
Object.assign(window.DiaryI18n.fr, { buyDoneTitle: 'Merci ! Premium est actif', buyDoneText: 'Vous avez maintenant toutes les recettes, le plan guidé complet, le plan de la semaine, le journal des parents et plusieurs bébés.', buyDoneBtn: 'Commencer',
  buyBackTitle: 'Avez-vous fait l’achat ?', buyBackText: 'Pour activer Premium, connectez-vous à l’app avec le même email que celui utilisé dans la boutique.', buyBackLater: 'Pas maintenant' });
Object.assign(window.DiaryI18n.pt, { nvNameTitle: 'Dar um nome à nuvem', nvNameText: 'Como queres chamar à tua nuvem? Também podes dizer-lhe «chama-te…».', nvNameLabel: 'Nome da nuvem', nvNameHint: 'Por exemplo: Algodão', nvNameSave: 'Guardar o nome' });
window.DiaryI18n.pt.nvCutHint = 'Podes interromper-me: toca em mim e fala, ou toca no balão para eu me calar.';
Object.assign(window.DiaryI18n.pt, { inviteTitle: 'Convidar uma amiga', inviteLead: 'Conheces outra mãe nesta fase? Partilha a app com ela.', inviteBtn: 'Convidar uma amiga',
  inviteMsg: 'Estou a usar a Petit Nuvem na introdução alimentar do meu bebé: diz como servir cada alimento por idade, tem receitas e uma nuvem que faz companhia nos dias cansativos. É grátis 💛',
  inviteWhats: 'Enviar por WhatsApp', inviteCopy: 'Copiar a mensagem', inviteCopied: 'Mensagem copiada.' });
Object.assign(window.DiaryI18n.en, { inviteTitle: 'Invite a friend', inviteLead: 'Know another parent at this stage? Share the app with them.', inviteBtn: 'Invite a friend',
  inviteMsg: 'I’m using Petit Nuvem for my baby’s first foods: it shows how to serve each food by age and has recipes. It’s free 💛',
  inviteWhats: 'Send on WhatsApp', inviteCopy: 'Copy the message', inviteCopied: 'Message copied.' });
Object.assign(window.DiaryI18n.es, { inviteTitle: 'Invitar a una amiga', inviteLead: '¿Conoces a otra madre en esta etapa? Comparte la app con ella.', inviteBtn: 'Invitar a una amiga',
  inviteMsg: 'Estoy usando Petit Nuvem en la alimentación complementaria de mi bebé: explica cómo servir cada alimento por edad y tiene recetas. Es gratis 💛',
  inviteWhats: 'Enviar por WhatsApp', inviteCopy: 'Copiar el mensaje', inviteCopied: 'Mensaje copiado.' });
Object.assign(window.DiaryI18n.fr, { inviteTitle: 'Inviter une amie', inviteLead: 'Vous connaissez un autre parent à cette étape ? Partagez l’app.', inviteBtn: 'Inviter une amie',
  inviteMsg: 'J’utilise Petit Nuvem pour la diversification de mon bébé : elle montre comment servir chaque aliment selon l’âge et propose des recettes. C’est gratuit 💛',
  inviteWhats: 'Envoyer sur WhatsApp', inviteCopy: 'Copier le message', inviteCopied: 'Message copié.' });
Object.assign(window.DiaryI18n.pt, { storyShare: 'Partilhar nas stories', storyMarco: 'Novo marco', storyKicker: 'Já provou', storyLine: n => n === 1 ? 'primeiro alimento!' : 'alimentos diferentes',
  storyInvite: h => `Partilha nas stories e identifica ${h}: adoramos ver as descobertas do teu bebé 💛`, storyText: h => `As descobertas do meu bebé com a Petit Nuvem 💛 ${h}`,
  storySaved: 'Imagem guardada. Abre o Instagram e publica-a nas stories.' });
Object.assign(window.DiaryI18n.en, { storyShare: 'Share to stories', storyMarco: 'New milestone', storyKicker: 'Has tried', storyLine: n => n === 1 ? 'first food!' : 'different foods',
  storyInvite: h => `Share it to your stories and tag ${h}: we love seeing your baby’s discoveries 💛`, storyText: h => `My baby’s discoveries with Petit Nuvem 💛 ${h}`,
  storySaved: 'Image saved. Open Instagram and post it to your stories.' });
Object.assign(window.DiaryI18n.es, { storyShare: 'Compartir en stories', storyMarco: 'Nuevo hito', storyKicker: 'Ya ha probado', storyLine: n => n === 1 ? '¡primer alimento!' : 'alimentos distintos',
  storyInvite: h => `Compártelo en tus stories y etiqueta a ${h}: nos encanta ver los descubrimientos de tu bebé 💛`, storyText: h => `Los descubrimientos de mi bebé con Petit Nuvem 💛 ${h}`,
  storySaved: 'Imagen guardada. Abre Instagram y publícala en tus stories.' });
Object.assign(window.DiaryI18n.fr, { storyShare: 'Partager en story', storyMarco: 'Nouvelle étape', storyKicker: 'A déjà goûté', storyLine: n => n === 1 ? 'premier aliment !' : 'aliments différents',
  storyInvite: h => `Partagez-la en story et identifiez ${h} : nous adorons voir les découvertes de votre bébé 💛`, storyText: h => `Les découvertes de mon bébé avec Petit Nuvem 💛 ${h}`,
  storySaved: 'Image enregistrée. Ouvrez Instagram et publiez-la en story.' });
Object.assign(window.DiaryI18n.pt, { weekKicker: 'Resumo da semana', weekTitle: 'A semana do bebé', weekOf: n => `A semana de ${n}`, weekSee: 'Ver a semana', weekLast: 'Ver os últimos 7 dias',
  weekTease: n => n === 0 ? 'Uma semana a repetir o que já conhece. Vem ver o resumo.' : n === 1 ? 'Esta semana houve 1 alimento novo. Vem ver o resumo.' : `Esta semana houve ${n} alimentos novos. Vem ver o resumo.`,
  weekNew: n => n === 1 ? 'alimento novo' : 'alimentos novos', weekNewTitle: 'Provou pela primeira vez', weekFav: 'O preferido da semana', weekAllergens: 'Alergénios introduzidos', weekMarcos: 'Marcos',
  weekStoryLine: n => n === 1 ? 'alimento novo' : 'alimentos novos', weekStoryFav: f => `Preferido da semana: ${f.toLowerCase()}`,
  weekRepeat: 'Esta semana foi de repetir o que já conhece, e isso também é aprender. Para a semana há mais.',
  weekPhrases: ['Mais uma semana de descobertas. Tu fizeste isto acontecer 💛', 'Cada alimento novo foi um bocadinho de coragem, dele e tua.', 'Nem todas as refeições correram bem, e está tudo bem. O que conta é continuar.', 'Uma semana de cada vez. Estás a fazer um trabalho bonito.', 'Olha para tudo o que provaram juntos esta semana. Podes ter orgulho.'] });
Object.assign(window.DiaryI18n.en, { weekKicker: 'Weekly summary', weekTitle: 'Baby’s week', weekOf: n => `${n}’s week`, weekSee: 'See the week', weekLast: 'See the last 7 days',
  weekTease: n => n === 0 ? 'A week of familiar foods. Come and see the summary.' : n === 1 ? 'There was 1 new food this week. Come and see the summary.' : `There were ${n} new foods this week. Come and see the summary.`,
  weekNew: n => n === 1 ? 'new food' : 'new foods', weekNewTitle: 'Tried for the first time', weekFav: 'Favourite of the week', weekAllergens: 'Allergens introduced', weekMarcos: 'Milestones',
  weekStoryLine: n => n === 1 ? 'new food' : 'new foods', weekStoryFav: f => `Favourite this week: ${f.toLowerCase()}`,
  weekRepeat: 'This week was about familiar foods, and that is learning too. More next week.',
  weekPhrases: ['Another week of discoveries. You made it happen 💛', 'Every new food took a little courage, theirs and yours.', 'Not every meal went well, and that is fine. What matters is carrying on.', 'One week at a time. You are doing a lovely job.', 'Look at everything you tried together this week. Be proud.'] });
Object.assign(window.DiaryI18n.es, { weekKicker: 'Resumen semanal', weekTitle: 'La semana del bebé', weekOf: n => `La semana de ${n}`, weekSee: 'Ver la semana', weekLast: 'Ver los últimos 7 días',
  weekTease: n => n === 0 ? 'Una semana repitiendo lo que ya conoce. Ven a ver el resumen.' : n === 1 ? 'Esta semana hubo 1 alimento nuevo. Ven a ver el resumen.' : `Esta semana hubo ${n} alimentos nuevos. Ven a ver el resumen.`,
  weekNew: n => n === 1 ? 'alimento nuevo' : 'alimentos nuevos', weekNewTitle: 'Probó por primera vez', weekFav: 'El favorito de la semana', weekAllergens: 'Alérgenos introducidos', weekMarcos: 'Hitos',
  weekStoryLine: n => n === 1 ? 'alimento nuevo' : 'alimentos nuevos', weekStoryFav: f => `Favorito de la semana: ${f.toLowerCase()}`,
  weekRepeat: 'Esta semana fue de repetir lo que ya conoce, y eso también es aprender. La próxima habrá más.',
  weekPhrases: ['Otra semana de descubrimientos. Tú lo has hecho posible 💛', 'Cada alimento nuevo fue un poco de valentía, suya y tuya.', 'No todas las comidas salieron bien, y no pasa nada. Lo que cuenta es seguir.', 'Una semana cada vez. Estás haciendo un trabajo precioso.', 'Mira todo lo que habéis probado juntos esta semana. Puedes estar orgullosa.'] });
Object.assign(window.DiaryI18n.fr, { weekKicker: 'Résumé de la semaine', weekTitle: 'La semaine de bébé', weekOf: n => `La semaine de ${n}`, weekSee: 'Voir la semaine', weekLast: 'Voir les 7 derniers jours',
  weekTease: n => n === 0 ? 'Une semaine d’aliments déjà connus. Venez voir le résumé.' : n === 1 ? 'Cette semaine, 1 nouvel aliment. Venez voir le résumé.' : `Cette semaine, ${n} nouveaux aliments. Venez voir le résumé.`,
  weekNew: n => n === 1 ? 'nouvel aliment' : 'nouveaux aliments', weekNewTitle: 'Goûté pour la première fois', weekFav: 'Le préféré de la semaine', weekAllergens: 'Allergènes introduits', weekMarcos: 'Étapes',
  weekStoryLine: n => n === 1 ? 'nouvel aliment' : 'nouveaux aliments', weekStoryFav: f => `Préféré de la semaine : ${f.toLowerCase()}`,
  weekRepeat: 'Cette semaine, on a répété les aliments connus, et c’est aussi apprendre. La semaine prochaine, il y en aura d’autres.',
  weekPhrases: ['Encore une semaine de découvertes. C’est grâce à vous 💛', 'Chaque nouvel aliment a demandé un peu de courage, le sien et le vôtre.', 'Tous les repas ne se sont pas bien passés, et ce n’est pas grave. L’important, c’est de continuer.', 'Une semaine à la fois. Vous faites un très beau travail.', 'Regardez tout ce que vous avez goûté ensemble cette semaine. Soyez fière.'] });
// 08/12 (pixel-utm): aviso de consentimento para a medição dos anúncios (pixel da Meta).
Object.assign(window.DiaryI18n.pt, {"consentTitle": "Medir os anúncios", "consentText": "Com a tua autorização, usamos o pixel da Meta para saber se os nossos anúncios trazem visitas, contas novas e interesse no Premium. Os registos do diário nunca vão para a Meta.", "consentMore": "Saber mais", "consentYes": "Aceitar", "consentNo": "Recusar", "consentLabel": "Autorizo a medição dos anúncios", "consentOn": "Medição dos anúncios ligada", "consentOff": "Medição dos anúncios desligada"});
Object.assign(window.DiaryI18n.en, {"consentTitle": "Ad measurement", "consentText": "With your permission, we use the Meta pixel to know whether our ads bring visits, new accounts and interest in Premium. Your diary entries are never sent to Meta.", "consentMore": "Learn more", "consentYes": "Accept", "consentNo": "Decline", "consentLabel": "I allow ad measurement", "consentOn": "Ad measurement on", "consentOff": "Ad measurement off"});
Object.assign(window.DiaryI18n.es, {"consentTitle": "Medir los anuncios", "consentText": "Con tu permiso, usamos el píxel de Meta para saber si nuestros anuncios traen visitas, cuentas nuevas e interés en el Premium. Los registros del diario nunca se envían a Meta.", "consentMore": "Saber más", "consentYes": "Aceptar", "consentNo": "Rechazar", "consentLabel": "Autorizo la medición de los anuncios", "consentOn": "Medición de los anuncios activada", "consentOff": "Medición de los anuncios desactivada"});
Object.assign(window.DiaryI18n.fr, {"consentTitle": "Mesure des publicités", "consentText": "Avec votre accord, nous utilisons le pixel Meta pour savoir si nos publicités apportent des visites, de nouveaux comptes et de l’intérêt pour le Premium. Les notes du journal ne sont jamais envoyées à Meta.", "consentMore": "En savoir plus", "consentYes": "Accepter", "consentNo": "Refuser", "consentLabel": "J’autorise la mesure des publicités", "consentOn": "Mesure des publicités activée", "consentOff": "Mesure des publicités désactivée"});
// 08/12 (diario-na-conta): cópia do diário na conta, para o recuperar noutro telemóvel.
Object.assign(window.DiaryI18n.pt, {
  accStepLead: 'Guarda o diário na tua conta e não o perdes se mudares de telemóvel. É a mesma conta da loja Petit Nuvem. Se quiseres, recebes por email dicas sobre a alimentação do bebé.',
  accLead: 'Entra com a tua conta da loja Petit Nuvem para guardar o diário e o recuperares noutro telemóvel. Recebes um código por email, sem palavra-passe.',
  obPrivacy: 'Sem publicidade. A conta é opcional: sem conta, os registos ficam apenas neste dispositivo.',
  syncLabel: 'Guardar uma cópia do diário na conta', syncNote: 'Para não perderes o diário se mudares de telemóvel. As fotos e as gravações ficam só neste telemóvel.',
  syncLast: d => `Última cópia na conta: ${d}. As fotos e as gravações ficam só neste telemóvel.`,
  syncBig: 'O diário ficou grande demais para a conta. Continua a guardar cópias de segurança nos Ficheiros ou na nuvem.',
  syncSaved: 'Diário guardado na conta.', syncDeleted: 'Cópia apagada da conta. O diário continua neste telemóvel.', syncNo: 'Está bem. Podes ligar a cópia nas Definições quando quiseres.',
  syncRestored: n => `Diário recuperado: ${n} ${n === 1 ? 'registo' : 'registos'}.`,
  syncFoundTitle: 'Recuperar o diário?', syncFoundLead: (d, n) => `A tua conta tem um diário guardado a ${d}, com ${n} ${n === 1 ? 'registo' : 'registos'}.`, syncFoundBtn: 'Recuperar o diário',
  syncWhichTitle: 'Que diário queres usar?', syncWhichLead: (d, n, h) => `A conta tem um diário guardado noutro telemóvel a ${d}, com ${n} ${n === 1 ? 'registo' : 'registos'}. Este telemóvel tem ${h}.`,
  syncUseAccount: 'Usar o da conta', syncKeepHere: 'Manter o deste telemóvel',
  syncWhichFine: 'O diário que não escolheres é substituído. Na dúvida, guarda primeiro uma cópia de segurança nas Definições.',
  syncAskTitle: 'Guardar o diário na conta?', syncAskLead: 'Fica uma cópia do diário na tua conta da loja Petit Nuvem. Se mudares de telemóvel, entras com a conta e o diário volta.',
  syncAskFine: 'A cópia leva o perfil do bebé, os alimentos, as reações que anotaste, as notas e os textos do Diário do bebé. As fotos e as gravações ficam só neste telemóvel. Podes desligar nas Definições, o que apaga a cópia.',
  syncAskYes: 'Sim, guardar na conta',
  syncCardTitle: 'Guarda o diário na tua conta', syncCardLead: 'Cria conta para não perderes o diário se mudares de telemóvel. É a conta da loja Petit Nuvem, sem palavra-passe.',
  syncBackupBtn: 'Guardar na minha conta' });
Object.assign(window.DiaryI18n.en, {
  accStepLead: "Save your journal to your account so you do not lose it if you change phone. It is the same account as the Petit Nuvem shop. If you like, you get tips about your baby's food by email.",
  accLead: 'Sign in with your Petit Nuvem shop account to save your journal and get it back on another phone. You get a code by email, no password.',
  obPrivacy: 'No ads. The account is optional: without one, your records stay on this device only.',
  syncLabel: 'Save a copy of the journal to my account', syncNote: 'So you do not lose the journal if you change phone. Photos and recordings stay on this phone only.',
  syncLast: d => `Last copy in your account: ${d}. Photos and recordings stay on this phone only.`,
  syncBig: 'The journal is now too big for the account. Keep saving backups to Files or to the cloud.',
  syncSaved: 'Journal saved to your account.', syncDeleted: 'Copy deleted from your account. The journal is still on this phone.', syncNo: 'OK. You can turn the copy on in Settings whenever you like.',
  syncRestored: n => `Journal restored: ${n} ${n === 1 ? 'entry' : 'entries'}.`,
  syncFoundTitle: 'Restore your journal?', syncFoundLead: (d, n) => `Your account has a journal saved on ${d}, with ${n} ${n === 1 ? 'entry' : 'entries'}.`, syncFoundBtn: 'Restore the journal',
  syncWhichTitle: 'Which journal do you want to use?', syncWhichLead: (d, n, h) => `Your account has a journal saved on another phone on ${d}, with ${n} ${n === 1 ? 'entry' : 'entries'}. This phone has ${h}.`,
  syncUseAccount: 'Use the one in my account', syncKeepHere: "Keep this phone's",
  syncWhichFine: 'The journal you do not choose is replaced. If unsure, save a backup first in Settings.',
  syncAskTitle: 'Save your journal to your account?', syncAskLead: 'A copy of the journal is kept in your Petit Nuvem shop account. If you change phone, sign in and the journal comes back.',
  syncAskFine: "The copy includes your baby's profile, the foods, the reactions you noted, your notes and the texts of the baby journal. Photos and recordings stay on this phone only. You can turn it off in Settings, which deletes the copy.",
  syncAskYes: 'Yes, save to my account',
  syncCardTitle: 'Save your journal to your account', syncCardLead: 'Create an account so you do not lose your journal if you change phone. It is the Petit Nuvem shop account, no password.',
  syncBackupBtn: 'Save to my account' });
Object.assign(window.DiaryI18n.es, {
  accStepLead: 'Guarda el diario en tu cuenta y no lo pierdes si cambias de móvil. Es la misma cuenta de la tienda Petit Nuvem. Si quieres, recibes por correo consejos sobre la alimentación del bebé.',
  accLead: 'Entra con tu cuenta de la tienda Petit Nuvem para guardar el diario y recuperarlo en otro móvil. Recibes un código por correo, sin contraseña.',
  obPrivacy: 'Sin publicidad. La cuenta es opcional: sin cuenta, los registros se quedan solo en este dispositivo.',
  syncLabel: 'Guardar una copia del diario en la cuenta', syncNote: 'Para no perder el diario si cambias de móvil. Las fotos y las grabaciones se quedan solo en este móvil.',
  syncLast: d => `Última copia en la cuenta: ${d}. Las fotos y las grabaciones se quedan solo en este móvil.`,
  syncBig: 'El diario es ya demasiado grande para la cuenta. Sigue guardando copias de seguridad en Archivos o en la nube.',
  syncSaved: 'Diario guardado en la cuenta.', syncDeleted: 'Copia borrada de la cuenta. El diario sigue en este móvil.', syncNo: 'Vale. Puedes activar la copia en Ajustes cuando quieras.',
  syncRestored: n => `Diario recuperado: ${n} ${n === 1 ? 'registro' : 'registros'}.`,
  syncFoundTitle: '¿Recuperar el diario?', syncFoundLead: (d, n) => `Tu cuenta tiene un diario guardado el ${d}, con ${n} ${n === 1 ? 'registro' : 'registros'}.`, syncFoundBtn: 'Recuperar el diario',
  syncWhichTitle: '¿Qué diario quieres usar?', syncWhichLead: (d, n, h) => `La cuenta tiene un diario guardado en otro móvil el ${d}, con ${n} ${n === 1 ? 'registro' : 'registros'}. Este móvil tiene ${h}.`,
  syncUseAccount: 'Usar el de la cuenta', syncKeepHere: 'Mantener el de este móvil',
  syncWhichFine: 'El diario que no elijas se sustituye. Si dudas, guarda antes una copia de seguridad en Ajustes.',
  syncAskTitle: '¿Guardar el diario en la cuenta?', syncAskLead: 'Queda una copia del diario en tu cuenta de la tienda Petit Nuvem. Si cambias de móvil, entras con la cuenta y el diario vuelve.',
  syncAskFine: 'La copia incluye el perfil del bebé, los alimentos, las reacciones que anotaste, las notas y los textos del Diario del bebé. Las fotos y las grabaciones se quedan solo en este móvil. Puedes desactivarla en Ajustes, lo que borra la copia.',
  syncAskYes: 'Sí, guardar en la cuenta',
  syncCardTitle: 'Guarda el diario en tu cuenta', syncCardLead: 'Crea una cuenta para no perder el diario si cambias de móvil. Es la cuenta de la tienda Petit Nuvem, sin contraseña.',
  syncBackupBtn: 'Guardar en mi cuenta' });
Object.assign(window.DiaryI18n.fr, {
  accStepLead: "Gardez le journal dans votre compte pour ne pas le perdre si vous changez de téléphone. C'est le même compte que celui de la boutique Petit Nuvem. Si vous le souhaitez, vous recevez par e-mail des conseils sur l'alimentation de bébé.",
  accLead: 'Connectez-vous avec votre compte de la boutique Petit Nuvem pour garder le journal et le retrouver sur un autre téléphone. Vous recevez un code par e-mail, sans mot de passe.',
  obPrivacy: 'Sans publicité. Le compte est facultatif : sans compte, vos notes restent uniquement sur cet appareil.',
  syncLabel: 'Garder une copie du journal dans mon compte', syncNote: 'Pour ne pas perdre le journal si vous changez de téléphone. Les photos et les enregistrements restent sur ce téléphone.',
  syncLast: d => `Dernière copie dans le compte : ${d}. Les photos et les enregistrements restent sur ce téléphone.`,
  syncBig: 'Le journal est devenu trop volumineux pour le compte. Continuez à faire des copies de sauvegarde dans Fichiers ou dans le cloud.',
  syncSaved: 'Journal enregistré dans votre compte.', syncDeleted: 'Copie supprimée du compte. Le journal reste sur ce téléphone.', syncNo: "D'accord. Vous pouvez activer la copie dans Réglages quand vous voulez.",
  syncRestored: n => `Journal récupéré : ${n} ${n === 1 ? 'note' : 'notes'}.`,
  syncFoundTitle: 'Récupérer le journal ?', syncFoundLead: (d, n) => `Votre compte contient un journal enregistré le ${d}, avec ${n} ${n === 1 ? 'note' : 'notes'}.`, syncFoundBtn: 'Récupérer le journal',
  syncWhichTitle: 'Quel journal voulez-vous utiliser ?', syncWhichLead: (d, n, h) => `Votre compte contient un journal enregistré sur un autre téléphone le ${d}, avec ${n} ${n === 1 ? 'note' : 'notes'}. Ce téléphone en a ${h}.`,
  syncUseAccount: 'Utiliser celui du compte', syncKeepHere: 'Garder celui de ce téléphone',
  syncWhichFine: "Le journal que vous ne choisissez pas est remplacé. En cas de doute, faites d'abord une copie de sauvegarde dans Réglages.",
  syncAskTitle: 'Garder le journal dans votre compte ?', syncAskLead: 'Une copie du journal est gardée dans votre compte de la boutique Petit Nuvem. Si vous changez de téléphone, connectez-vous et le journal revient.',
  syncAskFine: "La copie contient le profil de bébé, les aliments, les réactions notées, vos notes et les textes du journal de bébé. Les photos et les enregistrements restent sur ce téléphone. Vous pouvez la désactiver dans Réglages, ce qui supprime la copie.",
  syncAskYes: 'Oui, garder dans mon compte',
  syncCardTitle: 'Gardez le journal dans votre compte', syncCardLead: 'Créez un compte pour ne pas perdre le journal si vous changez de téléphone. C’est le compte de la boutique Petit Nuvem, sans mot de passe.',
  syncBackupBtn: 'Garder dans mon compte' });

// A ilha da nuvem: a horta cresce com os grupos de alimentos que o bebé prova; as estrelas e os marcos enchem o céu.
Object.assign(window.DiaryI18n.pt, { isleTitle: 'A ilha da nuvem', isleOf: n => `A ilha de ${n}`,
  isleLead: (g, n) => `Cada grupo de alimentos que o bebé prova faz nascer uma coisa na horta, e cada alimento novo acende uma estrela. O que nasce, fica.`,
  isleSum: (g, n) => `${g === 1 ? '1 coisa' : g + ' coisas'} na horta · ${n === 1 ? '1 estrela' : n + ' estrelas'}`,
  isleTap: 'Toca numa coisa da ilha para ver o que é.', isleNew: n => n === 1 ? 'Nasceu uma coisa nova na ilha.' : `Nasceram ${n} coisas novas na ilha.`,
  isleTried: n => n === 1 ? '1 alimento provado' : `${n} alimentos provados`, isleAt: n => `Chegou aos ${n} alimentos.`,
  isleNext: (n, l) => `Aos ${n} alimentos ${l.length > 1 ? 'chegam' : 'chega'} ${l.join(' e ')}. Sem pressa.`,
  isleNuvemLabel: 'A nuvem', isleEmpty: 'A ilha cresce com cada alimento novo.', isleNuvem: 'Mora aqui e cuida da horta.',
  isleSince: d => `O primeiro foi a ${d}.`, sheetMore: 'Mostrar mais', sheetLess: 'Mostrar menos',
  isleA: { casinha: 'uma casinha', baloico: 'um baloiço', moinho: 'um moinho', 'balao-ar': 'um balão de ar quente', balao: 'um balão', passarinho: 'um passarinho',
    'arco-iris': 'um arco-íris', papagaio: 'um papagaio de papel', 'estrela-cadente': 'uma estrela cadente' },
  isleGroups: { cenoura: 'Cenoura', abobora: 'Abóbora', 'batata-doce': 'Batatas e raízes', brocolos: 'Brócolos e couves', courgette: 'Curgete e outros legumes',
    ervilhas: 'Ervilhas e leguminosas', tomate: 'Tomate e pimento', espinafres: 'Espinafres e ervas', maca: 'Maçã', pera: 'Pera', banana: 'Banana', abacate: 'Abacate',
    morango: 'Morango e frutos vermelhos', laranja: 'Citrinos e tropicais', pessego: 'Pêssego e fruta de caroço', melancia: 'Melancia e melão', pao: 'Pão',
    espiga: 'Aveia, massa e cereais', arroz: 'Arroz e milho', ovo: 'Ovo', peixe: 'Peixe e marisco', frango: 'Frango e carne', iogurte: 'Iogurte e lacticínios',
    azeite: 'Azeite e outros sabores' } });
Object.assign(window.DiaryI18n.en, { isleTitle: 'The cloud’s island', isleOf: n => `${n}’s island`,
  isleLead: (g, n) => 'Every food group your baby tries grows something in the garden, and every new food lights a star. What grows, stays.',
  isleSum: (g, n) => `${g === 1 ? '1 thing' : g + ' things'} in the garden · ${n === 1 ? '1 star' : n + ' stars'}`,
  isleTap: 'Tap something on the island to see what it is.', isleNew: n => n === 1 ? 'Something new grew on the island.' : `${n} new things grew on the island.`,
  isleTried: n => n === 1 ? '1 food tried' : `${n} foods tried`, isleAt: n => `Arrived at ${n} foods.`,
  isleNext: (n, l) => `At ${n} foods, ${l.join(' and ')} ${l.length > 1 ? 'arrive' : 'arrives'}. No rush.`,
  isleNuvemLabel: 'The cloud', isleEmpty: 'The island grows with every new food.', isleNuvem: 'She lives here and looks after the garden.',
  isleSince: d => `The first one was on ${d}.`, sheetMore: 'Show more', sheetLess: 'Show less',
  isleA: { casinha: 'a little house', baloico: 'a swing', moinho: 'a windmill', 'balao-ar': 'a hot-air balloon', balao: 'a balloon', passarinho: 'a little bird',
    'arco-iris': 'a rainbow', papagaio: 'a kite', 'estrela-cadente': 'a shooting star' },
  isleGroups: { cenoura: 'Carrot', abobora: 'Pumpkin', 'batata-doce': 'Potatoes & roots', brocolos: 'Broccoli & cabbages', courgette: 'Courgette & other veg',
    ervilhas: 'Peas & pulses', tomate: 'Tomato & pepper', espinafres: 'Spinach & herbs', maca: 'Apple', pera: 'Pear', banana: 'Banana', abacate: 'Avocado',
    morango: 'Strawberry & berries', laranja: 'Citrus & tropical fruit', pessego: 'Peach & stone fruit', melancia: 'Watermelon & melon', pao: 'Bread',
    espiga: 'Oats, pasta & grains', arroz: 'Rice & corn', ovo: 'Egg', peixe: 'Fish & seafood', frango: 'Chicken & meat', iogurte: 'Yogurt & dairy',
    azeite: 'Olive oil & other flavours' } });
Object.assign(window.DiaryI18n.es, { isleTitle: 'La isla de la nube', isleOf: n => `La isla de ${n}`,
  isleLead: (g, n) => 'Cada grupo de alimentos que prueba el bebé hace crecer algo en el huerto, y cada alimento nuevo enciende una estrella. Lo que crece, se queda.',
  isleSum: (g, n) => `${g === 1 ? '1 cosa' : g + ' cosas'} en el huerto · ${n === 1 ? '1 estrella' : n + ' estrellas'}`,
  isleTap: 'Toca algo de la isla para ver qué es.', isleNew: n => n === 1 ? 'Ha crecido algo nuevo en la isla.' : `Han crecido ${n} cosas nuevas en la isla.`,
  isleTried: n => n === 1 ? '1 alimento probado' : `${n} alimentos probados`, isleAt: n => `Llegó a los ${n} alimentos.`,
  isleNext: (n, l) => `A los ${n} alimentos ${l.length > 1 ? 'llegan' : 'llega'} ${l.join(' y ')}. Sin prisa.`,
  isleNuvemLabel: 'La nube', isleEmpty: 'La isla crece con cada alimento nuevo.', isleNuvem: 'Vive aquí y cuida del huerto.',
  isleSince: d => `El primero fue el ${d}.`, sheetMore: 'Mostrar más', sheetLess: 'Mostrar menos',
  isleA: { casinha: 'una casita', baloico: 'un columpio', moinho: 'un molino', 'balao-ar': 'un globo aerostático', balao: 'un globo', passarinho: 'un pajarito',
    'arco-iris': 'un arcoíris', papagaio: 'una cometa', 'estrela-cadente': 'una estrella fugaz' },
  isleGroups: { cenoura: 'Zanahoria', abobora: 'Calabaza', 'batata-doce': 'Patatas y raíces', brocolos: 'Brócoli y coles', courgette: 'Calabacín y otras verduras',
    ervilhas: 'Guisantes y legumbres', tomate: 'Tomate y pimiento', espinafres: 'Espinacas y hierbas', maca: 'Manzana', pera: 'Pera', banana: 'Plátano', abacate: 'Aguacate',
    morango: 'Fresa y frutos rojos', laranja: 'Cítricos y tropicales', pessego: 'Melocotón y fruta de hueso', melancia: 'Sandía y melón', pao: 'Pan',
    espiga: 'Avena, pasta y cereales', arroz: 'Arroz y maíz', ovo: 'Huevo', peixe: 'Pescado y marisco', frango: 'Pollo y carne', iogurte: 'Yogur y lácteos',
    azeite: 'Aceite y otros sabores' } });
Object.assign(window.DiaryI18n.fr, { isleTitle: 'L’île du nuage', isleOf: n => `L’île de ${n}`,
  isleLead: (g, n) => 'Chaque groupe d’aliments que bébé goûte fait pousser quelque chose dans le potager, et chaque nouvel aliment allume une étoile. Ce qui pousse reste.',
  isleSum: (g, n) => `${g === 1 ? '1 chose' : g + ' choses'} au potager · ${n === 1 ? '1 étoile' : n + ' étoiles'}`,
  isleTap: 'Touchez quelque chose sur l’île pour voir ce que c’est.', isleNew: n => n === 1 ? 'Quelque chose de nouveau a poussé sur l’île.' : `${n} nouvelles choses ont poussé sur l’île.`,
  isleTried: n => n === 1 ? '1 aliment goûté' : `${n} aliments goûtés`, isleAt: n => `Arrivé à ${n} aliments.`,
  isleNext: (n, l) => `À ${n} aliments, ${l.length > 1 ? 'arrivent' : 'arrive'} ${l.join(' et ')}. Rien ne presse.`,
  isleNuvemLabel: 'Le nuage', isleEmpty: 'L’île grandit avec chaque nouvel aliment.', isleNuvem: 'Il habite ici et prend soin du potager.',
  isleSince: d => `Le premier, le ${d}.`, sheetMore: 'Afficher plus', sheetLess: 'Afficher moins',
  isleA: { casinha: 'une maisonnette', baloico: 'une balançoire', moinho: 'un moulin', 'balao-ar': 'une montgolfière', balao: 'un ballon', passarinho: 'un petit oiseau',
    'arco-iris': 'un arc-en-ciel', papagaio: 'un cerf-volant', 'estrela-cadente': 'une étoile filante' },
  isleGroups: { cenoura: 'Carotte', abobora: 'Potiron', 'batata-doce': 'Pommes de terre et racines', brocolos: 'Brocoli et choux', courgette: 'Courgette et autres légumes',
    ervilhas: 'Petits pois et légumineuses', tomate: 'Tomate et poivron', espinafres: 'Épinards et herbes', maca: 'Pomme', pera: 'Poire', banana: 'Banane', abacate: 'Avocat',
    morango: 'Fraise et fruits rouges', laranja: 'Agrumes et fruits exotiques', pessego: 'Pêche et fruits à noyau', melancia: 'Pastèque et melon', pao: 'Pain',
    espiga: 'Avoine, pâtes et céréales', arroz: 'Riz et maïs', ovo: 'Œuf', peixe: 'Poisson et fruits de mer', frango: 'Poulet et viande', iogurte: 'Yaourt et laitages',
    azeite: 'Huile d’olive et autres saveurs' } });

// Decorar a ilha: a caixa dos enfeites ganhos, o nome da ilha e o menu de cada coisa.
Object.assign(window.DiaryI18n.pt, { decoPill: 'Decorar', decoTitle: 'Decorar a ilha', decoPillNew: 'Decorar a ilha: há enfeites novos', decoName: 'Nome da ilha',
  decoBox: 'A caixa dos enfeites', decoDone: 'Feito', decoUndo: 'Desfazer', decoReset: 'Repor', decoHint: 'Toca num enfeite para o pôr. Arrasta para mudar de sítio.',
  decoResetAsk: 'Pôr a ilha como estava ao início? Os enfeites voltam para a caixa, cada coisa volta ao seu sítio e o nome volta a ser o do bebé.',
  decoFlip: 'Virar', decoBigger: 'Maior', decoSmaller: 'Menor', decoStore: 'Guardar na caixa', decoHome: 'Voltar ao sítio', decoKeep: 'Fica sempre na ilha. Arrasta para a mudar de sítio.',
  decoColor: 'Cor', decoTints: ['Natural', 'Lilás', 'Pêssego', 'Manteiga'], decoLeft: n => `${n} na caixa`, decoAllOut: 'Tudo na ilha', decoAllOutLong: 'Já está tudo na ilha. Toca num para o guardar na caixa.',
  decoFull: 'Já não há um sítio livre para este. Muda alguma coisa de sítio primeiro.',
  decoNames: { flores: 'Flores', cesto: 'Cesto', regador: 'Regador', joaninha: 'Joaninha', borboleta: 'Borboleta', coelhinho: 'Coelhinho', presente: 'Presente',
    'nuvem-chuva': 'Nuvem de chuva', balao: 'Balão', passarinho: 'Passarinho', estrela: 'Estrela', papagaio: 'Papagaio' },
  decoLock: { foods: n => `${n} alimentos`, days: n => `${n} dias`, streak: n => `${n} dias seguidos`, refusals: n => `${n} recusas` },
  decoLockLong: { foods: (k, n) => `${k}: chega aos ${n} alimentos.`, days: (k, n) => `${k}: chega quando houver registos em ${n} dias.`,
    streak: (k, n) => `${k}: chega com registos em ${n} dias seguidos.`, refusals: (k, n) => `${k}: chega depois de ${n} recusas. Até as nuvens choram.` },
  decoBad: { ground: 'Aqui não dá. Escolhe a relva, a horta ou o caminho.', sky: 'Este fica no céu, por cima da ilha.', air: 'Aqui não dá. Leva-o um pouco mais para cima.',
    tree: 'Este fica numa árvore. Leva-o até um ramo.', water: 'O peixe fica no lago.' } });
Object.assign(window.DiaryI18n.en, { decoPill: 'Decorate', decoTitle: 'Decorate the island', decoPillNew: 'Decorate the island: new decorations', decoName: 'Island name',
  decoBox: 'Decorations box', decoDone: 'Done', decoUndo: 'Undo', decoReset: 'Reset', decoHint: 'Tap a decoration to place it. Drag to move it.',
  decoResetAsk: 'Put the island back as it was? Decorations go back to the box, everything returns to its place and the name goes back to your baby’s.',
  decoFlip: 'Flip', decoBigger: 'Bigger', decoSmaller: 'Smaller', decoStore: 'Put back in the box', decoHome: 'Back to its place', decoKeep: 'It always stays on the island. Drag it to move it.',
  decoColor: 'Colour', decoTints: ['Natural', 'Lilac', 'Peach', 'Butter'], decoLeft: n => `${n} in the box`, decoAllOut: 'All on the island', decoAllOutLong: 'They are all on the island. Tap one to put it back in the box.',
  decoFull: 'There is no free spot for this one. Move something first.',
  decoNames: { flores: 'Flowers', cesto: 'Basket', regador: 'Watering can', joaninha: 'Ladybird', borboleta: 'Butterfly', coelhinho: 'Bunny', presente: 'Gift',
    'nuvem-chuva': 'Rain cloud', balao: 'Balloon', passarinho: 'Little bird', estrela: 'Star', papagaio: 'Kite' },
  decoLock: { foods: n => `${n} foods`, days: n => `${n} days`, streak: n => `${n} days in a row`, refusals: n => `${n} refusals` },
  decoLockLong: { foods: (k, n) => `${k}: arrives at ${n} foods.`, days: (k, n) => `${k}: arrives when there are records on ${n} days.`,
    streak: (k, n) => `${k}: arrives with records on ${n} days in a row.`, refusals: (k, n) => `${k}: arrives after ${n} refusals. Even clouds cry.` },
  decoBad: { ground: 'Not here. Choose the grass, the garden or the path.', sky: 'This one goes in the sky, above the island.', air: 'Not here. Take it a little higher.',
    tree: 'This one goes in a tree. Take it to a branch.', water: 'The fish stays in the pond.' } });
Object.assign(window.DiaryI18n.es, { decoPill: 'Decorar', decoTitle: 'Decorar la isla', decoPillNew: 'Decorar la isla: hay adornos nuevos', decoName: 'Nombre de la isla',
  decoBox: 'La caja de adornos', decoDone: 'Listo', decoUndo: 'Deshacer', decoReset: 'Restablecer', decoHint: 'Toca un adorno para ponerlo. Arrastra para moverlo.',
  decoResetAsk: '¿Dejar la isla como al principio? Los adornos vuelven a la caja, cada cosa vuelve a su sitio y el nombre vuelve a ser el del bebé.',
  decoFlip: 'Girar', decoBigger: 'Más grande', decoSmaller: 'Más pequeño', decoStore: 'Guardar en la caja', decoHome: 'Volver a su sitio', decoKeep: 'Siempre se queda en la isla. Arrástralo para moverlo.',
  decoColor: 'Color', decoTints: ['Natural', 'Lila', 'Melocotón', 'Mantequilla'], decoLeft: n => `${n} en la caja`, decoAllOut: 'Todo en la isla', decoAllOutLong: 'Ya está todo en la isla. Toca uno para guardarlo en la caja.',
  decoFull: 'Ya no hay un sitio libre para este. Mueve algo primero.',
  decoNames: { flores: 'Flores', cesto: 'Cesta', regador: 'Regadera', joaninha: 'Mariquita', borboleta: 'Mariposa', coelhinho: 'Conejito', presente: 'Regalo',
    'nuvem-chuva': 'Nube de lluvia', balao: 'Globo', passarinho: 'Pajarito', estrela: 'Estrella', papagaio: 'Cometa' },
  decoLock: { foods: n => `${n} alimentos`, days: n => `${n} días`, streak: n => `${n} días seguidos`, refusals: n => `${n} rechazos` },
  decoLockLong: { foods: (k, n) => `${k}: llega a los ${n} alimentos.`, days: (k, n) => `${k}: llega cuando haya registros en ${n} días.`,
    streak: (k, n) => `${k}: llega con registros en ${n} días seguidos.`, refusals: (k, n) => `${k}: llega después de ${n} rechazos. Hasta las nubes lloran.` },
  decoBad: { ground: 'Aquí no. Elige la hierba, el huerto o el camino.', sky: 'Este va en el cielo, encima de la isla.', air: 'Aquí no. Súbelo un poco más.',
    tree: 'Este va en un árbol. Llévalo a una rama.', water: 'El pez se queda en el lago.' } });
Object.assign(window.DiaryI18n.fr, { decoPill: 'Décorer', decoTitle: 'Décorer l’île', decoPillNew: 'Décorer l’île : nouvelles décorations', decoName: 'Nom de l’île',
  decoBox: 'La boîte à décorations', decoDone: 'Terminé', decoUndo: 'Annuler', decoReset: 'Réinitialiser', decoHint: 'Touchez une décoration pour la poser. Glissez pour la déplacer.',
  decoResetAsk: 'Remettre l’île comme au début ? Les décorations retournent dans la boîte, chaque chose reprend sa place et le nom redevient celui de bébé.',
  decoFlip: 'Retourner', decoBigger: 'Plus grand', decoSmaller: 'Plus petit', decoStore: 'Ranger dans la boîte', decoHome: 'Remettre à sa place', decoKeep: 'Reste toujours sur l’île. Glissez pour la déplacer.',
  decoColor: 'Couleur', decoTints: ['Naturel', 'Lilas', 'Pêche', 'Beurre'], decoLeft: n => `${n} dans la boîte`, decoAllOut: 'Tout sur l’île', decoAllOutLong: 'Tout est déjà sur l’île. Touchez-en une pour la ranger.',
  decoFull: 'Plus de place libre pour celle-ci. Déplacez d’abord quelque chose.',
  decoNames: { flores: 'Fleurs', cesto: 'Panier', regador: 'Arrosoir', joaninha: 'Coccinelle', borboleta: 'Papillon', coelhinho: 'Lapin', presente: 'Cadeau',
    'nuvem-chuva': 'Nuage de pluie', balao: 'Ballon', passarinho: 'Petit oiseau', estrela: 'Étoile', papagaio: 'Cerf-volant' },
  decoLock: { foods: n => `${n} aliments`, days: n => `${n} jours`, streak: n => `${n} jours d’affilée`, refusals: n => `${n} refus` },
  decoLockLong: { foods: (k, n) => `${k} : arrive à ${n} aliments.`, days: (k, n) => `${k} : arrive avec des notes sur ${n} jours.`,
    streak: (k, n) => `${k} : arrive avec des notes ${n} jours d’affilée.`, refusals: (k, n) => `${k} : arrive après ${n} refus. Même les nuages pleurent.` },
  decoBad: { ground: 'Pas ici. Choisissez l’herbe, le potager ou le chemin.', sky: 'Celle-ci va dans le ciel, au-dessus de l’île.', air: 'Pas ici. Montez-la un peu.',
    tree: 'Celui-ci va dans un arbre. Amenez-le sur une branche.', water: 'Le poisson reste dans la mare.' } });

// Zonas da ilha (protótipo): a horta (escolher os alimentos) e a casinha (o diário).
Object.assign(window.DiaryI18n.pt, { zoneBack: 'Ilha', hortaTitle: 'A horta', hortaHint: 'Toca numa planta para escolher os alimentos.', hortaFarm: 'No pomar e na quinta',
  hortaAll: 'Todos os alimentos', hortaMore: 'Mais opções', hortaSeedName: g => `${g} (semente)`, hortaOther: '+ Outro grupo', hortaGo: 'Ir à horta',
  hortaSeedLong: 'Ainda é uma semente: nasce na ilha com o primeiro alimento deste grupo.', hortaBasket: s => `No cesto: ${s}`,
  hortaSave: (n, meal) => `Guardar no ${meal.toLowerCase()}` + (n ? ` (${n})` : ''), casaTitle: 'A casinha', casaPages: 'Ver todas as páginas', casaShelf: 'Os teus dias' });
Object.assign(window.DiaryI18n.en, { zoneBack: 'Island', hortaTitle: 'The garden', hortaHint: 'Tap a plant to choose the foods.', hortaFarm: 'Orchard and farm',
  hortaAll: 'All foods', hortaMore: 'More options', hortaSeedName: g => `${g} (seed)`, hortaOther: '+ Another group', hortaGo: 'Go to the garden',
  hortaSeedLong: 'Still a seed: it grows on the island with the first food from this group.', hortaBasket: s => `In the basket: ${s}`,
  hortaSave: (n, meal) => `Save to ${meal.toLowerCase()}` + (n ? ` (${n})` : ''), casaTitle: 'The little house', casaPages: 'See all pages', casaShelf: 'Your days' });
Object.assign(window.DiaryI18n.es, { zoneBack: 'Isla', hortaTitle: 'El huerto', hortaHint: 'Toca una planta para elegir los alimentos.', hortaFarm: 'Frutales y granja',
  hortaAll: 'Todos los alimentos', hortaMore: 'Más opciones', hortaSeedName: g => `${g} (semilla)`, hortaOther: '+ Otro grupo', hortaGo: 'Ir al huerto',
  hortaSeedLong: 'Aún es una semilla: nace en la isla con el primer alimento de este grupo.', hortaBasket: s => `En la cesta: ${s}`,
  hortaSave: (n, meal) => `Guardar: ${meal.toLowerCase()}` + (n ? ` (${n})` : ''), casaTitle: 'La casita', casaPages: 'Ver todas las páginas', casaShelf: 'Tus días' });
Object.assign(window.DiaryI18n.fr, { zoneBack: 'Île', hortaTitle: 'Le potager', hortaHint: 'Touchez une plante pour choisir les aliments.', hortaFarm: 'Verger et ferme',
  hortaAll: 'Tous les aliments', hortaMore: 'Plus d’options', hortaSeedName: g => `${g} (graine)`, hortaOther: '+ Autre groupe', hortaGo: 'Aller au potager',
  hortaSeedLong: 'Encore une graine : elle pousse sur l’île avec le premier aliment de ce groupe.', hortaBasket: s => `Dans le panier : ${s}`,
  hortaSave: (n, meal) => `Enregistrer au ${meal.toLowerCase()}` + (n ? ` (${n})` : ''), casaTitle: 'La maisonnette', casaPages: 'Voir toutes les pages', casaShelf: 'Vos journées' });

// O mundo grande: as placas de madeira das tabuletas do mapa e o monte (desabafar, com a pedra atirada ao lago, que não se guarda).
Object.assign(window.DiaryI18n.pt, { signs: { horta: ['Horta', 'adicionar alimentos'], casa: ['Casinha', 'memórias e diário'], monte: ['Monte', 'desabafar'],
    cozinha: ['Cozinha', 'receitas'], arvore: ['Árvore dos marcos', 'os marcos do bebé'], mercado: ['Mercadinho', 'sugestões da loja'] },
  monteTitle: 'O monte', monteLead: 'Senta-te aqui um bocadinho. Podes escrever o que te pesa e deixá-lo ir.', monteTalk: 'Falar com a nuvem',
  stoneTitle: 'Atirar uma pedra ao lago', stonePlaceholder: 'Escreve o que te pesa…', stoneGo: 'Deixar ir', stoneFine: 'Não fica guardado em lado nenhum.',
  stoneGone: 'Foi-se. O lago fica com ela.', stoneHelp: 'Isso é mesmo pesado e não tens de o carregar sozinha. Liga já a alguém que te possa ajudar.',
  helpSns: 'Ligar SNS 24', help112: 'Ligar 112' });
Object.assign(window.DiaryI18n.en, { signs: { horta: ['Garden', 'add foods'], casa: ['Little house', 'memories and diary'], monte: ['Hill', 'let it out'],
    cozinha: ['Kitchen', 'recipes'], arvore: ['Milestone tree', 'baby’s milestones'], mercado: ['Little market', 'shop ideas'] },
  monteTitle: 'The hill', monteLead: 'Sit here for a little while. You can write what weighs on you and let it go.', monteTalk: 'Talk to the cloud',
  stoneTitle: 'Throw a stone into the lake', stonePlaceholder: 'Write what weighs on you…', stoneGo: 'Let it go', stoneFine: 'It isn’t saved anywhere.',
  stoneGone: 'Gone. The lake keeps it.', stoneHelp: 'That sounds really heavy, and you don’t have to carry it alone. Please call someone who can help right now.',
  helpSns: 'Call SNS 24 (Portugal)', help112: 'Call 112' });
Object.assign(window.DiaryI18n.es, { signs: { horta: ['Huerto', 'añadir alimentos'], casa: ['Casita', 'recuerdos y diario'], monte: ['Colina', 'desahogarse'],
    cozinha: ['Cocina', 'recetas'], arvore: ['Árbol de los hitos', 'los hitos del bebé'], mercado: ['Mercadillo', 'ideas de la tienda'] },
  monteTitle: 'La colina', monteLead: 'Siéntate aquí un ratito. Puedes escribir lo que te pesa y dejarlo ir.', monteTalk: 'Hablar con la nube',
  stoneTitle: 'Tirar una piedra al lago', stonePlaceholder: 'Escribe lo que te pesa…', stoneGo: 'Dejar ir', stoneFine: 'No se guarda en ningún sitio.',
  stoneGone: 'Se fue. El lago se la queda.', stoneHelp: 'Eso es muy pesado y no tienes que cargarlo sola. Llama ahora a alguien que pueda ayudarte.',
  helpSns: 'Llamar al SNS 24 (Portugal)', help112: 'Llamar al 112' });
Object.assign(window.DiaryI18n.fr, { signs: { horta: ['Potager', 'ajouter des aliments'], casa: ['Maisonnette', 'souvenirs et journal'], monte: ['Colline', 'se confier'],
    cozinha: ['Cuisine', 'recettes'], arvore: ['Arbre des étapes', 'les étapes de bébé'], mercado: ['Petit marché', 'idées de la boutique'] },
  monteTitle: 'La colline', monteLead: 'Asseyez-vous ici un moment. Vous pouvez écrire ce qui vous pèse et le laisser partir.', monteTalk: 'Parler au nuage',
  stoneTitle: 'Jeter une pierre dans le lac', stonePlaceholder: 'Écrivez ce qui vous pèse…', stoneGo: 'Laisser partir', stoneFine: 'Rien n’est enregistré nulle part.',
  stoneGone: 'C’est parti. Le lac la garde.', stoneHelp: 'Cela semble vraiment lourd, et vous n’avez pas à le porter seule. Appelez tout de suite quelqu’un qui peut vous aider.',
  helpSns: 'Appeler le SNS 24 (Portugal)', help112: 'Appeler le 112' });
// Música de fundo (o «♪» do topo do «Hoje» e o interruptor das Definições).
Object.assign(window.DiaryI18n.pt, { musicTitle: 'Música de fundo', musicLabel: 'Tocar música calma enquanto a app está aberta',
  musicNote: 'Baixa sozinha quando a nuvem fala e cala-se enquanto o microfone ouve. Fica desligada até a ligares.' });
Object.assign(window.DiaryI18n.en, { musicTitle: 'Background music', musicLabel: 'Play calm music while the app is open',
  musicNote: 'It turns itself down for voices and goes quiet while the microphone is listening. It stays off until you turn it on.' });
Object.assign(window.DiaryI18n.es, { musicTitle: 'Música de fondo', musicLabel: 'Poner música tranquila mientras la app está abierta',
  musicNote: 'Baja sola cuando hay una voz y se calla mientras el micrófono escucha. Está apagada hasta que la enciendas.' });
Object.assign(window.DiaryI18n.fr, { musicTitle: 'Musique de fond', musicLabel: 'Jouer une musique douce quand l’app est ouverte',
  musicNote: 'Elle baisse toute seule pour les voix et se tait quand le micro écoute. Elle reste coupée tant que vous ne l’activez pas.' });
// As ilhas pequenas à volta da ilha grande: a cozinha (receitas), a árvore dos marcos e o mercadinho (sugestões da loja).
Object.assign(window.DiaryI18n.pt, { cozinhaTitle: 'A cozinha', cozinhaLead: 'Receitas para esta fase', cozinhaAll: 'Ver todas as receitas',
  arvoreTitle: 'A árvore dos marcos', arvoreAt: m => `${m} alimentos`, arvoreSoon: (m, k) => k === 1 ? `Falta 1 alimento para chegar aos ${m}.` : `Faltam ${k} alimentos para chegar aos ${m}.`,
  arvoreProgress: 'Ver o progresso', mercadoTitle: 'O mercadinho', mercadoNone: 'Por agora não há sugestões para mostrar aqui.' });
Object.assign(window.DiaryI18n.en, { cozinhaTitle: 'The kitchen', cozinhaLead: 'Recipes for this stage', cozinhaAll: 'See all recipes',
  arvoreTitle: 'The milestone tree', arvoreAt: m => `${m} foods`, arvoreSoon: (m, k) => k === 1 ? `1 more food to reach ${m}.` : `${k} more foods to reach ${m}.`,
  arvoreProgress: 'See progress', mercadoTitle: 'The little market', mercadoNone: 'No suggestions to show here for now.' });
Object.assign(window.DiaryI18n.es, { cozinhaTitle: 'La cocina', cozinhaLead: 'Recetas para esta etapa', cozinhaAll: 'Ver todas las recetas',
  arvoreTitle: 'El árbol de los hitos', arvoreAt: m => `${m} alimentos`, arvoreSoon: (m, k) => k === 1 ? `Falta 1 alimento para llegar a ${m}.` : `Faltan ${k} alimentos para llegar a ${m}.`,
  arvoreProgress: 'Ver el progreso', mercadoTitle: 'El mercadillo', mercadoNone: 'Por ahora no hay sugerencias para mostrar aquí.' });
Object.assign(window.DiaryI18n.fr, { cozinhaTitle: 'La cuisine', cozinhaLead: 'Recettes pour cette étape', cozinhaAll: 'Voir toutes les recettes',
  arvoreTitle: 'L’arbre des étapes', arvoreAt: m => `${m} aliments`, arvoreSoon: (m, k) => k === 1 ? `Encore 1 aliment pour arriver à ${m}.` : `Encore ${k} aliments pour arriver à ${m}.`,
  arvoreProgress: 'Voir les progrès', mercadoTitle: 'Le petit marché', mercadoNone: 'Pas de suggestions à montrer ici pour l’instant.' });
// O caderno da nuvem (só em português, como a nuvem): o que ela guarda da mãe, para ver, corrigir e esquecer.
Object.assign(window.DiaryI18n.pt, {
  nvCdTitle: 'O caderno da nuvem', nvCdSettings: 'A nuvem', nvCdLead: 'Vê, corrige ou apaga o que a nuvem guarda de ti.',
  nvCdRemember: 'A nuvem pode lembrar-se de mim', nvCdRememberOn: 'Lembra-se de como estavas e dos dias em que falaram, para perguntar por ti.',
  nvCdRememberOff: 'Não guarda nada de novo e não fala do que se passou noutros dias.',
  nvCdName: 'O meu nome', nvCdNameIs: n => `Chamas-me ${n}.`, nvCdNameNone: 'Ainda não me deste um nome.',
  nvCdMoods: 'Como andaste', nvCdMoodsNone: 'Ainda não me contaste como andas.', nvCdTalkedDay: 'Falámos um bocadinho.',
  nvCdFoods: 'O que o bebé recusou', nvCdFoodsNote: 'Fica no diário do bebé. Aqui só escolhes se eu falo disso.', nvCdFoodsNone: 'Nada de que me lembre.',
  nvCdDays: 'Desde quando falamos', nvCdMet: d => `Conhecemo-nos a ${d}.`, nvCdTalked: n => n === 1 ? 'Falámos 1 dia no último mês.' : `Falámos ${n} dias no último mês.`,
  nvCdStreak: n => `${n} dias seguidos.`, nvCdDaysNone: 'Ainda estamos a conhecer-nos.',
  nvCdNotes: 'As minhas notas (teste com IA)', nvCdNotesNote: 'O que guardei das conversas com IA.',
  nvCdToday: 'Hoje', nvCdYesterday: 'Ontem', nvCdFix: 'Corrigir', nvCdForget: 'Esquecer', nvCdSave: 'Guardar',
  nvCdAll: 'Esquecer tudo', nvCdAllAsk: 'Apagar tudo o que a nuvem guarda de ti? O diário do bebé fica como está.', nvCdAllYes: 'Sim, esquecer tudo',
  nvCdPrivacy: 'Tudo isto fica só neste telemóvel, não vai para nenhum servidor. Se apagares os dados da app, também se apaga.'
});
