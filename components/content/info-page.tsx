import Link from "next/link";
import type { ReactNode } from "react";

import { trustPages } from "@/metadata/trust-pages";

type Section = { id: string; title: string; content: ReactNode };

export function InfoPage({
  page,
  intro,
  sections,
  updated = false,
}: {
  page: (typeof trustPages)[keyof typeof trustPages];
  intro: string;
  sections: Section[];
  updated?: boolean;
}) {
  return (
    <article className="container-shell py-10 sm:py-16">
      <header className="max-w-3xl">
        <Link
          href="/"
          className="text-primary focus-visible:ring-ring rounded-sm text-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2"
        >
          Home
        </Link>
        <p className="text-primary mt-8 font-mono text-xs font-semibold tracking-wider uppercase">
          Project & policies
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
          {page.heading}
        </h1>
        <p className="text-muted-foreground mt-5 text-base leading-8 sm:text-lg">
          {intro}
        </p>
        {updated ? (
          <p className="text-muted-foreground mt-4 text-sm">
            Last updated: <time dateTime="2026-12-10">10 December 2026</time>
          </p>
        ) : null}
      </header>

      <nav
        aria-label="Project information"
        className="border-border mt-8 flex flex-wrap gap-2 border-b pb-8"
      >
        {Object.values(trustPages).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={page.href === item.href ? "page" : undefined}
            className="border-border bg-card text-muted-foreground hover:text-foreground focus-visible:ring-ring aria-[current=page]:border-primary/50 aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary rounded-lg border px-4 py-2.5 text-sm transition-colors outline-none focus-visible:ring-2"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-24">
          <nav
            aria-label="On this page"
            className="border-border bg-card/60 rounded-xl border p-5"
          >
            <h2 className="text-foreground font-mono text-xs font-semibold tracking-wider uppercase">
              On this page
            </h2>
            <ul className="mt-4 space-y-3">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-muted-foreground hover:text-primary focus-visible:ring-ring rounded-sm text-sm leading-6 outline-none focus-visible:ring-2"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="max-w-3xl min-w-0 space-y-10 pb-8 sm:space-y-12">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className="scroll-mt-24"
            >
              <h2
                id={`${section.id}-heading`}
                className="text-xl font-semibold tracking-tight sm:text-2xl"
              >
                {section.title}
              </h2>
              <div className="text-muted-foreground [&_a]:text-primary [&_a]:focus-visible:ring-ring [&_strong]:text-foreground mt-4 space-y-4 text-base leading-7 wrap-break-word [&_a]:rounded-sm [&_a]:underline [&_a]:underline-offset-4 [&_a]:outline-none [&_a]:focus-visible:ring-2 [&_li]:pl-1 [&_strong]:font-medium [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                {section.content}
              </div>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
