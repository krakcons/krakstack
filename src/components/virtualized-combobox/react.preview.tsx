import { useState } from "react";
import { FileText } from "lucide-react";

import { VirtualizedCombobox, type VirtualizedComboboxOption } from "./react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { previewExamples } from "./index.preview";

export function Preview() {
  const [value, setValue] = useState<VirtualizedComboboxOption | null>(null);
  const [values, setValues] = useState<VirtualizedComboboxOption[]>([]);
  const [detail, setDetail] = useState<VirtualizedComboboxOption | null>(null);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {previewExamples().map(({ key, title, description, props }) => (
        <Card
          key={key}
          data-preview-frame=""
          className="bg-[var(--surface-strong)]"
        >
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>
            {props.multiple ? (
              <VirtualizedCombobox
                {...props}
                onValueChange={setValues}
                value={values}
              />
            ) : (
              <VirtualizedCombobox
                {...props}
                items={
                  key === "details"
                    ? props.items.map((item) =>
                        item.value === "guide"
                          ? { ...item, icon: <FileText /> }
                          : item,
                      )
                    : props.items
                }
                onValueChange={key === "details" ? setDetail : setValue}
                value={key === "details" ? detail : value}
              />
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
