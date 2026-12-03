import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";

export const copyValuePreviewExamples = () => {
  const locale = getLocale();
  const keyProps = {
    label: m.new_components_example_key(),
    value: "example_key_not_a_real_credential",
    secret: true,
    autoHideDelay: 5000,
    locale,
  };

  return [
    {
      key: "contact-email",
      icon: "mail",
      props: {
        label: m.new_components_example_contact_email(),
        value: "support@example.com",
        showLabel: true,
        locale,
      },
    },
    {
      key: "example-url",
      icon: undefined,
      props: {
        label: m.new_components_example_url(),
        value: "https://example.com",
        locale,
      },
    },
    { key: "example-key", icon: undefined, props: keyProps },
    {
      key: "ghost-key",
      icon: undefined,
      props: { ...keyProps, variant: "ghost" },
    },
    {
      key: "disabled-key",
      icon: undefined,
      props: {
        label: m.new_components_disabled_key(),
        value: "example_disabled_value",
        secret: true,
        disabled: true,
        locale,
      },
    },
  ] as const;
};
