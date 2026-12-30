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
          "relative flex flex-col items-center gap-6 pt-10 pb-16 text-center sm:gap-8 sm:pt-28 sm:pb-24",
        )}
      >
        <StaggerItem>
          <p className="inline-flex items-center gap-2 rounded-full bg-raised px-3 py-1.5 text-small max-[22rem]:text-tiny max-[20rem]:px-1.5 text-ink-secondary shadow-soft ring-1 ring-stroke">
            <span
              aria-hidden="true"
              className="inline-block size-1.5 shrink-0 rounded-full bg-mint"
            />
            Ten effects, eleven triggers, about 6 KB
          </p>
        </StaggerItem>

        <StaggerItem>
          <h1 className="max-w-4xl font-display text-hero max-[26rem]:text-[10.6vw] font-semibold text-ink">
            Little sparks for
            <br />
            every{" "}
            <span className="inline-flex items-baseline">
              <LogoMark className="mr-1 inline-block size-[0.9em] -rotate-12 translate-y-[0.12em]" />
              <HeroWord />.
            </span>
          </h1>
        </StaggerItem>

        <StaggerItem>
          <p className="max-w-xl text-pretty text-body sm:text-lead text-ink-secondary">
            Tiny canvas effects for clicks, drags, holds and scrolls. You pick the effect
            and the moment it plays. Plain JavaScript or React.
          </p>
        </StaggerItem>

        <StaggerItem className="flex min-w-0 max-w-full flex-col items-center gap-3 sm:flex-row">
          <ButtonLink href="/docs" variant="primary" size="lg">
            <BookOpenIcon weight="fill" className="size-5" />
            Read the docs
          </ButtonLink>
          <InstallPill />
        </StaggerItem>

        <div className="mt-4 flex flex-col items-center gap-5 sm:mt-10">
          <StaggerItem>
            <p className="text-balance font-display text-small font-medium text-ink-muted">
              Pick an effect for your cursor, then click anywhere
            </p>
          </StaggerItem>
          <Tiles />
        </div>
      </Stagger>
    </section>
  );
}
