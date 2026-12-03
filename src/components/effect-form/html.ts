import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Html } from "effect/ui/html";
import { renderForm, SubmitForm } from "../form/html";
import {
  layerFromEffectSchema,
  effectFormBehaviours,
  effectFormOptions,
} from "./index";

export { layerFromEffectSchema, SubmitForm };
export type {
  FormField,
  FormIssue,
  FormProps,
  FormValues,
} from "../form/schema";

export const EffectForm = Html.component({
  ...effectFormOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...effectFormBehaviours,
  view: (h, model) =>
    renderForm(
      h,
      { ...h.props, dirtyOnly: h.props.dirtyOnly ?? true },
      model,
      h.props.locale ?? h.reads.localeConfig?.locale ?? "en",
    ),
});
