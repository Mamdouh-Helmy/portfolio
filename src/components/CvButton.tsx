"use client";
import { useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { DownloadSimple, ArrowUpRight, X } from "@phosphor-icons/react/dist/ssr";
import { site } from "@/data/site";

let warmed = false;
// أول ما الماوس يقرب من الزر بنحمّل صورة المعاينة بس (خفيفة)، والـ PDF مبيتحمّلش غير لما الزائر يدوس فتح/تحميل
const warm = () => {
  if (warmed || typeof window === "undefined") return;
  warmed = true;
  const img = new window.Image();
  img.decoding = "async";
  img.src = site.cvPreview;
};

export function CvButton({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const t = useTranslations("Cv");
  const ref = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={className}
        onPointerEnter={warm}
        onFocus={warm}
        onClick={() => ref.current?.showModal()}
      >
        {children}
      </button>

      <dialog
        ref={ref}
        data-lenis-prevent
        aria-label={t("title")}
        onClick={(e) => e.target === ref.current && ref.current?.close()}
        className="m-auto max-h-[92dvh] w-[min(92vw,56rem)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-3xl bg-cream p-0 text-ink backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
      >
        <div className="modal-pop-in relative grid gap-6 p-5 pt-6 text-center sm:p-8 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-8 md:p-10 md:text-start">
          <button
            type="button"
            aria-label={t("close")}
            onClick={() => ref.current?.close()}
            className="absolute end-3 top-3 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-sand transition-transform hover:rotate-90 md:end-4 md:top-4 md:size-10"
          >
            <X size={18} weight="bold" />
          </button>

          {/* معاينة الورقة: صغيرة على الموبايل عشان الأزرار تفضل ظاهرة من غير سكرول */}
          <div className="paper relative mx-auto w-full max-w-[9.5rem] -rotate-2 rounded-lg p-1.5 shadow-[0_20px_50px_-20px_rgba(43,30,22,.45)] transition-transform duration-500 hover:rotate-0 sm:max-w-[13rem] md:max-w-sm md:rounded-xl md:p-2">
            <Image
              src={site.cvPreview}
              alt={t("alt")}
              width={900}
              height={1273}
              sizes="(min-width: 768px) 24rem, (min-width: 640px) 13rem, 10rem"
              loading="lazy"
              unoptimized
              className="h-auto w-full rounded-md"
            />
            <span className="sticker absolute -end-2 -top-2 bg-terra px-2.5 py-0.5 font-note text-xs font-bold text-cream md:-end-3 md:-top-3 md:px-3 md:py-1 md:text-sm">PDF</span>
          </div>

          {/* المعلومات والأزرار */}
          <div>
            <p className="font-note text-lg font-bold text-terra-deep md:text-xl">{t("kicker")}</p>
            <h3 className="mt-1 font-display text-3xl leading-tight sm:text-4xl md:mt-2 md:text-5xl">{t("title")}</h3>
            <p className="mt-3 text-sm text-ink/65 md:mt-4">{t("desc")}</p>
            <div className="barcode mx-auto mt-5 w-32 md:mx-0 md:mt-6 md:w-40" aria-hidden />

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap md:mt-8">
              <a
                href={site.cv}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-terra px-6 py-3 font-bold text-cream transition-transform hover:-translate-y-1"
              >
                <ArrowUpRight size={18} weight="bold" /> {t("open")}
              </a>
              <a
                href={site.cv}
                download="Mamdouh-Mustafa-Helmy-CV.pdf"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink px-6 py-3 font-bold transition-transform hover:-translate-y-1"
              >
                <DownloadSimple size={18} weight="bold" /> {t("download")}
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}