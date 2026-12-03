import type { AppLocale } from "@/types/bouhout";

export interface Dictionary {
  appName: string;
  freeBadge: string;
  freeTagline: string;
  nav: {
    create: string;
    dashboard: string;
    archive: string;
    research: string;
    cvs: string;
    presentations: string;
    adminDocs: string;
    settings: string;
    help: string;
  };
  topbar: {
    unlimited: string;
    language: string;
    toggleTheme: string;
  };
  dashboard: {
    greeting: string;
    subtitle: string;
    createPaper: string;
    createPaperDesc: string;
    createCV: string;
    createCVDesc: string;
    createDeck: string;
    createDeckDesc: string;
    createAdmin: string;
    createAdminDesc: string;
    freeLabel: string;
    statsTotal: string;
    statsPapers: string;
    statsCvs: string;
    statsDecks: string;
    recentTitle: string;
    searchPlaceholder: string;
    allTypes: string;
    open: string;
    duplicate: string;
    delete: string;
    emptyTitle: string;
    emptySubtitle: string;
  };
  wizard: {
    pageTitle: string;
    pageSubtitle: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    researchTitle: string;
    researchTitlePlaceholder: string;
    fieldLabel: string;
    fieldPlaceholder: string;
    outputLang: string;
    researchType: string;
    standardTitle: string;
    standardDesc: string;
    indepthTitle: string;
    indepthDesc: string;
    citationStyle: string;
    apaStyle: string;
    tradStyle: string;
    costFree: string;
    costNote: string;
    coverPreview: string;
    university: string;
    customUniversity: string;
    faculty: string;
    department: string;
    course: string;
    supervisor: string;
    students: string;
    addStudent: string;
    academicYear: string;
    ministryHeader: string;
    autoGeneratePlan: string;
    addSection: string;
    regeneratePlan: string;
    approveAndGenerate: string;
    back: string;
    next: string;
    page1Cover: string;
    page2Plan: string;
    generating: string;
  };
  editor: {
    deckTitle: string;
    researchPaper: string;
    edit: string;
    preview: string;
    turnIntoPresentation: string;
    exportBtn: string;
    exportPdf: string;
    exportWord: string;
    saveFinish: string;
    saved: string;
    contents: string;
    regenerateSection: string;
    regenerating: string;
  };
}

