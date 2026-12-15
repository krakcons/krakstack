import { newEmailElement } from "@/lib/email-document/model";

export const element = newEmailElement("text", {
  id: "greeting",
  text: "Hello, {{firstName}}!",
  button: "",
  imageAlt: "",
});
