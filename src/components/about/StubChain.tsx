"use client";
import { useEffect, useRef, type ReactNode } from "react";

type Point = { x: number; y: number };

const EDGE = 8; // أقل مسافة بين التذكرة وحافة الشاشة وهي بتتسحب
const SETTLE_MS = 900; // أطول انتقال (ارتداد .7s) + هامش
const BEND = 28;
const SAG = 22;
const SIDES = ["left", "right", "top", "bottom"] as const;
type Side = (typeof SIDES)[number];

/** الإزاحة الحالية (translate) للعنصر، حتى لو لسه في نص الارتداد */
const currentShift = (el: HTMLElement): Point => {
  const raw = getComputedStyle(el).translate;
  if (!raw || raw === "none") return { x: 0, y: 0 };
  const [x = "0", y = "0"] = raw.split(" ");
  return { x: parseFloat(x) || 0, y: parseFloat(y) || 0 };
};

/** خيوط بين التذاكر: من فتحة لفتحة جنب بعض، ومن تحت لفوق لما يبقوا فوق بعض */
export function StubChain({ children, className = "", links = 2 }: { children: ReactNode; className?: string; links?: number }) {
  const board = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = board.current;
    const layer = svg.current;
    if (!root || !layer) return;

    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-stub]"));
    // بنجيب العناصر مرة واحدة هنا بدل ما نعمل querySelector في كل frame
    const pins = items.map(
      (item) => Object.fromEntries(SIDES.map((s) => [s, item.querySelector(`[data-pin="${s}"]`)!])) as Record<Side, Element>,
    );
    const cords = Array.from(layer.querySelectorAll("g")).map((g) => {
      const [path, start, end] = Array.from(g.children);
      return { path, start, end };
    });

    const point = (i: number, side: Side, origin: DOMRect): Point => {
      const r = pins[i][side].getBoundingClientRect();
      return { x: r.x - origin.x, y: r.y - origin.y };
    };

    const draw = () => {
      const origin = root.getBoundingClientRect();
      cords.forEach(({ path, start, end }, i) => {
        const a = items[i];
        const b = items[i + 1];
        if (!a || !b) return;
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        const stacked = Math.abs(ra.x - rb.x) < ra.width / 2;
        const forward = rb.x > ra.x;
        const p = point(i, stacked ? "bottom" : forward ? "right" : "left", origin);
        const q = point(i + 1, stacked ? "top" : forward ? "left" : "right", origin);
        const mx = (p.x + q.x) / 2;
        const my = (p.y + q.y) / 2;
        const bend = i % 2 ? -BEND : BEND;
        path.setAttribute(
          "d",
          stacked
            ? `M${p.x} ${p.y} Q${mx + bend} ${my} ${q.x} ${q.y}`
            : `M${p.x} ${p.y} C${mx} ${p.y + SAG} ${mx} ${q.y + SAG} ${q.x} ${q.y}`,
        );
        start.setAttribute("cx", String(p.x));
        start.setAttribute("cy", String(p.y));
        end.setAttribute("cx", String(q.x));
        end.setAttribute("cy", String(q.y));
      });
    };

    /* الرسم بيشتغل لحد deadline بس. كل حدث حركة بيمدّه، وبعدها الـ loop بيقف لوحده */
    let alive = true;
    let frame = 0;
    let until = 0;
    const tick = (now: number) => {
      draw();
      frame = alive && now < until ? requestAnimationFrame(tick) : 0;
    };
    const kick = (ms = SETTLE_MS) => {
      if (!alive) return;
      until = Math.max(until, performance.now() + ms);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    kick();
    const resize = new ResizeObserver(() => kick(100));
    resize.observe(root);
    void document.fonts?.ready.then(() => kick(100));

    const ac = new AbortController();
    const { signal } = ac;

    items.forEach((item) => {
      let from: Point | null = null;
      let base: Point = { x: 0, y: 0 }; // الإزاحة وقت اللمس
      let rect0: DOMRect | null = null; // مكان التذكرة وقت اللمس

      const down = (e: PointerEvent) => {
        item.style.transition = "none";
        from = { x: e.clientX, y: e.clientY };
        base = currentShift(item);
        rect0 = item.getBoundingClientRect();
        item.setPointerCapture(e.pointerId);
        kick();
      };

      const move = (e: PointerEvent) => {
        if (!from || !rect0) return;
        let tx = base.x + (e.clientX - from.x) * 0.6;
        const ty = base.y + (e.clientY - from.y) * 0.6;

        // نقصّ الإزاحة عشان التذكرة متخرجش برّه عرض الشاشة
        const limit = document.documentElement.clientWidth;
        const left = rect0.left + (tx - base.x);
        const right = rect0.right + (tx - base.x);
        if (left < EDGE) tx += EDGE - left;
        else if (right > limit - EDGE) tx -= right - (limit - EDGE);

        item.style.translate = `${tx}px ${ty}px`;
        kick(150);
      };

      const up = () => {
        if (!from) return;
        from = null;
        rect0 = null;
        item.style.transition = "translate .7s cubic-bezier(.2, 1.8, .4, 1)";
        item.style.translate = "0px 0px";
        kick();
      };

      item.addEventListener("pointerdown", down, { signal });
      item.addEventListener("pointermove", move, { signal });
      item.addEventListener("pointerup", up, { signal });
      item.addEventListener("pointercancel", up, { signal });
      // الـ hover بيلف التذكرة (والنقط جواها)، فالخيط لازم يلحقها
      item.addEventListener("pointerenter", () => kick(), { signal });
      item.addEventListener("pointerleave", () => kick(), { signal });
    });

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      ac.abort();
    };
  }, []);

  return (
    <div ref={board} className={`relative isolate ${className}`}>
      <svg ref={svg} aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible text-terra">
        {Array.from({ length: links }, (_, i) => (
          <g key={i} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path fill="none" />
            <circle r="6" fill="currentColor" stroke="none" />
            <circle r="6" fill="currentColor" stroke="none" />
          </g>
        ))}
      </svg>
      {children}
    </div>
  );
}