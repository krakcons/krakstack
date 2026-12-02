import { useAtomValue } from "@effect/atom-react";
import { FormBuilder, FormReact } from "@lucas-barake/effect-form-react";
import { Schema, type Effect } from "effect";
import { useState } from "react";
import {
  SubmitButton,
  SubmitError,
  TextField,
} from "@krak-stack/registry/effect-form/react";

const builder = FormBuilder.empty.addField("name", Schema.String);

export const ProfileForm = ({
  save,
}: {
  save: (profile: { name: string }) => Effect.Effect<void, Error>;
}) => {
  const [form] = useState(() =>
    FormReact.make(builder, {
      fields: { name: TextField },
      onSubmit: (_, { decoded }) => save(decoded),
    }),
  );
  const result = useAtomValue(form.submit);

  return (
    <form.Initialize defaultValues={{ name: "" }}>
      <form.name label="Name" />
      <SubmitError result={result} />
      <SubmitButton form={form} />
    </form.Initialize>
  );
};
