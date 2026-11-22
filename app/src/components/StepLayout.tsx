import type { ReactNode } from "react";

type StepLayoutProps = {
  step: 1 | 2 | 3;
  title: string;
  help: string;
  intro?: string;
  children?: ReactNode;
};

// The frame shared by all three steps: optional intro, progress label, heading, and help text.
export default function StepLayout({ step, title, help, intro, children }: StepLayoutProps) {
  return (
    <main className="mx-auto max-w-[560px] px-4 py-10">
      {intro && <p className="mb-5 font-sans text-[15px] leading-[1.4] text-ink">{intro}</p>}
      <p className="font-sans text-[13px] font-semibold uppercase tracking-[.04em] text-rust">
        Step {step} of 3
      </p>
      <h1 className="mt-1.5 mb-2 text-[34px] leading-[1.15] font-medium">{title}</h1>
      <p className="mb-6 text-muted [overflow-wrap:anywhere]">{help}</p>
      {children}
    </main>
  );
}
