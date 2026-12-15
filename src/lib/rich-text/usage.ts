import { richTextFromString, richTextPlainText } from "@/lib/rich-text/model";

export const document = richTextFromString("Hello");
export const plainText = richTextPlainText(document);
