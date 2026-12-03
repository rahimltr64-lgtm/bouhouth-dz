import React from "react";
import { getUniversityById } from "@/data/universities";
import { UniversityCrest } from "@/components/UniversityCrest";
import type { ResearchDocument } from "@/types/bouhout";

export function ResearchCoverPage({
  doc,
  compact = false,
}: {
  doc: Pick<
    ResearchDocument,
    | "title"
    | "language"
    | "universityId"
    | "customUniversity"
    | "customLogoDataUrl"
    | "faculty"
    | "department"
    | "course"
    | "supervisor"
    | "students"
    | "academicYear"
    | "ministryHeader"
  >;
  compact?: boolean;
}) {
  const isRtl = doc.language === "ar";
  const uni = getUniversityById(doc.universityId);
  const uniName =
    doc.universityId === "custom"
      ? doc.customUniversity || uni[doc.language]
      : uni[doc.language];

  const ministry1 =
    doc.language === "ar"
      ? "الجمهورية الجزائرية الديمقراطية الشعبية"
      : doc.language === "fr"
        ? "République Algérienne Démocratique et Populaire"
        : "People's Democratic Republic of Algeria";

  const ministry2 =
    doc.language === "ar"
      ? "وزارة التعليم العالي والبحث العلمي"
      : doc.language === "fr"
        ? "Ministère de l'Enseignement Supérieur et de la Recherche Scientifique"
        : "Ministry of Higher Education and Scientific Research";

  const preparedLabel =
    doc.language === "ar"
      ? "إعداد الطلبة"
      : doc.language === "fr"
        ? "Préparé par"
        : "Prepared by";

  const supervisorLabel =
    doc.language === "ar"
      ? "تحت إشراف"
      : doc.language === "fr"
        ? "Sous la direction de"
        : "Supervised by";

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={`aspect-[210/297] w-full bg-white text-[#16171C] rounded-[10px] border border-[rgba(22,23,28,0.1)] a4-shadow flex flex-col justify-between text-center select-none overflow-hidden ${
        compact ? "p-5" : "p-10 sm:p-14"
      }`}
    >
      {/* Top Header */}
      <div className="space-y-1.5">
        {doc.ministryHeader && (
          <div className={compact ? "mb-2" : "mb-4"}>
            <p
              className={`font-semibold text-[#16171C] ${
                compact ? "text-[9px]" : "text-xs sm:text-sm"
              }`}
            >
              {ministry1}
            </p>
            <p
              className={`text-[#525560] ${
                compact ? "text-[8px]" : "text-[11px] sm:text-xs"
              }`}
            >
              {ministry2}
            </p>
          </div>
        )}

        <div className={compact ? "py-1" : "py-2"}>
          <UniversityCrest
            universityId={doc.universityId}
            customLogoDataUrl={doc.customLogoDataUrl}
            size={compact ? 42 : 68}
          />
        </div>

        <h4
          className={`font-bold tracking-tight text-[#16171C] ${
            compact ? "text-[11px] leading-tight" : "text-base sm:text-lg"
          }`}
        >
          {uniName}
        </h4>

        {doc.faculty && (
          <p
            className={`text-[#525560] ${
              compact ? "text-[9px]" : "text-xs sm:text-sm"
            }`}
          >
            {doc.faculty}
          </p>
        )}

        {(doc.department || doc.course) && (
          <p
            className={`text-[#71717A] ${
              compact ? "text-[8px]" : "text-xs"
            }`}
          >
            {[doc.department, doc.course].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>

      {/* Center Research Title */}
      <div
        className={`mx-auto w-full max-w-[88%] border-y border-[#E2E4E9] ${
          compact ? "py-3 my-2" : "py-6 my-4"
        }`}
      >
        <h2
          className={`font-bold text-[#16171C] leading-snug ${
            compact
              ? "text-sm"
              : "text-xl sm:text-2xl md:text-[26px]"
          }`}
        >
          {doc.title ||
            (isRtl ? "عنوان البحث الجامعي" : "Academic Research Title")}
        </h2>
      </div>

      {/* Bottom Metadata */}
      <div className={compact ? "space-y-2" : "space-y-4"}>
        <div>
          <p
            className={`text-[#8A8F9B] ${
              compact ? "text-[8px]" : "text-[11px]"
            }`}
          >
            {preparedLabel}
          </p>
          <p
            className={`font-medium text-[#16171C] mt-0.5 ${
              compact ? "text-[10px]" : "text-sm sm:text-base"
            }`}
          >
            {doc.students.filter(Boolean).join(isRtl ? "، " : ", ") ||
              (isRtl ? "اسم الطالب" : "Student Name")}
          </p>
        </div>

        {doc.supervisor && (
          <div>
            <p
              className={`text-[#8A8F9B] ${
                compact ? "text-[8px]" : "text-[11px]"
              }`}
            >
              {supervisorLabel}
            </p>
            <p
              className={`font-medium text-[#16171C] mt-0.5 ${
                compact ? "text-[10px]" : "text-sm sm:text-base"
              }`}
            >
              {doc.supervisor}
            </p>
          </div>
        )}

        <p
          className={`font-mono-code text-[#525560] pt-1 ${
            compact ? "text-[9px]" : "text-xs sm:text-sm"
          }`}
        >
          {doc.academicYear || "2026 / 2027"}
        </p>
      </div>
    </div>
  );
}
