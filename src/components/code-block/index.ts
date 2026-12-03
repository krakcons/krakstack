import { createThemeCss } from "@tanstack/highlight/theme";
import { githubDarkTheme } from "@tanstack/highlight/themes/github-dark";
import { githubLightTheme } from "@tanstack/highlight/themes/github-light";
import type { CodeBlockMessages, CodeBlockMessageTranslations } from "./schema";

export const codeThemeCss = `${createThemeCss({
  light: githubLightTheme,
  dark: githubDarkTheme,
  lightSelector: "[data-code-theme]",
  darkSelector: ".dark [data-code-theme]",
  codeBlockSelector: "[data-code-theme] pre.th-code",
  lineNumbersSelector: "[data-code-theme] .th-code--line-numbers",
})}
[data-code-theme] pre.th-code {
  margin: 0;
  overflow: visible;
  background: transparent;
  font: inherit;
  color: inherit;
}
[data-code-theme] pre.th-code code { font: inherit; }`;

const messages = {
  en: {
    codeDescription: (language: string) => `${language} code`,
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed",
  },
  fr: {
    codeDescription: (language: string) => `code ${language}`,
    copy: "Copier",
    copied: "Copié",
    copyFailed: "Échec de la copie",
  },
} satisfies Record<"en" | "fr", CodeBlockMessages>;

export const codeBlockMessages = (
  locale = "en",
  translations?: CodeBlockMessageTranslations,
): CodeBlockMessages => ({
  ...(locale.startsWith("fr") ? messages.fr : messages.en),
  ...translations?.[locale.split("-")[0] ?? locale],
  ...translations?.[locale],
});

export const codeLanguage = (language = "text") =>
  language.toLowerCase() || "text";
