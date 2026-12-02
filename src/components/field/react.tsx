import { type ComponentProps, type ReactNode, useId } from "react";
import type { FieldOptions } from "./index";
import "./styles.css";

type FieldProps = FieldOptions & {
  id?: string | undefined;
  label: ReactNode;
} & (
    | ({ type: "textarea" } & Omit<ComponentProps<"textarea">, "id">)
    | ({ type: "text" | "email" } & Omit<
        ComponentProps<"input">,
        "id" | "type"
      >)
  );

export const Field = ({
  id,
  label,
  className,
  hideLabel,
  description,
  error,
  "aria-describedby": describedBy,
  ...control
}: FieldProps) => {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-description`;
  const errorId = `${controlId}-error`;
  const attributes = {
    id: controlId,
    "aria-describedby":
      [describedBy, description && descriptionId, error && errorId]
        .filter(Boolean)
        .join(" ") || undefined,
    "aria-invalid": error ? true : control["aria-invalid"],
    className: className
      ? `krak-field-control ${className}`
      : "krak-field-control",
  };
  const element = (() => {
    if (control.type === "textarea") {
      const { type: _type, ...props } = control;
      return <textarea {...props} {...attributes} />;
    }
    return <input {...control} {...attributes} />;
  })();

  return (
    <div className="krak-field">
      <label
        htmlFor={controlId}
        className="krak-field-label"
        data-hidden={hideLabel ? "" : undefined}
      >
        {label}
      </label>
      {element}
      {description && (
        <p id={descriptionId} className="krak-field-description">
          {description}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="krak-field-error">
          {error}
        </p>
      )}
    </div>
  );
};
