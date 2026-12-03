import React from "react";
import type { AppLocale, SlideItem, SlideTheme } from "@/types/bouhout";

export function SlidePreview({
  slide,
  index,
  total,
  theme,
  language,
}: {
  slide: SlideItem;
  index: number;
  total: number;
  theme: SlideTheme;
  language: AppLocale;
}) {
  const isRtl = language === "ar";
  const styles =
    theme === "bouhout-navy"
      ? {
          bg: "bg-white text-[#0F2742]",
          rule: "bg-[#E2E8F0]",
          accent: "bg-[#0B688C]",
          muted: "text-[#64748B]",
          bullet: "text-[#1E293B]",
        }
      : theme === "academic-sand"
        ? {
            bg: "bg-[#FAF8F5] text-[#1E293B]",
            rule: "bg-[#E7E5E4]",
            accent: "bg-[#991B1B]",
            muted: "text-[#78716C]",
            bullet: "text-[#292524]",
          }
        : {
            bg: "bg-[#16171C] text-[#F8FAFC]",
            rule: "bg-white/15",
            accent: "bg-[#00B5FF]",
            muted: "text-[#94A3B8]",
            bullet: "text-[#E2E8F0]",
          };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={`aspect-video w-full rounded-[12px] border border-[var(--border-strong)] a4-shadow p-7 sm:p-10 flex flex-col justify-between overflow-hidden ${styles.bg}`}
    >
      {slide.layout === "title" ? (
        <div className="my-auto space-y-4">
          <div className={`h-1.5 w-16 rounded-full ${styles.accent}`} />
          <h2 className="font-academic text-2xl sm:text-3xl font-bold leading-snug">
            {slide.title}
          </h2>
          {slide.subtitle && (
            <p className={`text-sm sm:text-base ${styles.muted}`}>{slide.subtitle}</p>
          )}
          {slide.bullets.length > 0 && (
            <p className={`text-xs sm:text-sm pt-2 ${styles.muted}`}>
              {slide.bullets.filter(Boolean).join("  ·  ")}
            </p>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <h2 className="font-academic text-xl sm:text-2xl font-bold leading-snug pb-3">
            {slide.title}
          </h2>
          <div className={`relative h-[1px] w-full ${styles.rule} mb-5`}>
            <div
              className={`absolute top-[-1px] ${isRtl ? "right-0" : "left-0"} h-[3px] w-24 ${styles.accent}`}
            />
          </div>
          <ul
            className={`space-y-3 text-sm sm:text-base list-disc ps-6 flex-1 ${styles.bullet}`}
          >
            {slide.bullets.filter(Boolean).map((b, i) => (
              <li key={i} className="leading-relaxed">
                {b}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div
        className={`pt-3 border-t border-current/10 flex items-center justify-between text-[11px] font-mono-code ${styles.muted}`}
      >
        <span>
          {index + 1} / {total}
        </span>
        <span>bouhouth dz</span>
      </div>
    </div>
  );
}
