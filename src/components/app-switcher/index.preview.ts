import { m } from "@/paraglide/messages";
export const appSwitcherExamples = () =>
  [
    {
      id: "learning",
      label: m.new_components_learning(),
      href: "#learning",
      icon: "book",
      description: m.new_components_learning_description(),
    },
    {
      id: "courses",
      label: m.new_components_courses(),
      href: "#courses",
      icon: "layers",
      description: m.new_components_courses_description(),
    },
    {
      id: "simulator",
      label: m.new_components_simulator(),
      href: "#simulator",
      icon: "messages",
      disabled: true,
    },
  ] as const;
