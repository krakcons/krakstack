import { Button as ButtonPrimitive } from "@base-ui/react/button";
import type { ButtonProps } from "./index";
import "./styles.css";

export const Button = ({
  variant = "primary",
  size = "default",
  className,
  style,
  ...props
}: Omit<ButtonPrimitive.Props, "className" | "style"> & ButtonProps) => (
  <ButtonPrimitive
    data-slot="button"
    data-krak-button={variant}
    data-size={size}
    className={className ? `krak-button ${className}` : "krak-button"}
    style={style}
    {...props}
  />
);
