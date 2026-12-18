import { defineMiddleware } from "astro:middleware";
import { Liquid } from "liquidjs";

const samples = import.meta.glob<{ default: Record<string, unknown> }>(
  "@templates/*/samples/*.json",
  {
    eager: true,
  },
);

const DEFAULT_SAMPLES: Record<string, string> = {
  invoices: "open",
  payslips: "paid",
  "salary-certificates": "issued",
};

const sampleData = ({ template, sample }: { template: string; sample: string | null }) => {
  const defaultSample = DEFAULT_SAMPLES[template] ?? DEFAULT_SAMPLES.invoices;

  const { $schema: _, ...data } = (
    samples[`/src/templates/${template}/samples/${sample ?? defaultSample}.json`] ??
    samples[`/src/templates/${template}/samples/${defaultSample}.json`] ??
    samples["/src/templates/invoices/samples/open.json"]
  ).default;
  return data;
};

const liquid = new Liquid({
  outputDelimiterLeft: "[[",
  outputDelimiterRight: "]]",
  tagDelimiterLeft: "[%",
  tagDelimiterRight: "%]",
  outputEscape: "escape",
  strictVariables: true,
  lenientIf: true,
  templates: {},
});

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();

  if (!import.meta.env.DEV) {
    return response;
  }

  const sample = context.url.searchParams.get("sample");

  const [, , template = "invoices"] = context.url.pathname.split("/");

  const html = await liquid.parseAndRender(await response.text(), sampleData({ template, sample }));

  return new Response(html, response);
});
