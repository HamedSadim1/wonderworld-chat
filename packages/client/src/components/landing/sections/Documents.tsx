import { ExternalLink } from "@/components/ui";
import { CITY } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { Section, SectionHead } from "../parts";

export const Documents = () => (
  <Section id="documenten">
    <SectionHead
      title={NL.landing.documentsTitle}
      intro={NL.landing.documentsIntro}
    />

    <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <table className="w-full border-collapse text-left font-sans text-sm">
          <thead>
            <tr className="border-b border-hairline text-ink-muted">
              <th scope="col" className="py-2 pr-4 font-medium">
                {NL.landing.documentName}
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                {NL.landing.priceLabel}
              </th>
            </tr>
          </thead>
          <tbody>
            {CITY.documents.map((document) => (
              <tr key={document.name} className="border-b border-hairline">
                <th scope="row" className="py-2.5 pr-4 font-normal text-ink">
                  {document.name}
                </th>
                <td className="py-2.5 text-right tabular-nums text-ink">
                  {document.price}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 font-sans text-sm">
          <ExternalLink
            href={CITY.pricesUrl}
            className="font-medium text-red underline-offset-4 hover:underline"
          >
            {NL.landing.documentsLink}
          </ExternalLink>
        </p>
      </div>

      <div className="border-t border-hairline pt-4 lg:border-t-0 lg:pt-0">
        <h3 className="font-sans text-[1.125rem] font-semibold tracking-tight text-ink">
          {NL.landing.stepsTitle}
        </h3>
        <ol className="mt-4">
          {NL.landing.steps.map((step, index) => (
            <li key={step.title} className="border-t border-hairline pt-3 pb-3">
              <p className="font-sans text-sm font-semibold text-ink">
                <span className="mr-2 tabular-nums text-red">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {step.title}
              </p>
              <p className="mt-1 font-sans text-sm leading-relaxed text-ink-muted">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </Section>
);
