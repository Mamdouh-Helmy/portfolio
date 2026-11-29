import type { CSSProperties, ReactNode } from "react";

export const serif: CSSProperties = { fontFamily: "Georgia, 'Times New Roman', serif" };

/**
 * ورقة A4. العرض الافتراضي بيتحسب من ارتفاع الشاشة عشان المودال ميبقاش فيه سكرول،
 * ولو المودال حدد --paper-w (على الفون) بياخده بدل كده.
 * الـ @container بيخلي وحدات cqw تتحسب على عرض الورقة نفسها.
 */
export function Paper({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div
      className="@container"
      style={{ width: "var(--paper-w, min(100%, calc((100dvh - 14rem) / 1.414)))", marginInline: "auto" }}
    >
      <div
        role="img"
        aria-label={label}
        dir="ltr"
        lang="en"
        className="relative aspect-[1/1.414] w-full overflow-hidden bg-[#fdfcf9] text-[#1b1f2a] shadow-xl shadow-ink/25 ring-1 ring-black/10"
        style={serif}
      >
        {children}
      </div>
    </div>
  );
}

/** ختم أو توقيع حقيقي مقصوص من الأصل (PNG شفاف). multiply بيخلي أي هالة بيضاء تختفي على الورقة. */
export function Ink({ src, className = "" }: { src: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" aria-hidden draggable={false} className={`pointer-events-none absolute select-none mix-blend-multiply ${className}`} />
  );
}