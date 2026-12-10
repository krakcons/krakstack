"use client";

import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type CsvSourceColumn = {
  header?: string;
  sample?: string;
};

export type CsvDestinationField<FieldId extends string = string> = {
  id: FieldId;
  label: string;
  required?: boolean;
};

export type CsvColumnMapping<FieldId extends string = string> = {
  hasHeader: boolean;
  columns: Readonly<Partial<Record<FieldId, number>>>;
};

export type CsvColumnMapperMessages = {
  legend: string;
  hasHeader: string;
  ignoreColumn: string;
  required: string;
  sourceColumn: string;
  importAs: string;
  sample: string;
  columnNumber: (position: number) => string;
  mappedCount: (mapped: number, total: number) => string;
  missingRequired: (fields: string) => string;
};

const english: CsvColumnMapperMessages = {
  legend: "Map CSV columns",
  hasHeader: "First row contains column headers",
  ignoreColumn: "— Ignore —",
  required: "(required)",
  sourceColumn: "CSV column",
  importAs: "Import as",
  sample: "Sample",
  columnNumber: (position) => `Column ${position}`,
  mappedCount: (mapped, total) => `${mapped} of ${total} columns mapped`,
  missingRequired: (fields) => `Map the required fields: ${fields}`,
};

const french: CsvColumnMapperMessages = {
  legend: "Associer les colonnes du fichier CSV",
  hasHeader: "La première ligne contient les en-têtes de colonnes",
  ignoreColumn: "— Ignorer —",
  required: "(obligatoire)",
  sourceColumn: "Colonne CSV",
  importAs: "Importer dans",
  sample: "Exemple",
  columnNumber: (position) => `Colonne ${position}`,
  mappedCount: (mapped, total) => `${mapped} / ${total} colonnes associées`,
  missingRequired: (fields) => `Associez les champs obligatoires : ${fields}`,
};

export type CsvColumnMapperProps<FieldId extends string = string> = {
  sourceColumns: readonly CsvSourceColumn[];
  fields: readonly CsvDestinationField<FieldId>[];
  value: CsvColumnMapping<FieldId>;
  onValueChange: (value: CsvColumnMapping<FieldId>) => void;
  disabled?: boolean;
  locale?: string;
  messages?: Partial<CsvColumnMapperMessages>;
  className?: string;
};

const unmapped = -1;

export const CsvColumnMapper = <FieldId extends string>({
  sourceColumns,
  fields,
  value,
  onValueChange,
  disabled,
  locale,
  messages,
  className,
}: CsvColumnMapperProps<FieldId>) => {
  const id = useId();
  const language = useKrakstackLocale(locale).toLowerCase().split("-")[0];
  const copy = { ...(language === "fr" ? french : english), ...messages };
  const mappedFields = new Map<number, FieldId>();
  for (const { id: fieldId } of fields) {
    const column = value.columns[fieldId];
    if (column !== undefined && sourceColumns[column]) {
      mappedFields.set(column, fieldId);
    }
  }
  const missingRequired = fields.filter(({ id: fieldId, required }) => {
    const column = value.columns[fieldId];
    return (
      required && (column === undefined || mappedFields.get(column) !== fieldId)
    );
  });
  const options = [
    { value: unmapped, label: copy.ignoreColumn },
    ...fields.map(({ id: fieldId, label, required }) => ({
      value: fieldId,
      label: required ? `${label} ${copy.required}` : label,
    })),
  ];

  const assign = (
    column: number,
    fieldId: FieldId | typeof unmapped | null,
  ) => {
    const columns = { ...value.columns };
    const previousField = mappedFields.get(column);
    if (previousField !== undefined) delete columns[previousField];
    if (fieldId === null || fieldId === unmapped) {
      onValueChange({ ...value, columns });
      return;
    }
    const previousColumn = columns[fieldId];
    if (previousField !== undefined && previousColumn !== undefined) {
      onValueChange({
        ...value,
        columns: {
          ...columns,
          [previousField]: previousColumn,
          [fieldId]: column,
        },
      });
      return;
    }
    onValueChange({ ...value, columns: { ...columns, [fieldId]: column } });
  };

  return (
    <fieldset
      data-slot="csv-column-mapper"
      className={cn("min-w-0 space-y-4", className)}
      disabled={disabled}
    >
      <legend className="sr-only">{copy.legend}</legend>
      <div className="flex items-center gap-3">
        <Checkbox
          id={`${id}-header`}
          checked={value.hasHeader}
          disabled={disabled}
          onCheckedChange={(hasHeader) =>
            onValueChange({ ...value, hasHeader })
          }
        />
        <label htmlFor={`${id}-header`} className="text-sm">
          {copy.hasHeader}
        </label>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <div
          aria-hidden="true"
          className="bg-muted/50 text-muted-foreground hidden grid-cols-2 gap-4 border-b px-4 py-2 text-xs font-medium sm:grid"
        >
          <span>{copy.sourceColumn}</span>
          <span>{copy.importAs}</span>
        </div>
        <ol className="divide-y">
          {sourceColumns.map(({ header, sample }, column) => {
            const columnId = `${id}-column-${column}`;
            const title = value.hasHeader && header?.trim();
            const example = value.hasHeader
              ? sample?.trim()
              : header?.trim() || sample?.trim();
            const selected = mappedFields.get(column) ?? unmapped;
            return (
              <li
                key={columnId}
                className="grid min-w-0 items-center gap-2 px-4 py-3 sm:grid-cols-2 sm:gap-4"
              >
                <div className="min-w-0 space-y-0.5">
                  <div
                    id={columnId}
                    className="flex flex-wrap items-baseline gap-x-2 text-sm"
                  >
                    <span className="text-muted-foreground text-xs font-medium tabular-nums">
                      {copy.columnNumber(column + 1)}
                    </span>
                    {title && (
                      <>
                        {" "}
                        <span className="font-medium wrap-anywhere">
                          {title}
                        </span>
                      </>
                    )}
                  </div>
                  {example && (
                    <p
                      id={`${columnId}-sample`}
                      className="text-muted-foreground text-xs wrap-anywhere"
                    >
                      {copy.sample}: {example}
                    </p>
                  )}
                </div>
                <Select<FieldId | typeof unmapped>
                  items={options}
                  value={selected}
                  disabled={disabled}
                  onValueChange={(fieldId) => assign(column, fieldId)}
                >
                  <SelectTrigger
                    aria-labelledby={`${id}-import-as ${columnId}`}
                    aria-describedby={
                      example ? `${columnId}-sample` : undefined
                    }
                    className="w-full min-w-0"
                  >
                    <SelectValue className="min-w-0">
                      <span className="truncate">
                        {options.find(({ value }) => value === selected)?.label}
                      </span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {options.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="min-w-0 wrap-anywhere whitespace-normal">
                          {option.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </li>
            );
          })}
        </ol>
        <div
          role="status"
          className="bg-muted/50 text-muted-foreground space-y-1 border-t px-4 py-2.5 text-xs"
        >
          <p>{copy.mappedCount(mappedFields.size, sourceColumns.length)}</p>
          {missingRequired.length > 0 && (
            <p className="text-destructive font-medium">
              {copy.missingRequired(
                missingRequired.map(({ label }) => label).join(", "),
              )}
            </p>
          )}
        </div>
      </div>
      <span id={`${id}-import-as`} className="sr-only">
        {copy.importAs}
      </span>
    </fieldset>
  );
};
