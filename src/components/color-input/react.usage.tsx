import { useState } from "react";
import { ColorInput } from "@krak-stack/registry/color-input/react";

export const BrandColor = () => {
  const [color, setColor] = useState("#A855F7");
  return <ColorInput value={color} onValueChange={setColor} />;
};
