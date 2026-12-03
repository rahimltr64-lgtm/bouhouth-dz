import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  TextRun,
} from "docx";
import { saveAs } from "file-saver";
import { getUniversityById } from "@/data/universities";
import type {
  AdminDocument,
  CVDocument,
  PresentationDocument,
  ResearchDocument,
} from "@/types/bouhout";

function safeFilename(raw: string, ext: string): string {
  const clean = raw
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "_")
    .replace(/\s+/g, "_")
    .slice(0, 60);
  return `${clean || "bouhouth_dz_document"}.${ext}`;
}

export async function exportResearchToDocx(doc: ResearchDocument): Promise<void> {
  const isRtl = doc.language === "ar";
  const uni = getUniversityById(doc.universityId);
  const uniName =
    doc.universityId === "custom" ? doc.customUniversity : uni[doc.language];

  const makeRun = (
    text: string,
    opts?: { bold?: boolean; size?: number; color?: string; italics?: boolean }
  ) =>
    new TextRun({
      text,
      bold: opts?.bold,
      italics: opts?.italics,
      size: opts?.size ?? 26,
      color: opts?.color ?? "16171C",
      rightToLeft: isRtl,
      font: isRtl ? "Amiri" : "Calibri",
    });

  const children: Paragraph[] = [];

  if (doc.ministryHeader) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: isRtl,
        spacing: { after: 80 },
        children: [
          makeRun(
            isRtl
              ? "الجمهورية الجزائرية الديمقراطية الشعبية"
              : doc.language === "fr"
                ? "République Algérienne Démocratique et Populaire"
                : "People's Democratic Republic of Algeria",
            { bold: true, size: 24 }
          ),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: isRtl,
        spacing: { after: 260 },
        children: [
          makeRun(
            isRtl
              ? "وزارة التعليم العالي والبحث العلمي"
              : doc.language === "fr"
                ? "Ministère de l'Enseignement Supérieur et de la Recherche Scientifique"
                : "Ministry of Higher Education and Scientific Research",
            { size: 22, color: "525560" }
          ),
        ],
      })
    );
  }

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      spacing: { after: 120 },
      children: [makeRun(uniName, { bold: true, size: 32, color: "0B688C" })],
    })
  );

  if (doc.faculty) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: isRtl,
        spacing: { after: 80 },
        children: [makeRun(doc.faculty, { size: 24, color: "525560" })],
      })
    );
  }

  if (doc.department || doc.course) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: isRtl,
        spacing: { after: 720 },
        children: [
          makeRun([doc.department, doc.course].filter(Boolean).join(" — "), {
            size: 22,
            color: "525560",
          }),
        ],
      })
    );
  }

  // Title box
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      spacing: { before: 400, after: 400 },
      border: {
        top: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
        bottom: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
      },
      children: [makeRun(doc.title, { bold: true, size: 44 })],
    })
  );

  // Students & Supervisor
  const studentsLabel = isRtl ? "إعداد الطلبة:" : doc.language === "fr" ? "Préparé par :" : "Prepared by:";
  const supervisorLabel = isRtl ? "إشراف الأستاذ:" : doc.language === "fr" ? "Encadré par :" : "Supervised by:";

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      spacing: { before: 700, after: 60 },
      children: [makeRun(studentsLabel, { size: 20, color: "64748B" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      spacing: { after: 240 },
      children: [
        makeRun(doc.students.filter(Boolean).join(isRtl ? "، " : ", ") || "—", {
          bold: true,
          size: 26,
        }),
      ],
    })
  );

  if (doc.supervisor) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: isRtl,
        spacing: { after: 60 },
        children: [makeRun(supervisorLabel, { size: 20, color: "64748B" })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: isRtl,
        spacing: { after: 500 },
        children: [makeRun(doc.supervisor, { bold: true, size: 26 })],
      })
    );
  }

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      spacing: { before: 400 },
      children: [makeRun(doc.academicYear, { size: 24, color: "525560" })],
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  // Outline Page
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 320 },
      children: [
        makeRun(
          isRtl ? "خطة البحث" : doc.language === "fr" ? "Plan de la recherche" : "Research Plan",
          { bold: true, size: 36, color: "0B688C" }
        ),
      ],
    })
  );

  for (const sec of doc.sections) {
    children.push(
      new Paragraph({
        bidirectional: isRtl,
        alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
        indent: sec.level === 2 ? { start: 420 } : undefined,
        spacing: { after: 140 },
        children: [
          makeRun(sec.title, {
            bold: sec.level === 1,
            size: sec.level === 1 ? 26 : 24,
          }),
        ],
      })
    );
  }

  children.push(new Paragraph({ children: [new PageBreak()] }));

  // Body Sections
  for (const sec of doc.sections) {
    children.push(
      new Paragraph({
        bidirectional: isRtl,
        alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
        heading: sec.level === 1 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2,
        spacing: { before: 280, after: 160 },
        children: [
          makeRun(sec.title, {
            bold: true,
            size: sec.level === 1 ? 32 : 28,
            color: sec.level === 1 ? "0B688C" : "16171C",
          }),
        ],
      })
    );

    const paragraphs = sec.content.split(/\n{2,}/).filter((p) => p.trim());
    for (const p of paragraphs) {
      children.push(
        new Paragraph({
          bidirectional: isRtl,
          alignment: AlignmentType.BOTH,
          spacing: { after: 200, line: 360 },
          indent: { firstLine: 360 },
          children: [makeRun(p.trim(), { size: 26 })],
        })
      );
    }
  }

  // References
  if (doc.references.length > 0) {
    children.push(
      new Paragraph({ children: [new PageBreak()] }),
      new Paragraph({
        bidirectional: isRtl,
        alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 240 },
        children: [
          makeRun(
            isRtl ? "قائمة المصادر والمراجع" : doc.language === "fr" ? "Bibliographie" : "References",
            { bold: true, size: 32, color: "0B688C" }
          ),
        ],
      })
    );
    doc.references.filter((r) => r.trim()).forEach((ref, idx) => {
      children.push(
        new Paragraph({
          bidirectional: isRtl,
          alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
          spacing: { after: 160, line: 320 },
          indent: { start: 420, hanging: 420 },
          children: [makeRun(`${idx + 1}. ${ref}`, { size: 24 })],
        })
      );
    });
  }

  const pageFooter = new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            children: [PageNumber.CURRENT],
            size: 20,
            color: "64748B",
            rightToLeft: isRtl,
          }),
        ],
      }),
    ],
  });

  const wordDoc = new Document({
    title: doc.title,
    creator: "bouhouth dz",
    sections: [
      {
        properties: {
          titlePage: true,
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        footers: {
          default: pageFooter,
          first: new Footer({ children: [new Paragraph({ children: [] })] }),
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  saveAs(blob, safeFilename(doc.title, "docx"));
}

export async function exportCVToDocx(cv: CVDocument): Promise<void> {
  const isRtl = cv.language === "ar";
  const makeRun = (
    text: string,
    opts?: { bold?: boolean; size?: number; color?: string }
  ) =>
    new TextRun({
      text,
      bold: opts?.bold,
      size: opts?.size ?? 22,
      color: opts?.color ?? "16171C",
      rightToLeft: isRtl,
      font: isRtl ? "IBM Plex Sans Arabic" : "Calibri",
    });

  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      spacing: { after: 60 },
      children: [makeRun(cv.fullName, { bold: true, size: 38 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      spacing: { after: 60 },
      children: [makeRun(cv.jobTitle, { size: 24, color: "525560" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isRtl,
      spacing: { after: 280 },
      children: [
        makeRun(
          [cv.email, cv.phone, cv.location, cv.website].filter(Boolean).join(" · "),
          { size: 20, color: "525560" }
        ),
      ],
    }),
  ];

  const sectionHeader = (label: string) =>
    new Paragraph({
      bidirectional: isRtl,
      alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
      spacing: { before: 220, after: 100 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 6, color: "94A3B8" },
      },
      children: [makeRun(label, { bold: true, size: 24, color: "0B688C" })],
    });

  if (cv.summary.trim()) {
    children.push(
      sectionHeader(isRtl ? "الملخص المهني" : cv.language === "fr" ? "PROFIL PROFESSIONNEL" : "PROFESSIONAL SUMMARY"),
      new Paragraph({
        bidirectional: isRtl,
        alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
        spacing: { after: 120 },
        children: [makeRun(cv.summary)],
      })
    );
  }

  if (cv.education.length > 0) {
    children.push(
      sectionHeader(isRtl ? "التكوين والشهادات" : cv.language === "fr" ? "FORMATION" : "EDUCATION")
    );
    for (const edu of cv.education) {
      children.push(
        new Paragraph({
          bidirectional: isRtl,
          alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
          spacing: { after: 60 },
          children: [
            makeRun(`${edu.degree} — ${edu.institution} (${edu.period})`, { bold: true }),
          ],
        })
      );
      if (edu.details) {
        children.push(
          new Paragraph({
            bidirectional: isRtl,
            alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
            spacing: { after: 100 },
            children: [makeRun(edu.details, { color: "525560" })],
          })
        );
      }
    }
  }

  if (cv.experience.length > 0) {
    children.push(
      sectionHeader(isRtl ? "الخبرات المهنية" : cv.language === "fr" ? "EXPÉRIENCE" : "EXPERIENCE")
    );
    for (const exp of cv.experience) {
      children.push(
        new Paragraph({
          bidirectional: isRtl,
          alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
          spacing: { after: 60 },
          children: [
            makeRun(`${exp.role} — ${exp.company} (${exp.period})`, { bold: true }),
          ],
        })
      );
      for (const b of exp.bullets.filter(Boolean)) {
        children.push(
          new Paragraph({
            bidirectional: isRtl,
            alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
            spacing: { after: 60 },
            children: [makeRun(`• ${b}`)],
          })
        );
      }
    }
  }

  if (cv.skills.length > 0) {
    children.push(
      sectionHeader(isRtl ? "المهارات" : cv.language === "fr" ? "COMPÉTENCES" : "SKILLS"),
      new Paragraph({
        bidirectional: isRtl,
        alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
        spacing: { after: 120 },
        children: [makeRun(cv.skills.join(" · "))],
      })
    );
  }

  const wordDoc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(wordDoc);
  saveAs(blob, safeFilename(cv.fullName || cv.title, "docx"));
}

export async function exportAdminToDocx(doc: AdminDocument): Promise<void> {
  const isRtl = doc.language === "ar";
  const makeRun = (text: string, bold = false, size = 26) =>
    new TextRun({
      text,
      bold,
      size,
      rightToLeft: isRtl,
      font: isRtl ? "Amiri" : "Calibri",
    });

  const children: Paragraph[] = [
    new Paragraph({
      bidirectional: isRtl,
      alignment: isRtl ? AlignmentType.LEFT : AlignmentType.RIGHT,
      spacing: { after: 200 },
      children: [makeRun(`${doc.city}، ${doc.dateStr}`, false, 24)],
    }),
    new Paragraph({
      bidirectional: isRtl,
      alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [makeRun(doc.senderName, true)],
    }),
    new Paragraph({
      bidirectional: isRtl,
      alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
      spacing: { after: 240 },
      children: [makeRun(`${doc.senderRole} (${doc.senderIdNumber})`, false, 22)],
    }),
    new Paragraph({
      bidirectional: isRtl,
      alignment: AlignmentType.CENTER,
      spacing: { after: 260 },
      children: [makeRun(`${isRtl ? "إلى:" : "To:"} ${doc.recipientTitle} — ${doc.institution}`, true, 26)],
    }),
    new Paragraph({
      bidirectional: isRtl,
      alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
      spacing: { after: 260 },
      children: [
        makeRun(
          `${
            isRtl
              ? "الموضوع: "
              : doc.language === "fr"
                ? "Objet : "
                : "Subject: "
          }${doc.subject}`,
          true,
          26,
        ),
      ],
    }),
    ...doc.bodyParagraphs.map(
      (p) =>
        new Paragraph({
          bidirectional: isRtl,
          alignment: AlignmentType.BOTH,
          spacing: { after: 200, line: 340 },
          children: [makeRun(p)],
        })
    ),
    new Paragraph({
      bidirectional: isRtl,
      alignment: isRtl ? AlignmentType.LEFT : AlignmentType.RIGHT,
      spacing: { before: 400 },
      children: [makeRun(isRtl ? "إمضاء المعني:" : "Signature:", true, 24)],
    }),
  ];

  const wordDoc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(wordDoc);
  saveAs(blob, safeFilename(doc.title, "docx"));
}

export async function exportPresentationToPptx(
  deck: PresentationDocument
): Promise<void> {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9";
  pptx.title = deck.title;

  const isRtl = deck.language === "ar";
  const palette =
    deck.theme === "bouhout-navy"
      ? { bg: "FFFFFF", title: "0F2742", accent: "0B688C", text: "27272A", muted: "71717A" }
      : deck.theme === "academic-sand"
        ? { bg: "FAF8F5", title: "1E293B", accent: "991B1B", text: "334155", muted: "64748B" }
        : { bg: "16171C", title: "F8FAFC", accent: "00B5FF", text: "E2E8F0", muted: "94A3B8" };

  deck.slides.forEach((s, idx) => {
    const slide = pptx.addSlide();
    slide.background = { color: palette.bg };

    if (s.layout === "title") {
      slide.addShape(pptx.ShapeType.rect, {
        x: 0.7,
        y: 1.5,
        w: 1.2,
        h: 0.08,
        fill: { color: palette.accent },
      });
      slide.addText(s.title, {
        x: 0.7,
        y: 1.8,
        w: 8.6,
        h: 1.6,
        fontSize: 32,
        bold: true,
        color: palette.title,
        align: isRtl ? "right" : "left",
        rtlMode: isRtl,
      });
      if (s.subtitle) {
        slide.addText(s.subtitle, {
          x: 0.7,
          y: 3.4,
          w: 8.6,
          h: 0.6,
          fontSize: 16,
          color: palette.muted,
          align: isRtl ? "right" : "left",
          rtlMode: isRtl,
        });
      }
      if (s.bullets.length > 0) {
        slide.addText(s.bullets.join("  ·  "), {
          x: 0.7,
          y: 4.3,
          w: 8.6,
          h: 0.6,
          fontSize: 14,
          color: palette.accent,
          align: isRtl ? "right" : "left",
          rtlMode: isRtl,
        });
      }
    } else {
      slide.addText(s.title, {
        x: 0.6,
        y: 0.45,
        w: 8.8,
        h: 0.7,
        fontSize: 24,
        bold: true,
        color: palette.title,
        align: isRtl ? "right" : "left",
        rtlMode: isRtl,
      });
      slide.addShape(pptx.ShapeType.line, {
        x: 0.6,
        y: 1.2,
        w: 8.8,
        h: 0,
        line: { color: "CBD5E1", width: 1 },
      });
      slide.addShape(pptx.ShapeType.rect, {
        x: isRtl ? 7.9 : 0.6,
        y: 1.18,
        w: 1.5,
        h: 0.05,
        fill: { color: palette.accent },
      });

      const bulletRuns = s.bullets.map((b) => ({
        text: b,
        options: {
          bullet: true,
          fontSize: 16,
          color: palette.text,
          breakLine: true,
          paraSpaceAfter: 10,
        },
      }));
      slide.addText(bulletRuns, {
        x: 0.7,
        y: 1.5,
        w: 8.6,
        h: 3.4,
        align: isRtl ? "right" : "left",
        valign: "top",
        rtlMode: isRtl,
      });
    }

    slide.addText(`${idx + 1} / ${deck.slides.length}`, {
      x: 0.6,
      y: 5.15,
      w: 2.0,
      h: 0.3,
      fontSize: 10,
      color: palette.muted,
    });
  });

  await pptx.writeFile({ fileName: safeFilename(deck.title, "pptx") });
}
