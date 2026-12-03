import { useAppForm } from "@krak-stack/registry/form/react";

export const ProfileForm = ({
  save,
}: {
  save: (profile: { name: string }) => Promise<void>;
}) => {
  const form = useAppForm({
    defaultValues: { name: "" },
    onSubmit: ({ value }: { value: { name: string } }) => save(value),
  });

  return (
    <form.AppForm>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <form.AppField name="name">
          {(field) => <field.TextField label="Name" />}
        </form.AppField>
        <form.SubmitButton />
      </form>
    </form.AppForm>
  );
};
