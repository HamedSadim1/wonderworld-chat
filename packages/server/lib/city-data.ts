import {
  CONTACT,
  DISTRICTS,
  DOCUMENTEN,
  LOKETTEN,
} from "../../shared/index.js";
import { buildOpeningSection } from "./openings.js";

const bullet = (lines: string[]) => lines.join("\n");

const contactBlock = () =>
  bullet([
    `- Telefoon: ${CONTACT.phone}, elke werkdag van 9 tot 17 uur.`,
    `- E-mail: ${CONTACT.email}`,
    `- Website: ${CONTACT.website}`,
    `- Een probleem melden (afval, schade, overlast, lawaai): ${CONTACT.meldingenUrl}`,
    `- Adressen en openingsuren van alle diensten: ${CONTACT.addressesUrl}`,
    `- Afspraak of aanvraag: ${CONTACT.productsUrl}`,
    `- Het e-loket: ${CONTACT.eLoketUrl}`,
  ]);

const districtTable = () =>
  bullet([
    "| District                    | Postcode  |",
    "| --------------------------- | --------- |",
    ...DISTRICTS.map(
      ({ name, postal }) => `| ${name.padEnd(27)} | ${postal.padEnd(9)} |`
    ),
  ]);

const lokettenIntro = () => {
  const regio = LOKETTEN.filter((loket) => loket.type === "regioloket");
  const stad = LOKETTEN.filter((loket) => loket.type === "stadsloket");

  return `Antwerpen heeft ${LOKETTEN.length} loketten: ${regio.length} regioloketten (${regio
    .map((loket) => loket.name)
    .join(", ")}) en ${stad.length} stadsloketten (${stad
    .map((loket) => loket.name)
    .join(", ")}).`;
};

const loketTable = () =>
  bullet([
    "| Loket                       | Type       | Adres                                        |",
    "| --------------------------- | ---------- | -------------------------------------------- |",
    ...LOKETTEN.map(
      ({ name, type, address }) =>
        `| ${name.padEnd(27)} | ${type.padEnd(10)} | ${address.padEnd(44)} |`
    ),
  ]);

const priceTable = () =>
  bullet([
    "| Document                             | Prijs                       |",
    "| ------------------------------------ | --------------------------- |",
    ...DOCUMENTEN.map(
      ({ name, price }) => `| ${name.padEnd(36)} | ${price.padEnd(27)} |`
    ),
  ]);

/**
 * Fill the data blocks of the prompt from the shared city list. The markdown
 * keeps the prose; every number and address comes from one place.
 */
export const renderCityData = (markdown: string): string =>
  markdown
    .replace("{{contact}}", contactBlock())
    .replace("{{districten}}", districtTable())
    .replace("{{lokettenIntro}}", lokettenIntro())
    .replace("{{loketten}}", loketTable())
    .replace("{{prijzen}}", priceTable())
    .replace("{{openingsuren}}", buildOpeningSection());
