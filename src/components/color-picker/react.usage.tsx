import { useState } from "react";
import { ColorPicker } from "@krak-stack/registry/color-picker/react";

export const BrandColor = () => {
  const [color, setColor] = useState("#A855F7");
  return <ColorPicker value={color} onValueChange={setColor} />;
};
