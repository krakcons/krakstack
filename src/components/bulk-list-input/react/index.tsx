import { Upload } from "lucide-react";
import { useRef, type ComponentProps, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { resolveBulkListInputClasses } from "../classes";
import type { BulkListInputSharedProps } from "../schema";

export { parseBulkList, type BulkListResult } from "../index";

export type BulkListInputProps = Omit<
  ComponentProps<typeof Textarea>,
  keyof BulkListInputSharedProps | "defaultValue" | "onChange" | "children"
> &
  Omit<BulkListInputSharedProps, "files" | "label"> & {
    onValueChange: (value: string) => void;
    label?: ReactNode;
    files?: NonNullable<BulkListInputSharedProps["files"]> & {
      onSelect: (files: readonly File[]) => void;
    };
  };

export const BulkListInput = ({
  classes: classOverrides,
  value,
  onValueChange,
  label,
  files,
  disabled,
  readOnly,
  containerClassName,
  ...props
}: BulkListInputProps) => {
  const bulkListInputClasses = resolveBulkListInputClasses(classOverrides);
  const input = useRef<HTMLInputElement>(null);
  const filesDisabled = disabled || readOnly || files?.disabled;
  return (
    <div
      data-slot="bulk-list-input"
      className={cn(bulkListInputClasses.root, containerClassName)}
      onDragOver={(event) => {
        if (files && event.dataTransfer.types.includes("Files"))
          event.preventDefault();
      }}
      onDrop={(event) => {
        if (!files || !event.dataTransfer.files.length) return;
        event.preventDefault();
        if (!filesDisabled)
          files.onSelect(Array.from(event.dataTransfer.files));
      }}
    >
      {label || files ? (
        <div
          data-slot="bulk-list-header"
          className="flex flex-wrap items-center justify-between gap-2"
        >
          {label}
          {files ? (
            <>
              <input
                ref={input}
                type="file"
                className="hidden"
                accept={files.accept}
                multiple={files.multiple}
                disabled={filesDisabled}
                onChange={(event) => {
                  const selected = Array.from(event.target.files ?? []);
                  event.target.value = "";
                  if (selected.length && !filesDisabled)
                    files.onSelect(selected);
                }}
              />
              <Button
                data-component="bulk-list-upload"
                type="button"
                variant="outline"
                size="sm"
                disabled={filesDisabled}
                onClick={() => input.current?.click()}
              >
                <Upload aria-hidden="true" />
                {files.label}
              </Button>
            </>
          ) : null}
        </div>
      ) : null}
      <Textarea
        {...props}
        data-component="bulk-list-textarea"
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(event) => onValueChange(event.target.value)}
      />
    </div>
  );
};
