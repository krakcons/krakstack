import { useId, useState, type ReactElement } from "react";
import { ListFilter, RotateCcw } from "lucide-react";
import { Schema } from "effect";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MenubarTrigger } from "@/components/ui/menubar";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { React } from "@/lib/effect-ui-adapter/react";
import { cn } from "@/lib/utils";
import {
  FilterEditorMessage as Message,
  filterEditorBehaviours,
  filterEditorOptions,
  filterMessages,
  toggleFilterValue,
  activeFieldFilters,
  filterOperators,
} from "../index";
import {
  TextFilterOperator,
  type ColumnFilter,
  type FilterButtonProps as FilterButtonOptions,
  type FilterLabels,
} from "../schema";

export { FilterSchema } from "../schema";
export type { FilterField, FilterLabels } from "../schema";
export type FilterButtonProps = FilterButtonOptions & {
  trigger?: ReactElement;
};

type Classes = Partial<
  Record<
    | "trigger"
    | "content"
    | "subContent"
    | "label"
    | "item"
    | "separator"
    | "subTrigger"
    | "input"
    | "select",
    string | undefined
  >
>;
type EditorProps = typeof filterEditorOptions.props.Type;

const EditorModel = React.component(filterEditorOptions).make(
  filterEditorBehaviours,
);
const isOperator = Schema.is(TextFilterOperator);

const DraftEditor = ({
  onChange,
  classes,
  labels,
  ...props
}: EditorProps & {
  labels: FilterLabels;
  classes?: Classes | undefined;
  onChange: (filter: ColumnFilter | null) => void;
}) => {
  const inputId = useId();
  const {
    model: { draft, invalid },
    send,
  } = React.useView(EditorModel, props, {
    onEmit: (event) => {
      if (event._tag === "Changed") onChange(event.filter);
    },
  });
  const { kind } = props.field;
  const type = kind === "date" || kind === "number" ? kind : "text";
  const operators = filterOperators(labels);
  const input = (field: "primary" | "secondary", label: string) => (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={`${inputId}-${field}`}>{label}</FieldLabel>
      <Input
        data-table-slot="input"
        className={classes?.input}
        id={`${inputId}-${field}`}
        type={type}
        step={type === "number" ? "any" : undefined}
        value={draft[field]}
        aria-invalid={invalid || undefined}
        onChange={(event) =>
          send(Message.InputChanged({ field, value: event.target.value }))
        }
      />
    </Field>
  );
  return (
    <form
      className="flex flex-col gap-3 p-2"
      onKeyDown={(event) => {
        if (event.key !== "Escape") event.stopPropagation();
      }}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        send(Message.Applied());
      }}
    >
      <FieldGroup>
        {kind === "text" && (
          <Field>
            <FieldLabel htmlFor={`${inputId}-operator`}>
              {labels.filterOperator}
            </FieldLabel>
            <Select
              items={operators}
              value={draft.operator}
              onValueChange={(operator) => {
                if (isOperator(operator))
                  send(Message.OperatorChanged({ operator }));
              }}
            >
              <SelectTrigger id={`${inputId}-operator`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                data-table-slot="select-popup"
                className={classes?.select}
              >
                <SelectGroup>
                  {operators.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        )}
        {input(
          "primary",
          kind === "text"
            ? labels.filterValue
            : kind === "date"
              ? labels.filterFrom
              : labels.filterMin,
        )}
        {kind !== "text" &&
          input(
            "secondary",
            kind === "date" ? labels.filterTo : labels.filterMax,
          )}
      </FieldGroup>
      {invalid && (
        <p role="alert" className="text-destructive text-sm">
          {labels.filterInvalid}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          {labels.filterApply}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => send(Message.Cleared())}
        >
          {labels.filterClear}
        </Button>
      </div>
    </form>
  );
};

export const FilterEditor = ({
  field,
  current,
  classes,
  labels,
  onChange,
}: EditorProps & {
  labels: FilterLabels;
  classes?: Classes | undefined;
  onChange: (filter: ColumnFilter | null) => void;
}) => {
  const [search, setSearch] = useState("");
  if (field.kind !== "boolean" && field.kind !== "values") {
    return <DraftEditor {...{ field, current, labels, classes, onChange }} />;
  }
  const values: readonly string[] =
    current?.kind === "values" ? current.values : [];
  const options = field.options ?? [];
  const visible = options.filter(({ label }) =>
    label.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );
  return (
    <DropdownMenuGroup>
      {field.kind === "boolean" ? (
        <DropdownMenuRadioGroup
          value={current?.kind === "boolean" ? String(current.value) : ""}
          onValueChange={(value) =>
            onChange({ id: field.id, kind: "boolean", value: value === "true" })
          }
        >
          <DropdownMenuRadioItem
            value="true"
            className={classes?.item}
            closeOnClick={false}
          >
            {field.trueLabel ?? labels.filterTrue}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem
            value="false"
            className={classes?.item}
            closeOnClick={false}
          >
            {field.falseLabel ?? labels.filterFalse}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      ) : (
        <>
          {options.length > 8 && (
            <div className="p-1">
              <Input
                data-table-slot="input"
                className={classes?.input}
                aria-label={labels.filter}
                placeholder={labels.filter}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Escape") event.stopPropagation();
                }}
              />
            </div>
          )}
          {visible.map(({ value, label, count }) => (
            <DropdownMenuCheckboxItem
              key={value}
              className={classes?.item}
              checked={values.includes(value)}
              closeOnClick={false}
              onCheckedChange={() =>
                onChange(toggleFilterValue(field.id, values, value))
              }
            >
              <span className="min-w-0 flex-1 truncate">{label}</span>
              {count !== undefined && (
                <Badge variant="secondary">{count}</Badge>
              )}
            </DropdownMenuCheckboxItem>
          ))}
          {!visible.length && (
            <div className="text-muted-foreground px-2 py-1.5 text-sm">
              {labels.empty}
            </div>
          )}
        </>
      )}
      <DropdownMenuSeparator className={classes?.separator} />
      <DropdownMenuItem
        className={classes?.item}
        closeOnClick={false}
        onClick={() => onChange(null)}
      >
        {labels.filterClear}
      </DropdownMenuItem>
    </DropdownMenuGroup>
  );
};

