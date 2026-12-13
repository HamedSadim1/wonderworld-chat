import { ExternalLink } from "@/components/ui";
import { CITY } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { Section, SectionHead } from "../parts";

export const Counters = () => (
  <Section id="loketten">
    <SectionHead
      title={NL.landing.countersTitle}
      intro={NL.landing.countersIntro}
    />

    <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[46rem] border-collapse text-left font-sans text-sm">
        <thead>
          <tr className="border-b border-hairline text-ink-muted">
            <th scope="col" className="py-2 pr-4 font-medium">
              {NL.landing.tableName}
            </th>
            <th scope="col" className="py-2 pr-4 font-medium">
              {NL.landing.tableType}
            </th>
            <th scope="col" className="py-2 pr-4 font-medium">
              {NL.landing.tableAddress}
            </th>
            <th scope="col" className="py-2 font-medium">
              {NL.landing.tableHours}
            </th>
          </tr>
        </thead>
        <tbody>
          {CITY.loketten.map((loket) => (
            <tr
              key={loket.name}
              className="border-b border-hairline align-top transition-colors hover:bg-sheet"
            >
              <th scope="row" className="py-3 pr-4 font-medium text-ink">
                {loket.name}
              </th>
              <td className="py-3 pr-4 text-ink-muted">{loket.type}</td>
              <td className="py-3 pr-4 text-ink-soft">{loket.address}</td>
              <td className="py-3 text-ink-soft">
                {loket.hours.replaceAll(" · ", ", ")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div className="mt-4 flex flex-col gap-2 font-sans text-sm leading-relaxed text-ink-muted">
      <p>{NL.landing.countersNote}</p>
      <p>{NL.landing.countersUnknown}</p>
      <p>
        <ExternalLink
          href={CITY.lokettenUrl}
          className="font-medium text-red underline-offset-4 hover:underline"
        >
          {NL.landing.countersLink}
        </ExternalLink>
      </p>
    </div>
  </Section>
);
