import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const languages = ["en", "az", "pl"];

function flatten(value, prefix = "", output = new Map()) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const [key, nested] of Object.entries(value)) {
      flatten(nested, prefix ? `${prefix}.${key}` : key, output);
    }
  } else {
    output.set(prefix, value);
  }
  return output;
}

const translations = Object.fromEntries(
  languages.map((lang) => {
    const file = join(
      projectRoot,
      "src",
      "i18n",
      "locales",
      lang,
      "translations.json",
    );
    return [lang, flatten(JSON.parse(readFileSync(file, "utf8")))];
  }),
);

const base = translations.en;
let count = 0;
for (const lang of languages.slice(1)) {
  const current = translations[lang];
  for (const key of new Set([...base.keys(), ...current.keys()])) {
    if (!base.has(key) || !current.has(key)) {
      console.error(`Missing key ${key} in ${base.has(key) ? lang : "en"}`);
      count++;
      continue;
    }
    const variables = (text) =>
      [...String(text).matchAll(/{{\s*([^}]+)\s*}}/g)]
        .map((match) => match[1].trim())
        .sort()
        .join(",");
    if (variables(base.get(key)) !== variables(current.get(key))) {
      console.error(`Interpolation mismatch in ${lang}: ${key}`);
      count++;
    }
  }
}
if (count) {
  console.error(`Locale verification failed: ${count} errors.`);
  process.exitCode = 1;
} else {
  console.log(
    `Locales OK: ${languages.join(", ")} (${base.size} aligned translation values).`,
  );
}
