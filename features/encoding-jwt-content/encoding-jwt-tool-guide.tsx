import { Card } from "@/components/ui/card";
import { ToolWorkedExamples } from "@/features/tool-engine/components/tool-examples";
import { getEncodingJwtGuide } from "./content";

export function EncodingJwtToolGuide({ slug }: { slug: string }) {
  const guide = getEncodingJwtGuide(slug);
  if (!guide) return null;

  return (
    <>
      <section
        className="mt-20 sm:mt-24"
        aria-labelledby="encoding-jwt-guide-title"
      >
        <p className="text-primary font-mono text-xs font-medium tracking-[0.18em] uppercase">
          How to use this tool
        </p>
        <h2
          id="encoding-jwt-guide-title"
          className="text-foreground mt-3 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl"
        >
          {guide.title}
        </h2>
        <p className="text-muted-foreground mt-4 max-w-3xl text-base leading-7">
          {guide.introduction}
        </p>
        <ol className="text-muted-foreground mt-6 max-w-3xl list-decimal space-y-3 pl-5 text-sm leading-7">
          {guide.steps.map((step) => (
            <li key={step} className="pl-1 break-words">
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {guide.notes.map((note) => (
            <Card key={note.title} className="min-w-0 p-5">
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
      <ToolWorkedExamples
        examples={guide.examples}
        title={
          slug === "jwt-decoder"
            ? "Worked JWT examples"
            : "Worked encoding examples"
        }
        description={
          slug === "jwt-decoder"
            ? "These excerpts show decoded information, not verified claims. The demonstration signatures have not been verified."
            : "Compare each input with the expected output or rejection from the workspace."
        }
      />
    </>
  );
}
