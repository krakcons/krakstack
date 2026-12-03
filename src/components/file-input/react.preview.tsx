import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileInput } from "./react";
import { filePickerExamples } from "./index.preview";

export const Preview = () => {
  const [picked, setPicked] = useState<
    Partial<Record<string, readonly File[]>>
  >({});
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {filePickerExamples().map(({ key, title, description, props }) => {
        const files = picked[key] ?? [];
        const update = (next: readonly File[]) =>
          setPicked((current) => ({ ...current, [key]: next }));
        const multiple = key === "multiple";
        const file = multiple ? undefined : files[0];
        return (
          <Card
            key={key}
            data-preview-frame=""
            className={`bg-[var(--surface-strong)] ${multiple ? "lg:col-span-2" : ""}`}
          >
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
              <FileInput
                {...props}
                canClear={files.length > 0}
                file={file}
                files={multiple ? files : undefined}
                title={file?.name ?? title}
                onChange={(value) => update([value])}
                onFilesChange={update}
                onClear={() => update([])}
              />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
