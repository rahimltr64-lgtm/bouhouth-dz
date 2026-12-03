import React from "react";
import { getUniversityById } from "@/data/universities";

export function UniversityCrest({
  universityId,
  customLogoDataUrl,
  size = 56,
}: {
  universityId: string;
  customLogoDataUrl?: string;
  size?: number;
}) {
  if (customLogoDataUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={customLogoDataUrl}
        alt="University Logo"
        style={{ width: size, height: size }}
        className="object-contain rounded-full mx-auto"
      />
    );
  }

  const uni = getUniversityById(universityId);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto shrink-0"
      aria-label={uni.en}
    >
      <circle
        cx="40"
        cy="40"
        r="37"
        fill="#FFFFFF"
        stroke={uni.primaryColor}
        strokeWidth="2.5"
      />
      <circle
        cx="40"
        cy="40"
        r="31"
        fill={uni.primaryColor}
        fillOpacity="0.06"
        stroke={uni.accentColor}
        strokeWidth="1.2"
        strokeDasharray="3 2"
      />
      <circle cx="40" cy="40" r="22" fill={uni.primaryColor} />
      {/* Open Book Motif */}
      <path
        d="M27 44.5C27 42.5 32 41 40 43.5C48 41 53 42.5 53 44.5V51.5C53 51.5 47.5 49.5 40 52C32.5 49.5 27 51.5 27 51.5V44.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M40 43.5V52"
        stroke={uni.primaryColor}
        strokeWidth="1.4"
      />
      {/* Rising Star / Sun */}
      <circle cx="40" cy="32" r="4.5" fill={uni.accentColor} />
      <path
        d="M40 24V26M33 27L34.5 28.5M47 27L45.5 28.5M30 33H32M48 33H50"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* University Short Code */}
      <text
        x="40"
        y="68.5"
        textAnchor="middle"
        fill={uni.primaryColor}
        fontSize="7"
        fontWeight="700"
        fontFamily="monospace"
      >
        {uni.shortCode} · {uni.founded}
      </text>
    </svg>
  );
}
