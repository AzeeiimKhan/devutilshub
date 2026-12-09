import { ArrowDownToLine } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ToolExample, ToolWorkedExample } from "@/types/tool";

interface ToolExamplesProps {
  examples: ToolExample[];
  onSelect: (example: ToolExample) => void;
  title?: string;
  showInput?: boolean;
}

export function ToolExamples({
  examples,
  onSelect,
  title = "Start with a realistic payload.",
  showInput = false,
}: ToolExamplesProps) {
  const hasPairedInputs = examples.some(
    (example) => example.secondaryInput !== undefined,
  );
  const hasModes = examples.some((example) => example.mode !== undefined);
  const hasAlgorithms = examples.some(
    (example) => example.algorithm !== undefined,
  );

  return (
    <section className="mt-20 sm:mt-24" aria-labelledby="tool-examples-title">
      <div className="max-w-2xl">
        <p className="text-primary font-mono text-xs font-medium tracking-[0.18em] uppercase">
          Examples
        </p>
        <h2
          id="tool-examples-title"
          className="text-foreground mt-3 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl"
        >
          {title}
        </h2>
        <p className="text-muted-foreground mt-3 text-base leading-7">
          Choose an example to place it in the input panel. Nothing is sent over
          the network.
        </p>
      </div>
      <div
        className={cn(
          "mt-8 grid gap-4 sm:grid-cols-2",
          hasPairedInputs
            ? "lg:grid-cols-3"
            : hasModes || hasAlgorithms
              ? "lg:grid-cols-4"
              : "lg:grid-cols-5",
        )}
      >
        {examples.map((example) => (
          <button
            key={example.id}
            type="button"
            onClick={() => onSelect(example)}
            className="group focus-visible:ring-ring focus-visible:ring-offset-background rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            <Card className="group-hover:border-primary/35 h-full p-5 transition-colors motion-reduce:transition-none">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-foreground font-mono text-xs font-semibold">
                    {example.title}
                  </span>
                  {example.kind ? (
                    <Badge
                      variant="outline"
                      className={
                        example.kind === "valid"
                          ? "border-success/30 bg-success/8 text-success"
                          : "border-error/30 bg-error/8 text-error"
                      }
                    >
                      {example.kind}
                    </Badge>
                  ) : null}
                  {example.mode ? (
                    <Badge variant="outline">{example.mode}</Badge>
                  ) : null}
                  {example.algorithm ? (
                    <Badge variant="outline">{example.algorithm}</Badge>
                  ) : null}
                </div>
                <ArrowDownToLine
                  className="text-muted-foreground group-hover:text-primary size-4 shrink-0"
                  aria-hidden="true"
                />
              </div>
              <p className="text-muted-foreground mt-3 text-xs leading-5">
                {example.description}
              </p>
              {showInput ? (
                <code className="border-border bg-background text-foreground mt-4 block rounded-md border p-3 font-mono text-xs leading-5 break-all whitespace-pre-wrap">
                  {example.input}
                </code>
              ) : null}
            </Card>
          </button>
        ))}
      </div>
    </section>
  );
}

export function ToolWorkedExamples({
  examples,
  title = "Worked JSON examples",
  description = "Read the input and expected result together. These examples use the same parsing rules as the workspace.",
}: {
  examples: ToolWorkedExample[];
  title?: string;
  description?: string;
}) {
  return (
    <section className="mt-20 sm:mt-24" aria-labelledby="worked-examples-title">
      <p className="text-primary font-mono text-xs font-medium tracking-[0.18em] uppercase">
        Input to result
      </p>
      <h2
        id="worked-examples-title"
        className="text-foreground mt-3 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl"
      >
        {title}
      </h2>
      <p className="text-muted-foreground mt-3 max-w-3xl text-base leading-7">
        {description}
      </p>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {examples.map((example) => (
          <Card
            key={example.id}
            role="article"
            aria-labelledby={`worked-${example.id}-title`}
            className="min-w-0 p-5 sm:p-6"
          >
            <h3
              id={`worked-${example.id}-title`}
              className="text-foreground font-semibold"
            >
              {example.title}
            </h3>
            <p className="text-muted-foreground mt-3 text-sm leading-6">
              {example.description}
            </p>
            <dl className="mt-5 space-y-4">
              <div>
                <dt className="text-muted-foreground font-mono text-xs">
                  {example.secondaryInput !== undefined
                    ? "A — original"
                    : "Input"}
                </dt>
                <dd className="mt-2">
                  <pre className="border-border bg-background text-foreground overflow-x-auto rounded-md border p-3 font-mono text-xs leading-6 break-all whitespace-pre-wrap">
                    <code>{example.input}</code>
                  </pre>
                </dd>
              </div>
              {example.secondaryInput !== undefined ? (
                <div>
                  <dt className="text-muted-foreground font-mono text-xs">
                    B — target
                  </dt>
                  <dd className="mt-2">
                    <pre className="border-border bg-background text-foreground overflow-x-auto rounded-md border p-3 font-mono text-xs leading-6 break-all whitespace-pre-wrap">
                      <code>{example.secondaryInput}</code>
                    </pre>
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-muted-foreground font-mono text-xs">
                  {example.outputLabel}
                </dt>
                <dd className="mt-2">
                  <pre className="border-primary/20 bg-primary/5 text-foreground overflow-x-auto rounded-md border p-3 font-mono text-xs leading-6 break-all whitespace-pre-wrap">
                    <code>{example.output}</code>
                  </pre>
                </dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>
    </section>
  );
}
