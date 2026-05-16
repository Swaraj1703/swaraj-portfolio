import { useEffect, useState } from 'preact/hooks';

export interface TypewriterProps {
  phrases: readonly string[];
  prefix?: string;
  initialDelay?: number;
}

export default function Typewriter({
  phrases,
  prefix = '// ',
  initialDelay = 900,
}: TypewriterProps) {
  const [text, setText] = useState(prefix);

  useEffect(() => {
    if (phrases.length === 0) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setText(prefix + phrases[0]);
      return;
    }

    let cancelled = false;
    let pi = 0;
    let ci = 0;
    let typing = true;
    let to: number | undefined;

    const schedule = (fn: () => void, ms: number) => {
      to = window.setTimeout(fn, ms);
    };

    const tick = () => {
      if (cancelled) return;
      const target = phrases[pi];
      if (typing) {
        ci++;
        setText(prefix + target.slice(0, ci));
        if (ci >= target.length) {
          typing = false;
          schedule(tick, 2400);
          return;
        }
        schedule(tick, 55 + Math.random() * 50);
      } else {
        ci--;
        setText(prefix + target.slice(0, ci));
        if (ci <= 0) {
          typing = true;
          pi = (pi + 1) % phrases.length;
          schedule(tick, 420);
          return;
        }
        schedule(tick, 22);
      }
    };

    const start = window.setTimeout(tick, initialDelay);

    return () => {
      cancelled = true;
      window.clearTimeout(start);
      if (to) window.clearTimeout(to);
    };
  }, [phrases, prefix, initialDelay]);

  return (
    <>
      <span class="whitespace-pre">{text}</span>
      <span
        class="inline-block w-[7px] h-[13px] ml-px bg-accent translate-y-px animate-blink motion-reduce:animate-none"
        aria-hidden="true"
      />
    </>
  );
}