export const FilterButton = ({
  classes,
  trigger,
  onChange,
  onClear,
  ...props
}: FilterButtonProps & {
  classes?: Classes;
  onChange: (id: string, filter: ColumnFilter | null) => void;
  onClear: () => void;
}) => {
  const locale = useKrakstackLocale(props.locale);
  const labels = { ...filterMessages(locale), ...props.labels };
  if (!props.fields.length) return null;
  const active = activeFieldFilters(props.fields, props.filters);
  const triggerProps = {
    "data-table-slot": "menu-trigger",
    "aria-label": trigger ? undefined : labels.filters,
    "aria-description": active.length ? labels.filtersActive : undefined,
    title: !trigger && props.iconOnly ? labels.filters : undefined,
    className: cn(
      "relative",
      !trigger && props.hideLabelOnMobile && "max-sm:size-9 max-sm:px-0",
      classes?.trigger,
    ),
  };
  const triggerContent = (
    <>
      <ListFilter aria-hidden="true" size={16} />
      {!props.iconOnly && (
        <span
          className={
            props.inMenubar || props.hideLabelOnMobile
              ? "hidden sm:inline"
              : undefined
          }
        >
          {labels.filters}
        </span>
      )}
      {active.length > 0 && (
        <span
          aria-hidden="true"
          className="bg-primary ring-background pointer-events-none absolute -end-px -top-px size-2 rounded-full ring-2"
        />
      )}
    </>
  );
  return (
    <DropdownMenu modal={false}>
      {props.inMenubar ? (
        <MenubarTrigger {...triggerProps} render={trigger}>
          {trigger ? undefined : triggerContent}
        </MenubarTrigger>
      ) : (
        <DropdownMenuTrigger
          {...triggerProps}
          render={
            trigger ?? (
              <Button
                variant="outline"
                size={props.iconOnly ? "icon" : "default"}
              />
            )
          }
        >
          {trigger ? undefined : triggerContent}
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent
        data-table-slot="menu"
        align={props.inMenubar || props.hideLabelOnMobile ? "end" : "start"}
        className={cn("w-80 max-w-[calc(100vw-2rem)]", classes?.content)}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel
            data-table-slot="menu-label"
            className={classes?.label}
          >
            {labels.filters}
          </DropdownMenuLabel>
          <DropdownMenuSeparator
            data-table-slot="menu-separator"
            className={classes?.separator}
          />
          {props.fields.map((field) => {
            const current = active.find(({ id }) => id === field.id);
            return (
              <DropdownMenuSub key={field.id}>
                <DropdownMenuSubTrigger
                  data-table-slot="submenu-trigger"
                  className={classes?.subTrigger}
                  aria-description={current ? labels.filterApplied : undefined}
                >
                  <span className="min-w-0 flex-1 truncate">{field.label}</span>
                  {current && (
                    <ListFilter
                      aria-hidden="true"
                      className="text-primary size-4 shrink-0"
                    />
                  )}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent
                  data-table-slot="submenu"
                  className={cn(
                    "w-80 max-w-[calc(100vw-2rem)]",
                    classes?.subContent,
                  )}
                >
                  <FilterEditor
                    {...{ field, current, labels, classes }}
                    onChange={(filter) => onChange(field.id, filter)}
                  />
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            );
          })}
          <DropdownMenuSeparator
            data-table-slot="menu-separator"
            className={classes?.separator}
          />
          <DropdownMenuItem
            data-table-slot="menu-item"
            className={classes?.item}
            disabled={!props.filters.length}
            onClick={onClear}
          >
            <RotateCcw /> {labels.reset ?? labels.filtersClear}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