export const DICTIONARIES: Record<AppLocale, Dictionary> = {
  ar: {
    appName: "bouhouth dz",
    freeBadge: "مجاني 100% · بلا حدود",
    freeTagline: "جميع المزايا مفتوحة مجاناً دون أرصدة أو اشتراك",
    nav: {
      create: "إنشاء بحث",
      dashboard: "لوحة التحكم",
      archive: "الأرشيف",
      research: "البحوث الجامعية",
      cvs: "السير الذاتية",
      presentations: "العروض التقديمية",
      adminDocs: "الوثائق الإدارية",
      settings: "الإعدادات",
      help: "دليل الاستخدام",
    },
    topbar: {
      unlimited: "مجاني غير محدود · 0 دج",
      language: "اللغة",
      toggleTheme: "تبديل المظهر",
    },
    dashboard: {
      greeting: "مساحة عملك الأكاديمية المجانية",
      subtitle:
        "أنشئ بحوثاً جامعية منسّقة، سيراً ذاتية احترافية، عروضاً تقديمية، ووثائق إدارية مع تصدير فوري بصيغ Word وPowerPoint وPDF.",
      createPaper: "بحث جامعي جديد",
      createPaperDesc:
        "غلاف جامعي جزائري، خطة مباحث ومطالب، متن أكاديمي ومراجع APA أو تقليدية.",
      createCV: "سيرة ذاتية احترافية",
      createCVDesc:
        "تصميم أنيق متوافق مع أنظمة الفرز، قابل للتعديل والتصدير إلى PDF وWord.",
      createDeck: "عرض تقديمي (PPTX)",
      createDeckDesc:
        "حوّل بحثك الجاهز إلى شرائح منظّمة أو أنشئ عرضاً جديداً وصدّره لـ PowerPoint.",
      createAdmin: "الوثائق الإدارية",
      createAdminDesc:
        "طلبات خطية، طلبات تربص ميداني، تقارير، ورسائل تحفيزية جاهزة للطباعة.",
      freeLabel: "مجاني",
      statsTotal: "إجمالي المستندات",
      statsPapers: "البحوث الجامعية",
      statsCvs: "السير الذاتية",
      statsDecks: "العروض التقديمية",
      recentTitle: "مستنداتك المحفوظة",
      searchPlaceholder: "ابحث في العناوين أو الجامعات...",
      allTypes: "الكل",
      open: "فتح",
      duplicate: "نسخ",
      delete: "حذف",
      emptyTitle: "لا توجد مستندات مطابقة",
      emptySubtitle: "ابدأ بإنشاء بحث جديد أو سيرة ذاتية من البطاقات أعلاه.",
    },
    wizard: {
      pageTitle: "إنشاء بحث جامعي",
      pageSubtitle: "املأ بيانات الغلاف والخطة، وسيتكفّل المحرّر بالباقي مجاناً.",
      step1: "الموضوع",
      step2: "صفحة الغلاف",
      step3: "خطة البحث",
      step4: "المراجعة",
      researchTitle: "عنوان البحث",
      researchTitlePlaceholder: "مثال: أثر السياسة النقدية على استقرار سعر الصرف في الجزائر",
      fieldLabel: "التخصص / المجال المعرفي",
      fieldPlaceholder: "مثال: العلوم الاقتصادية / الحقوق / الإعلام الآلي",
      outputLang: "لغة البحث",
      researchType: "حجم البحث",
      standardTitle: "بحث قياسي",
      standardDesc: "10–12 صفحة · مبحثان",
      indepthTitle: "بحث معمّق",
      indepthDesc: "12–20 صفحة · 3 مباحث",
      citationStyle: "نظام التوثيق والمراجع",
      apaStyle: "نظام APA الحديث",
      tradStyle: "الطريقة التقليدية",
      costFree: "التكلفة: مجاني (0 دج)",
      costNote: "نسخة مجانية مخصصة لك — لا يوجد خصم أرصدة.",
      coverPreview: "معاينة الغلاف",
      university: "الجامعة / المركز الجامعي",
      customUniversity: "اسم الجامعة المخصصة",
      faculty: "الكلية / المعهد",
      department: "القسم",
      course: "المقياس / المادة",
      supervisor: "الأستاذ المشرف",
      students: "إعداد الطلبة",
      addStudent: "إضافة طالب",
      academicYear: "السنة الجامعية",
      ministryHeader: "إظهار ترويسة وزارة التعليم العالي والبحث العلمي",
      autoGeneratePlan: "توليد خطة مقترحة",
      addSection: "إضافة عنصر للخطة",
      regeneratePlan: "إعادة توليد الخطة",
      approveAndGenerate: "اعتماد الخطة وتوليد البحث",
      back: "السابق",
      next: "التالي",
      page1Cover: "الصفحة 1 · الغلاف",
      page2Plan: "الصفحة 2 · خطة البحث",
      generating: "جاري توليد الفصول والمراجع...",
    },
    editor: {
      researchPaper: "بحث جامعي",
      deckTitle: "عنوان العرض",
      edit: "تحرير",
      preview: "معاينة A4",
      turnIntoPresentation: "تحويل إلى عرض تقديمي",
      exportBtn: "تصدير",
      exportPdf: "طباعة / حفظ PDF",
      exportWord: "تنزيل Word (.docx)",
      saveFinish: "حفظ وإنهاء",
      saved: "تم الحفظ",
      contents: "فهرس المحتويات",
      regenerateSection: "إعادة صياغة القسم",
      regenerating: "جاري الصياغة...",
    },
  },
  en: {
    appName: "bouhouth dz",
    freeBadge: "100% Free · Unlimited",
    freeTagline: "All academic tools unlocked free with zero credits",
    nav: {
      create: "Create",
      dashboard: "Dashboard",
      archive: "Archive",
      research: "Research",
      cvs: "CVs",
      presentations: "Presentations",
      adminDocs: "Admin Docs",
      settings: "Settings",
      help: "Get help",
    },
    topbar: {
      unlimited: "Free Unlimited · 0 DZD",
      language: "Language",
      toggleTheme: "Toggle theme",
    },
    dashboard: {
      greeting: "Your free academic workspace",
      subtitle:
        "Create formatted university research papers, recruiter-ready CVs, PowerPoint decks, and official letters with instant PDF, Word, and PPTX export.",
      createPaper: "Research paper",
      createPaperDesc:
        "Algerian university cover page, numbered outline, academic chapters, and APA or traditional citations.",
      createCV: "CV builder",
      createCVDesc:
        "Clean ATS-friendly layout built from your details with instant PDF & Word export.",
      createDeck: "Presentations",
      createDeckDesc:
        "Convert a finished research paper into slides or build a new deck exported to PowerPoint.",
      createAdmin: "Administrative docs",
      createAdminDesc:
        "Structured internship requests, formal letters, and academic templates ready to print.",
      freeLabel: "FREE",
      statsTotal: "Total documents",
      statsPapers: "Research papers",
      statsCvs: "CVs",
      statsDecks: "Presentations",
      recentTitle: "Your saved documents",
      searchPlaceholder: "Search titles or universities...",
      allTypes: "All",
      open: "Open",
      duplicate: "Duplicate",
      delete: "Delete",
      emptyTitle: "No matching documents",
      emptySubtitle: "Start by creating a research paper, CV, or presentation above.",
    },
    wizard: {
      pageTitle: "Create research",
      pageSubtitle: "Fill in the cover page and plan. bouhouth dz handles the rest.",
      step1: "Subject",
      step2: "Cover page",
      step3: "Plan",
      step4: "Review",
      researchTitle: "Research title",
      researchTitlePlaceholder: "e.g. Monetary policy and exchange rate stability in Algeria",
      fieldLabel: "Field / Specialty",
      fieldPlaceholder: "e.g. Economics / Law / Computer Science",
      outputLang: "Output language",
      researchType: "Research type",
      standardTitle: "Standard",
      standardDesc: "10–12 pages · 2 chapters",
      indepthTitle: "In-depth",
      indepthDesc: "12–20 pages · 3 chapters",
      citationStyle: "Citation style",
      apaStyle: "APA Style",
      tradStyle: "Traditional Style",
      costFree: "Cost: 0 DZD (Free)",
      costNote: "100% free personal edition — no credits ever charged.",
      coverPreview: "Cover preview",
      university: "University",
      customUniversity: "Custom university name",
      faculty: "Faculty / Institute",
      department: "Department",
      course: "Course / Module",
      supervisor: "Supervisor",
      students: "Students",
      addStudent: "Add student",
      academicYear: "Academic year",
      ministryHeader: "Include Algerian Ministry of Higher Education header",
      autoGeneratePlan: "Auto-generate plan",
      addSection: "Add outline item",
      regeneratePlan: "Regenerate plan",
      approveAndGenerate: "Approve & generate",
      back: "Back",
      next: "Next",
      page1Cover: "Page 1 · Cover",
      page2Plan: "Page 2 · Plan",
      generating: "Generating academic chapters & references...",
    },
    editor: {
      researchPaper: "Research paper",
      deckTitle: "Presentation title",
      edit: "Edit",
      preview: "Preview",
      turnIntoPresentation: "Turn into a presentation",
      exportBtn: "Export",
      exportPdf: "Print / Save PDF",
      exportWord: "Download Word (.docx)",
      saveFinish: "Save & finish",
      saved: "Saved",
      contents: "Contents",
      regenerateSection: "Regenerate section",
      regenerating: "Regenerating...",
    },
  },
  fr: {
    appName: "bouhouth dz",
    freeBadge: "100% Gratuit · Illimité",
    freeTagline: "Tous les outils académiques gratuits sans crédits",
    nav: {
      create: "Créer",
      dashboard: "Tableau de bord",
      archive: "Archives",
      research: "Mémoires",
      cvs: "CV",
      presentations: "Présentations",
      adminDocs: "Documents admin",
      settings: "Paramètres",
      help: "Aide",
    },
    topbar: {
      unlimited: "Gratuit Illimité · 0 DZD",
      language: "Langue",
      toggleTheme: "Changer le thème",
    },
    dashboard: {
      greeting: "Votre espace académique gratuit",
      subtitle:
        "Rédigez des recherches universitaires structurées, des CV professionnels, des présentations PowerPoint et des lettres officielles avec export PDF, Word et PPTX.",
      createPaper: "Recherche universitaire",
      createPaperDesc:
        "Page de garde universitaire algérienne, plan structuré, chapitres et références APA ou classiques.",
      createCV: "Créateur de CV",
      createCVDesc:
        "Mise en page épurée compatible ATS avec export instantané PDF et Word.",
      createDeck: "Présentations",
      createDeckDesc:
        "Transformez une recherche en diapositives ou créez un nouveau diaporama PowerPoint.",
      createAdmin: "Documents administratifs",
      createAdminDesc:
        "Demandes de stage, lettres manuscrites et modèles officiels prêts à imprimer.",
      freeLabel: "GRATUIT",
      statsTotal: "Total documents",
      statsPapers: "Recherches",
      statsCvs: "CV",
      statsDecks: "Présentations",
      recentTitle: "Vos documents enregistrés",
      searchPlaceholder: "Rechercher un titre ou une université...",
      allTypes: "Tous",
      open: "Ouvrir",
      duplicate: "Dupliquer",
      delete: "Supprimer",
      emptyTitle: "Aucun document trouvé",
      emptySubtitle: "Commencez par créer une recherche, un CV ou une présentation ci-dessus.",
    },
    wizard: {
      pageTitle: "Nouvelle recherche",
      pageSubtitle: "Remplissez la page de garde et le plan. bouhouth dz s'occupe du reste.",
      step1: "Sujet",
      step2: "Page de garde",
      step3: "Plan",
      step4: "Révision",
      researchTitle: "Titre de la recherche",
      researchTitlePlaceholder: "ex. Impact de la politique monétaire en Algérie",
      fieldLabel: "Domaine / Spécialité",
      fieldPlaceholder: "ex. Sciences Économiques / Droit / Informatique",
      outputLang: "Langue du document",
      researchType: "Format",
      standardTitle: "Standard",
      standardDesc: "10–12 pages · 2 chapitres",
      indepthTitle: "Approfondi",
      indepthDesc: "12–20 pages · 3 chapitres",
      citationStyle: "Style de citations",
      apaStyle: "Style APA",
      tradStyle: "Style classique",
      costFree: "Coût : 0 DZD (Gratuit)",
      costNote: "Édition personnelle 100% gratuite — aucun crédit requis.",
      coverPreview: "Aperçu de garde",
      university: "Université",
      customUniversity: "Nom de l'université",
      faculty: "Faculté / Institut",
      department: "Département",
      course: "Module / Matière",
      supervisor: "Encadrant",
      students: "Étudiants",
      addStudent: "Ajouter un étudiant",
      academicYear: "Année universitaire",
      ministryHeader: "Afficher l'en-tête du Ministère de l'Enseignement Supérieur",
      autoGeneratePlan: "Générer un plan",
      addSection: "Ajouter une section",
      regeneratePlan: "Régénérer le plan",
      approveAndGenerate: "Approuver et générer",
      back: "Retour",
      next: "Suivant",
      page1Cover: "Page 1 · Garde",
      page2Plan: "Page 2 · Plan",
      generating: "Génération des chapitres et références...",
    },
    editor: {
      researchPaper: "Recherche universitaire",
      deckTitle: "Titre de la présentation",
      edit: "Éditer",
      preview: "Aperçu A4",
      turnIntoPresentation: "Convertir en présentation",
      exportBtn: "Exporter",
      exportPdf: "Imprimer / PDF",
      exportWord: "Télécharger Word (.docx)",
      saveFinish: "Enregistrer",
      saved: "Enregistré",
      contents: "Sommaire",
      regenerateSection: "Régénérer la section",
      regenerating: "Régénération...",
    },
  },
};
