import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { InstallPill } from "@/components/ui/install-pill";
import { CodeTabs } from "./code-tabs";
import { SectionHead } from "./section-head";

const STEPS = [
  {
    title: "Install",
    body: "The shadcn CLI copies the source into your project. No dependencies.",
  },
  {
    title: "Import an effect",
    body: "Each effect is its own import, so only the ones you use ship.",
  },
  {
    title: "Pick a trigger",
    body: "One call binds it to the page or to an element. It returns a function that stops it.",
  },
];

/** The quick start: three steps beside the code they add up to. */
export function QuickStart() {
  return (
    <section className="flex flex-col gap-7 sm:gap-12">
      <SectionHead eyebrow="Getting started" title="Three steps to your first spark.">
        The same code works in plain JavaScript and in React.
      </SectionHead>
      <Stagger
        play="view"
        gap={0.08}
        className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-12"
      >
        <ol className="flex flex-col gap-6">
          {STEPS.map((step, i) => (
            <StaggerItem key={step.title} as="li" className="flex gap-4">
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-surface font-display text-small font-semibold text-ink ring-1 ring-stroke"
              >
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-col items-start gap-1.5 pt-1">
                <h3 className="font-display text-body font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="text-small text-ink-secondary">{step.body}</p>
                {i === 0 ? (
                  <div className="mt-2 max-w-full">
                    <InstallPill />
                  </div>
                ) : null}
              </div>
            </StaggerItem>
          ))}
        </ol>
        <StaggerItem className="min-w-0">
          <CodeTabs />
        </StaggerItem>
      </Stagger>
    </section>
  );
}
