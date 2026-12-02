import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { buttonStyle, type ButtonProps } from "./index";
import "./states.css";

export const Button = ({
  variant,
  size,
  style,
  ...props
}: Omit<ButtonPrimitive.Props, "className" | "style"> & ButtonProps) => (
  <ButtonPrimitive
    data-slot="button"
    data-krak-button=""
    style={buttonStyle({ variant, size, style })}
    {...props}
  />
);
