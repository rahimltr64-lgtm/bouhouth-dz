import React from "react";
import type { CVDocument } from "@/types/bouhout";

export function CVPreview({ cv }: { cv: CVDocument }) {
  const isRtl = cv.language === "ar";
  const labels = isRtl
    ? {
        summary: "الملخص المهني",
        education: "التكوين الأكاديمي",
        experience: "الخبرات المهنية",
        skills: "المهارات التقنية",
        languages: "اللغات",
        certs: "الشهادات والاعتمادات",
      }
    : cv.language === "fr"
      ? {
          summary: "PROFIL PROFESSIONNEL",
          education: "FORMATION",
          experience: "EXPÉRIENCE PROFESSIONNELLE",
          skills: "COMPÉTENCES",
          languages: "LANGUES",
          certs: "CERTIFICATIONS",
        }
      : {
          summary: "PROFESSIONAL SUMMARY",
          education: "EDUCATION",
          experience: "EXPERIENCE",
          skills: "SKILLS",
          languages: "LANGUAGES",
          certs: "CERTIFICATIONS",
        };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="aspect-[210/297] w-full bg-white text-[#16171C] rounded-[10px] border border-[rgba(22,23,28,0.1)] a4-shadow p-8 sm:p-11 overflow-y-auto print-only-container"
    >
      {/* Header */}
      <div className="text-center pb-4">
        <h1 className="font-academic text-2xl sm:text-3xl font-bold tracking-tight text-[#16171C]">
          {cv.fullName || (isRtl ? "الاسم الكامل" : "Full Name")}
        </h1>
        {cv.jobTitle && (
          <p className="mt-1 text-xs sm:text-sm text-[#525560]">{cv.jobTitle}</p>
        )}
        <p className="mt-1.5 text-[11px] text-[#525560] flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
          {[cv.email, cv.phone, cv.location, cv.website]
            .filter(Boolean)
            .map((item, idx) => (
              <span key={idx}>
                {idx > 0 && <span className="mx-1 text-[#A1A1AA]">·</span>}
                {item}
              </span>
            ))}
        </p>
      </div>

      {/* Sections */}
      <div className="space-y-4 text-[12px] leading-relaxed">
        {cv.summary.trim() && (
          <section>
            <h2 className="font-academic text-[12px] font-bold tracking-wider uppercase text-[#16171C] border-b border-[#D4D4D8] pb-1 mb-2">
              {labels.summary}
            </h2>
            <p className="text-[#27272A]">{cv.summary}</p>
          </section>
        )}

        {cv.education.length > 0 && (
          <section>
            <h2 className="font-academic text-[12px] font-bold tracking-wider uppercase text-[#16171C] border-b border-[#D4D4D8] pb-1 mb-2">
              {labels.education}
            </h2>
            <div className="space-y-2.5">
              {cv.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#16171C]">
                      {edu.degree} — <span className="font-normal">{edu.institution}</span>
                    </p>
                    <span className="text-[11px] text-[#525560] font-mono-code">
                      {edu.period}
                    </span>
                  </div>
                  {edu.details && (
                    <p className="text-[#525560] text-[11.5px] mt-0.5">{edu.details}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {cv.experience.length > 0 && (
          <section>
            <h2 className="font-academic text-[12px] font-bold tracking-wider uppercase text-[#16171C] border-b border-[#D4D4D8] pb-1 mb-2">
              {labels.experience}
            </h2>
            <div className="space-y-3">
              {cv.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#16171C]">
                      {exp.role} — <span className="font-normal">{exp.company}</span>
                    </p>
                    <span className="text-[11px] text-[#525560] font-mono-code">
                      {exp.period}
                    </span>
                  </div>
                  {exp.bullets.filter(Boolean).length > 0 && (
                    <ul className="mt-1 list-disc ps-5 space-y-0.5 text-[#27272A]">
                      {exp.bullets.filter(Boolean).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {cv.skills.filter(Boolean).length > 0 && (
          <section>
            <h2 className="font-academic text-[12px] font-bold tracking-wider uppercase text-[#16171C] border-b border-[#D4D4D8] pb-1 mb-2">
              {labels.skills}
            </h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 list-disc ps-5 text-[#27272A]">
              {cv.skills.filter(Boolean).map((sk, i) => (
                <li key={i}>{sk}</li>
              ))}
            </ul>
          </section>
        )}

        {cv.languages.length > 0 && (
          <section>
            <h2 className="font-academic text-[12px] font-bold tracking-wider uppercase text-[#16171C] border-b border-[#D4D4D8] pb-1 mb-2">
              {labels.languages}
            </h2>
            <p className="text-[#27272A]">
              {cv.languages
                .filter((l) => l.name)
                .map((l) => `${l.name} (${l.level})`)
                .join("  ·  ")}
            </p>
          </section>
        )}

        {cv.certifications.filter(Boolean).length > 0 && (
          <section>
            <h2 className="font-academic text-[12px] font-bold tracking-wider uppercase text-[#16171C] border-b border-[#D4D4D8] pb-1 mb-2">
              {labels.certs}
            </h2>
            <ul className="list-disc ps-5 space-y-0.5 text-[#27272A]">
              {cv.certifications.filter(Boolean).map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
