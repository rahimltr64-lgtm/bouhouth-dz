import { getUniversityById } from "@/data/universities";
import type {
  AdminDocument,
  AdminTemplateKey,
  AppLocale,
  PresentationDocument,
  ResearchDepth,
  ResearchDocument,
  ResearchSection,
  SlideItem,
} from "@/types/bouhout";

let seq = 0;

/** Collision-free id: time + random + counter, so ids never clash with saved documents. */
export function uid(prefix = "doc"): string {
  seq += 1;
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 10)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${Date.now().toString(36)}${rand}${seq}`;
}

export function generateResearchPlan(params: {
  title: string;
  field: string;
  language: AppLocale;
  depth: ResearchDepth;
}): ResearchSection[] {
  const { title, field, language, depth } = params;
  const cleanTitle = title.trim() || (language === "ar" ? "الموضوع الأكاديمي" : "Academic Topic");
  const cleanField = field.trim() || (language === "ar" ? "التخصص الجامعي" : "Academic Field");
  const isInDepth = depth === "indepth";

  if (language === "ar") {
    const sections: ResearchSection[] = [
      {
        id: uid("sec"),
        title: `مقدمة: الإطار العام والإشكالية حول ${cleanTitle}`,
        kind: "intro",
        level: 1,
        targetPages: 1,
        content: "",
      },
      {
        id: uid("sec"),
        title: `المبحث الأول: التأصيل النظري والمفاهيمي حول ${cleanTitle}`,
        kind: "chapter",
        level: 1,
        targetPages: 1,
        content: "",
      },
      {
        id: uid("sec"),
        title: `المطلب الأول: المفهوم والأسس النظرية في مجال ${cleanField}`,
        kind: "sub",
        level: 2,
        targetPages: 2,
        content: "",
      },
      {
        id: uid("sec"),
        title: "المطلب الثاني: التطور التاريخي والمرجعية العلمية للموضوع",
        kind: "sub",
        level: 2,
        targetPages: 2,
        content: "",
      },
      {
        id: uid("sec"),
        title: "المطلب الثالث: المعايير والمقاربات المنهجية المعتمدة",
        kind: "sub",
        level: 2,
        targetPages: 1,
        content: "",
      },
      {
        id: uid("sec"),
        title: `المبحث الثاني: الدراسة التحليلية والتطبيقية لواقع ${cleanTitle}`,
        kind: "chapter",
        level: 1,
        targetPages: 1,
        content: "",
      },
      {
        id: uid("sec"),
        title: "المطلب الأول: تشخيص الواقع الراهن ومؤشرات الأداء في البيئة الجزائرية",
        kind: "sub",
        level: 2,
        targetPages: 2,
        content: "",
      },
      {
        id: uid("sec"),
        title: "المطلب الثاني: التحديات والمعوقات الأساسية وسبل معالجتها",
        kind: "sub",
        level: 2,
        targetPages: 2,
        content: "",
      },
      {
        id: uid("sec"),
        title: "المطلب الثالث: تقييم النتائج واستشراف الآفاق المستقبلية",
        kind: "sub",
        level: 2,
        targetPages: 1,
        content: "",
      },
    ];

    if (isInDepth) {
      sections.push(
        {
          id: uid("sec"),
          title: `المبحث الثالث: الدراسة المقارنة والتوصيات الاستراتيجية`,
          kind: "chapter",
          level: 1,
          targetPages: 1,
          content: "",
        },
        {
          id: uid("sec"),
          title: "المطلب الأول: تجارب دولية رائدة وإمكانية تكييفها محلياً",
          kind: "sub",
          level: 2,
          targetPages: 2,
          content: "",
        },
        {
          id: uid("sec"),
          title: "المطلب الثاني: مقترحات عملية لتعزيز الكفاءة والاستدامة",
          kind: "sub",
          level: 2,
          targetPages: 2,
          content: "",
        }
      );
    }

    sections.push({
      id: uid("sec"),
      title: "خاتمة: خلاصة النتائج واختبار الفرضيات",
      kind: "conclusion",
      level: 1,
      targetPages: 1,
      content: "",
    });
    return sections;
  }

  if (language === "fr") {
    const sections: ResearchSection[] = [
      {
        id: uid("sec"),
        title: `Introduction : Problématique et cadre général — ${cleanTitle}`,
        kind: "intro",
        level: 1,
        targetPages: 1,
        content: "",
      },
      {
        id: uid("sec"),
        title: `Chapitre I : Fondements théoriques et conceptuels`,
        kind: "chapter",
        level: 1,
        targetPages: 1,
        content: "",
      },
      {
        id: uid("sec"),
        title: `1.1 Définitions et notions clés en ${cleanField}`,
        kind: "sub",
        level: 2,
        targetPages: 2,
        content: "",
      },
      {
        id: uid("sec"),
        title: "1.2 Évolution académique et cadre méthodologique",
        kind: "sub",
        level: 2,
        targetPages: 2,
        content: "",
      },
      {
        id: uid("sec"),
        title: `Chapitre II : Analyse empirique et étude de terrain`,
        kind: "chapter",
        level: 1,
        targetPages: 1,
        content: "",
      },
      {
        id: uid("sec"),
        title: "2.1 Diagnostic de la situation actuelle en Algérie",
        kind: "sub",
        level: 2,
        targetPages: 2,
        content: "",
      },
      {
        id: uid("sec"),
        title: "2.2 Défis, limites observées et leviers d'amélioration",
        kind: "sub",
        level: 2,
        targetPages: 2,
        content: "",
      },
    ];
    if (isInDepth) {
      sections.push(
        {
          id: uid("sec"),
          title: "Chapitre III : Approche comparative et recommandations",
          kind: "chapter",
          level: 1,
          targetPages: 1,
          content: "",
        },
        {
          id: uid("sec"),
          title: "3.1 Benchmarks internationaux et applicabilité locale",
          kind: "sub",
          level: 2,
          targetPages: 3,
          content: "",
        }
      );
    }
    sections.push({
      id: uid("sec"),
      title: "Conclusion générale et perspectives",
      kind: "conclusion",
      level: 1,
      targetPages: 1,
      content: "",
    });
    return sections;
  }

  // English
  const sections: ResearchSection[] = [
    {
      id: uid("sec"),
      title: `Introduction: Background, Problem Statement & Research Questions`,
      kind: "intro",
      level: 1,
      targetPages: 1,
      content: "",
    },
    {
      id: uid("sec"),
      title: `Chapter 1: Theoretical & Conceptual Framework of ${cleanTitle}`,
      kind: "chapter",
      level: 1,
      targetPages: 1,
      content: "",
    },
    {
      id: uid("sec"),
      title: `1.1 Core Definitions and Literature Foundations in ${cleanField}`,
      kind: "sub",
      level: 2,
      targetPages: 2,
      content: "",
    },
    {
      id: uid("sec"),
      title: "1.2 Historical Evolution and Methodological Approaches",
      kind: "sub",
      level: 2,
      targetPages: 2,
      content: "",
    },
    {
      id: uid("sec"),
      title: `Chapter 2: Empirical Analysis & Algerian Case Context`,
      kind: "chapter",
      level: 1,
      targetPages: 1,
      content: "",
    },
    {
      id: uid("sec"),
      title: "2.1 Current Landscape, Institutional Indicators & Key Drivers",
      kind: "sub",
      level: 2,
      targetPages: 2,
      content: "",
    },
    {
      id: uid("sec"),
      title: "2.2 Structural Challenges, Trade-offs & Policy Implications",
      kind: "sub",
      level: 2,
      targetPages: 2,
      content: "",
    },
  ];
  if (isInDepth) {
    sections.push(
      {
        id: uid("sec"),
        title: "Chapter 3: Comparative Analysis & Strategic Recommendations",
        kind: "chapter",
        level: 1,
        targetPages: 1,
        content: "",
      },
      {
        id: uid("sec"),
        title: "3.1 International Benchmarks & Local Adaptation",
        kind: "sub",
        level: 2,
        targetPages: 2,
        content: "",
      },
      {
        id: uid("sec"),
        title: "3.2 Actionable Framework for Future Implementation",
        kind: "sub",
        level: 2,
        targetPages: 2,
        content: "",
      }
    );
  }
  sections.push({
    id: uid("sec"),
    title: "Conclusion & Future Research Directions",
    kind: "conclusion",
    level: 1,
    targetPages: 1,
    content: "",
  });
  return sections;
}

export function convertResearchToPresentation(doc: ResearchDocument): PresentationDocument {
  const uni = getUniversityById(doc.universityId);
  const uniName = doc.universityId === "custom" ? doc.customUniversity : uni[doc.language];
  const slides: SlideItem[] = [
    {
      id: uid("slide"),
      layout: "title",
      title: doc.title,
      subtitle: `${uniName}${doc.faculty ? ` · ${doc.faculty}` : ""}`,
      bullets: [
        `${doc.students.filter(Boolean).join("، ") || "الطالب الباحث"}`,
        doc.supervisor ? `${doc.language === "ar" ? "إشراف:" : "Supervisor:"} ${doc.supervisor}` : doc.academicYear,
      ],
    },
  ];

  const planBullets = doc.sections
    .filter((s) => s.level === 1)
    .map((s) => s.title);

  slides.push({
    id: uid("slide"),
    layout: "bullets",
    title: doc.language === "ar" ? "خطة العرض والبحث" : doc.language === "fr" ? "Plan de l'exposé" : "Presentation Outline",
    bullets: planBullets.slice(0, 6),
  });

  for (const sec of doc.sections) {
    if (sec.kind === "chapter" && !sec.content.trim()) continue;
    const sentences = sec.content
      .split(/[.!؟\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 20)
      .slice(0, 4);
    slides.push({
      id: uid("slide"),
      layout: "bullets",
      title: sec.title,
      bullets:
        sentences.length > 0
          ? sentences
          : [
              doc.language === "ar"
                ? `عرض المحور الأساسي: ${sec.title}`
                : `Key analysis points for ${sec.title}`,
            ],
    });
  }

  slides.push({
    id: uid("slide"),
    layout: "bullets",
    title: doc.language === "ar" ? "قائمة المصادر والمراجع" : doc.language === "fr" ? "Références" : "References",
    bullets: doc.references.slice(0, 5),
  });

  const now = new Date().toISOString();
  return {
    id: uid("deck"),
    type: "presentation",
    title: doc.title,
    language: doc.language,
    sourceResearchId: doc.id,
    theme: "bouhout-navy",
    author: doc.students.filter(Boolean).join(", ") || "Student Researcher",
    university: uniName,
    slides,
    createdAt: now,
    updatedAt: now,
  };
}

export function createAdminTemplate(
  templateKey: AdminTemplateKey,
  language: AppLocale,
  senderName = ""
): Omit<AdminDocument, "id" | "createdAt" | "updatedAt"> {
  const today = new Date().toISOString().slice(0, 10);
  if (language === "ar") {
    const map: Record<AdminTemplateKey, { title: string; recipient: string; subject: string; body: string[]; attachments: string[] }> = {
      "handwritten-request": {
        title: "طلب خطي عام",
        recipient: "السيد عميد الكلية / رئيس القسم",
        subject: "طلب خطي بخصوص تسوية وضعية بيداغوجية",
        body: [
          "لي عظيم الشرف أن أتقدم إلى سيادتكم المحترمة بهذا الطلب الخطي، راجياً منكم التكرم بالموافقة على دراسة طلبي والمتعلق بتسوية وضعيتي البيداغوجية للسنة الجامعية الجارية.",
          "أحيطكم علماً بأنني طالب مسجل بانتظام في الكلية، وقد استوفيت جميع الشروط الإدارية المطلوبة، وأرفق لكم في هذا الملف كافة الوثائق الثبوتية اللازمة.",
          "في انتظار ردكم الإيجابي، تقبلوا مني فائق عبارات الاحترام والتقدير.",
        ],
        attachments: ["نسخة من بطاقة الطالب", "شهادة التسجيل للسنة الجارية"],
      },
      "enrollment-certificate": {
        title: "طلب شهادة مدرسية",
        recipient: "السيد رئيس مصلحة التدريس والشؤون البيداغوجية",
        subject: "طلب استخراج شهادة مدرسية",
        body: [
          "أتقدم إلى سيادتكم بهذا الطلب قصد منحي شهادة مدرسية أصلية للسنة الجامعية الحالية، وذلك لاستعمالها في ملف إداري شخصي.",
          "أؤكد التزامي بجميع اللوائح المعمول بها على مستوى المصلحة، مع خالص الشكر والتقدير لتعاونكم الدائم.",
        ],
        attachments: ["نسخة من بطاقة الطالب"],
      },
      "internship-request": {
        title: "طلب تربص ميداني",
        recipient: "السيد مدير المؤسسة المستقبلة",
        subject: "طلب إجراء تربص ميداني تطبيقي",
        body: [
          "في إطار استكمال متطلبات التخرج لنيل شهادة الماستر، يشرفني أن أتقدم إلى سيادتكم بطلب الموافقة على استقبالي لإجراء تربص ميداني داخل مؤسستكم الموقرة لمدة أربعة أسابيع.",
          "سيتيح لي هذا التربص فرصة الاحتكاك بالواقع المهني وإعداد دراسة تطبيقية متكاملة تحت إشراف أطركم المختصة، مع التزامي التام بالنظام الداخلي وسرية المعلومات.",
        ],
        attachments: ["رسالة التوجيه الجامعية (Convention de stage)", "السيرة الذاتية"],
      },
      "internship-report-cover": {
        title: "رسالة إيداع تقرير تربص",
        recipient: "السيد رئيس قسم التخصص",
        subject: "إيداع تقرير التربص الميداني",
        body: [
          "يشرفني أن أضع بين أيديكم تقرير التربص الميداني المنجز خلال الفترة الممتدة من الشهر الماضي إلى غاية الأسبوع الجاري لدى المؤسسة المستقبلة.",
          "يتضمن التقرير عرضاً مفصلاً للمهام المنجزة والملاحظات العلمية والتوصيات المقترحة وفق المعايير الأكاديمية المعتمدة في القسم.",
        ],
        attachments: ["نسخة من تقرير التربص", "شهادة إتمام التربص"],
      },
      "academic-leave": {
        title: "طلب عطلة أكاديمية",
        recipient: "السيد عميد الكلية",
        subject: "طلب الاستفادة من عطلة أكاديمية",
        body: [
          "أتقدم إلى سيادتكم بهذا الطلب قصد منحي عطلة أكاديمية للسنة الجامعية الجارية، وذلك لأسباب صحية / مهنية موثقة ومبررة في الملف المرفق.",
          "أتعهد باحترام الآجال القانونية لإعادة التسجيل عند انتهاء فترة العطلة الأكاديمية وفق التنظيم الجامعي المعمول به.",
        ],
        attachments: ["شهادة التسجيل", "بطاقة الطالب الأصلية", "الوثائق المبررة للطلب"],
      },
      "motivation-letter": {
        title: "رسالة تحفيزية أكاديمية",
        recipient: "السادة أعضاء لجنة الانتقاء والقبول",
        subject: "رسالة تحفيزية للترشح لبرنامج الماستر / الدكتوراه",
        body: [
          "يشرفني الترشح للالتحاق ببرنامج التكوين المتقدم لديكم، انطلاقاً من شغفي العميق بالبحث العلمي ورغبتي في تطوير مهاراتي المنهجية والتطبيقية.",
          "خلال مساري الجامعي، أنجزت عدة مشاريع وبحوث تطبيقية عززت قدرتي على التحليل النقدي والعمل الجماعي، وأتطلع للمساهمة الفعالة في أنشطة مخبركم العلمي.",
        ],
        attachments: ["السيرة الذاتية", "كشوف النقاط الجامعية"],
      },
    };
    const item = map[templateKey];
    return {
      type: "admin",
      templateKey,
      title: item.title,
      language,
      senderName,
      senderIdNumber: "202331048921",
      senderRole: "طالب ماستر — السنة الثانية",
      recipientTitle: item.recipient,
      institution: "جامعة الجزائر 1 بن يوسف بن خدة",
      city: "الجزائر",
      dateStr: today,
      subject: item.subject,
      bodyParagraphs: item.body,
      attachments: item.attachments,
    };
  }

  // English / French fallback
  return {
    type: "admin",
    templateKey,
    title: language === "fr" ? "Demande administrative officielle" : "Official Academic Request",
    language,
    senderName: senderName === "أمينة بوعلام" ? "Amina Boualem" : senderName,
    senderIdNumber: "202331048921",
    senderRole: language === "fr" ? "Étudiante en Master 2" : "Master's Student",
    recipientTitle: language === "fr" ? "Monsieur le Doyen de la Faculté" : "Dean of the Faculty",
    institution: "University of Algiers 1",
    city: "Algiers",
    dateStr: today,
    subject:
      language === "fr"
        ? "Demande de stage pratique / attestation"
        : "Request for Academic Internship / Enrollment Certificate",
    bodyParagraphs:
      language === "fr"
        ? [
            "J'ai l'honneur de solliciter votre bienveillance afin d'obtenir l'autorisation nécessaire dans le cadre de mon parcours universitaire pour l'année en cours.",
            "Vous trouverez ci-joint l'ensemble des pièces justificatives requises. Je reste à votre disposition pour tout renseignement complémentaire.",
          ]
        : [
            "I am writing to formally request approval regarding my current academic application and supporting university documentation.",
            "All required supporting documents are attached to this letter. Thank you for your time and consideration.",
          ],
    attachments: ["Student ID Copy", "Enrollment Certificate"],
  };
}
