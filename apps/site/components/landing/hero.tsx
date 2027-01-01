import { BookOpenIcon } from "@phosphor-icons/react/dist/ssr";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { LogoMark } from "@/components/site/marks";
import { ButtonLink } from "@/components/ui/button";
import { InstallPill } from "@/components/ui/install-pill";
import { PAGE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { HeroWord } from "./hero-word";
import { Tiles } from "./tiles";

export function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden">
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
            Open source, installs with shadcn
          </p>
        </StaggerItem>

        <StaggerItem>
          <h1 className="max-w-4xl font-display text-hero font-semibold text-ink">
            {/* Each line is nowrap and --text-hero sizes the text to fit, so
                the lines never reflow. A wrap that depended on the width of
                the font or the morphing word moved the page on phones: the
                fallback font and Safari's morph box both ran wider. */}
            <span className="whitespace-nowrap">Little sparks for</span>
            <br />
            <span className="whitespace-nowrap">
              every{" "}
              <span className="inline-flex items-baseline">
                <LogoMark className="mr-1 inline-block size-[0.9em] -rotate-12 translate-y-[0.12em]" />
                {/* The slot is as wide as the longest word, set in a pseudo
                    element so it stays out of the text. The morph sits on top,
                    so its width never moves the line. */}
                <span className="relative before:invisible before:content-['scroll.']">
                  <span className="absolute inset-y-0 left-0 whitespace-nowrap">
                    <HeroWord />.
                  </span>
                </span>
              </span>
            </span>
          </h1>
        </StaggerItem>

        <StaggerItem>
          <p className="max-w-xl text-lead text-ink-secondary">
            Tiny canvas effects for clicks, drags, holds and scrolls. You pick the effect
            and the moment it plays. Plain JavaScript or React.
          </p>
        </StaggerItem>

        <StaggerItem className="flex w-full max-w-sm flex-col items-stretch gap-3 sm:w-auto sm:max-w-full sm:flex-row sm:items-center">
          <ButtonLink href="/docs" variant="primary" size="lg">
            <BookOpenIcon weight="fill" className="size-5" />
            Read the docs
          </ButtonLink>
          <InstallPill shimmer className="justify-between sm:justify-start" />
        </StaggerItem>

        <div className="mt-4 flex w-full flex-col items-center gap-5 sm:mt-10 md:w-auto">
          <StaggerItem>
            <p className="font-display text-small font-medium text-ink-muted">
              Pick an effect for your cursor, then click anywhere
            </p>
          </StaggerItem>
          <Tiles />
        </div>
      </Stagger>
    </section>
  );
}
