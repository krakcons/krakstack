import { useState } from "react";
import { ColorInput } from "./react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { colorPreviewProps, initialPreviewColor } from "./index.preview";

export const Preview = () => {
  const [color, setColor] = useState(initialPreviewColor);
  const { title, description, className } = colorPreviewProps();

  return (
    <Card className="bg-[var(--surface-strong)]">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-4">
        <ColorInput
          className={className}
          value={color}
          onValueChange={setColor}
        />
      </CardContent>
    </Card>
  );
};
