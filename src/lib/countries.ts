import {
  getCountries,
  getCountryCallingCode,
  type CountryCode,
} from "libphonenumber-js";

export type Country = {
  iso: string;
  name: string;
  dialCode: string;
  flag: string;
};

const PRIORITY_ISOS = ["NG", "GB", "US", "GH", "KE", "ZA"] as const;

const regionNames =
  typeof Intl !== "undefined"
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

function isoToFlag(iso: string) {
  return iso
    .toUpperCase()
    .replace(/./g, (char) =>
      String.fromCodePoint(127397 + char.charCodeAt(0))
    );
}

function getCountryName(iso: string) {
  return regionNames?.of(iso) ?? iso;
}

function toCountry(iso: CountryCode): Country {
  return {
    iso,
    name: getCountryName(iso),
    dialCode: `+${getCountryCallingCode(iso)}`,
    flag: isoToFlag(iso),
  };
}

function buildCountries(): Country[] {
  const all = getCountries()
    .map(toCountry)
    .sort((a, b) => a.name.localeCompare(b.name));

  const priority = PRIORITY_ISOS.map((iso) =>
    all.find((country) => country.iso === iso)
  ).filter(Boolean) as Country[];

  const prioritySet = new Set(PRIORITY_ISOS);
  const rest = all.filter((country) => !prioritySet.has(country.iso as (typeof PRIORITY_ISOS)[number]));

  return [...priority, ...rest];
}

export const COUNTRIES: Country[] = buildCountries();

export function getCountryByIso(iso: string) {
  return COUNTRIES.find((country) => country.iso === iso) ?? COUNTRIES[0];
}

export function getCountryByDialCode(dialCode: string) {
  return (
    COUNTRIES.find((country) => country.dialCode === dialCode) ?? COUNTRIES[0]
  );
}

export function searchCountries(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return COUNTRIES;

  return COUNTRIES.filter(
    (country) =>
      country.name.toLowerCase().includes(q) ||
      country.dialCode.includes(q) ||
      country.iso.toLowerCase().includes(q)
  );
}

/** Match API/profile values stored as ISO code or English country name. */
export function findCountryByStoredValue(stored: string | undefined | null) {
  const raw = stored?.trim();
  if (!raw) return undefined;
  const byIso = COUNTRIES.find(
    (country) => country.iso.toUpperCase() === raw.toUpperCase(),
  );
  if (byIso) return byIso;
  const lower = raw.toLowerCase();
  return COUNTRIES.find((country) => country.name.toLowerCase() === lower);
}
