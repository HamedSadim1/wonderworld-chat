import { ExternalLink, Table, Td, Th, textLinkClass } from "@/components/ui";
import { CITY } from "@/lib/constants";
import { formatHours } from "@/lib/format";
import { NL } from "@/lib/locales/nl";
import { Section, SectionHead } from "../parts";

export const Counters = () => (
  <Section id="loketten">
    <SectionHead
      title={NL.landing.countersTitle}
      intro={NL.landing.countersIntro}
    />

    <div className="mt-6 overflow-x-auto">
      <Table className="min-w-[46rem]">
        <thead>
          <tr className="border-b border-hairline text-ink-muted">
            <Th>{NL.landing.tableName}</Th>
            <Th>{NL.landing.tableType}</Th>
            <Th>{NL.landing.tableAddress}</Th>
            <Th className="pr-0">{NL.landing.tableHours}</Th>
          </tr>
        </thead>
        <tbody>
          {CITY.loketten.map((loket) => (
            <tr
              key={loket.name}
              className="border-b border-hairline align-top transition-colors hover:bg-sheet"
            >
              <Th scope="row" className="py-3 text-ink">
                {loket.name}
              </Th>
              <Td className="py-3 text-ink-muted">{loket.type}</Td>
              <Td className="py-3 text-ink-soft">{loket.address}</Td>
              <Td className="py-3 pr-0 text-ink-soft">
                {formatHours(loket.hours)}
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>

    <div className="mt-4 flex flex-col gap-2 font-sans text-sm leading-relaxed text-ink-muted">
      <p>{NL.landing.countersNote}</p>
      <p>{NL.landing.countersUnknown}</p>
      <p>
        <ExternalLink href={CITY.lokettenUrl} className={textLinkClass}>
          {NL.landing.countersLink}
        </ExternalLink>
      </p>
    </div>
  </Section>
);
