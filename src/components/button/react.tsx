import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { webButtonStyles, type ButtonProps } from "./index";
import "./states.css";

export const Button = ({
  variant = "primary",
  size,
  style,
  ...props
}: Omit<ButtonPrimitive.Props, "className" | "style"> & ButtonProps) => (
  <ButtonPrimitive
    data-slot="button"
    data-krak-button={variant}
    style={webButtonStyles({ variant, size, style })}
    {...props}
  />
);
