import { Schema } from "effect";

export const AssetHttpUrl = Schema.String.check(
  Schema.makeFilter((value) => {
    if (!/^https?:\/\/[^/]/i.test(value) || /[\s\\]/u.test(value)) return false;
    try {
      const url = new URL(value);
      return !url.username && !url.password;
    } catch {
      return false;
    }
  }),
).annotate({ identifier: "AssetHttpUrl" });

export const AssetRelativeUrl = Schema.String.check(
  Schema.isPattern(/^\/(?!\/)[^\s\\]*$/u),
).annotate({ identifier: "AssetRelativeUrl" });
