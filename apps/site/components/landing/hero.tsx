import { BookOpenIcon } from "@phosphor-icons/react/dist/ssr";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { LogoMark } from "@/components/site/marks";
import { ButtonLink } from "@/components/ui/button";
import { InstallPill } from "@/components/ui/install-pill";
import { PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Tiles } from "./tiles";

const WORD = [
  { ch: "c", cls: "text-pink" },
  { ch: "l", cls: "text-amber" },
  { ch: "i", cls: "text-mint" },
  { ch: "c", cls: "text-sky" },
  { ch: "k", cls: "text-lilac" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="paper absolute inset-0 [mask-image:radial-gradient(ellipse_at_50%_40%,black_35%,transparent_75%)]"
      />
      <Stagger
        play="mount"
        gap={0.08}
        className={cn(
          PAGE_WIDTH,
          "relative flex flex-col items-center gap-8 pt-20 pb-24 text-center sm:pt-28",
        )}
      >
        <StaggerItem>
          <p className="inline-flex items-center gap-2 rounded-full bg-raised px-3.5 py-1.5 text-small text-ink-secondary shadow-soft ring-1 ring-stroke">
            <span
              aria-hidden="true"
              className="inline-block size-1.5 shrink-0 rounded-full bg-mint"
            />
            Six effects, eleven triggers, about 6 KB
          </p>
        </StaggerItem>

        <StaggerItem>
          <h1 className="max-w-4xl font-display text-hero font-semibold text-ink">
            Little sparks for
            <br />
            every{" "}
            <span className="inline-flex items-baseline">
              <LogoMark className="mr-1 inline-block size-[0.9em] -rotate-12 translate-y-[0.12em]" />
              <span className="tracking-tight">
                <span className="sr-only">click</span>
                {WORD.map((l, i) => (
                  // The letters are static, so the index is a stable key.
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed word
                  <span key={i} aria-hidden="true" className={l.cls}>
                    {l.ch}
                  </span>
                ))}
              </span>
            </span>
            .
          </h1>
        </StaggerItem>

        <StaggerItem>
          <p className="max-w-xl text-lead text-ink-secondary">
            Tiny canvas effects for clicks, drags, holds and scrolls. You pick the effect
            and the moment it plays. Plain JavaScript or React.
          </p>
        </StaggerItem>

        <StaggerItem className="flex flex-col items-center gap-3 sm:flex-row">
          <ButtonLink href="/docs" variant="primary" size="lg">
            <BookOpenIcon weight="fill" className="size-5" />
            Read the docs
          </ButtonLink>
          <InstallPill />
        </StaggerItem>

        <div className="mt-10 flex flex-col items-center gap-5">
          <StaggerItem>
            <p className="font-display text-small font-medium text-ink-muted">
              Try each one, or click anywhere
            </p>
          </StaggerItem>
          <Tiles />
        </div>
      </Stagger>
    </section>
  );
}
