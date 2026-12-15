import { MAX_JSON_PROCESSING_DEPTH } from "@/features/json-formatter/lib/json-processing";
import { Card } from "@/components/ui/card";
import { ToolWorkedExamples } from "@/features/tool-engine/components/tool-examples";
import { getJsonGuide } from "./content";

export function JsonToolGuide({ slug }: { slug: string }) {
  const guide = getJsonGuide(slug);
  if (!guide) return null;

  return (
    <>
      <section className="mt-20 sm:mt-24" aria-labelledby="json-guide-title">
        <p className="text-primary font-mono text-xs font-medium tracking-[0.18em] uppercase">
          How to use this tool
        </p>
        <h2
          id="json-guide-title"
          className="text-foreground mt-3 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl"
        >
          {guide.title}
        </h2>
        <p className="text-muted-foreground mt-4 max-w-3xl text-base leading-7">
          {guide.introduction}
        </p>
        <ol className="text-muted-foreground mt-6 max-w-3xl list-decimal space-y-3 pl-5 text-sm leading-7">
          {guide.steps.map((step) => (
            <li key={step} className="pl-1">
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {guide.notes.map((note) => (
            <Card key={note.title} className="p-5">
              <h3 className="text-foreground text-base font-semibold">
                {note.title}
              </h3>
              <p className="text-muted-foreground mt-3 text-sm leading-7">
                {note.description}
              </p>
            </Card>
          ))}
        </div>
      </section>
      <ToolWorkedExamples examples={guide.examples} />
      <section
        className="border-warning/25 bg-warning/5 mt-10 rounded-xl border p-5 sm:p-6"
        aria-labelledby="json-browser-limits-title"
      >
        <h2
          id="json-browser-limits-title"
          className="text-foreground text-lg font-semibold"
        >
          Browser and nesting limits
        </h2>
        <p className="text-muted-foreground mt-3 max-w-3xl text-sm leading-7">
          Formatting, minifying, validation previews and comparison support up
          to {MAX_JSON_PROCESSING_DEPTH.toLocaleString("en-US")} nested arrays
          or objects along any root-to-leaf path. A primitive root has depth 0;
          each array or object adds one level. Deeper documents show a
          processing-limit message, not a syntax verdict. The Formatter&#39;s
          Validate action checks syntax only. No maximum input size is
          guaranteed: large documents can still exceed browser memory or other
          implementation limits. Keep a copy of your source and use smaller,
          representative documents when possible.
        </p>
      </section>
    </>
  );
}
