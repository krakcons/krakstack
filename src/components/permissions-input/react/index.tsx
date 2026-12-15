"use client";

import { Component, View } from "effect/ui";
import { useId } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { React } from "@/lib/effect-ui-adapter/react";
import {
  permissionsInputActionsClass,
  permissionsInputClasses,
  permissionsInputHeaderClass,
} from "../classes";
import {
  hasSelection,
  PermissionsInputMessage as Message,
  permissionsInputBehaviours,
  permissionsInputOptions,
  selectedCount,
  type PermissionsInputChange,
} from "../index";
import type { PermissionsInputProps } from "../schema";

export type { PermissionsInputChange } from "../index";
export type { PermissionsInputGroup, PermissionsInputProps } from "../schema";

const component = Component.define(permissionsInputOptions).make({
  ...permissionsInputBehaviours,
  view: () => View.text(""),
});

export const PermissionsInput = ({
  onChange,
  ...props
}: PermissionsInputProps & {
  onChange: (change: PermissionsInputChange) => void;
}) => {
  const { model, send } = React.useView(component, props, {
    onEmit: ({ ids, checked }) => onChange({ ids, checked }),
  });
  const { groups, selected, disabled } = props;
  const titleId = useId();
  const classes = permissionsInputClasses(props.classes);
  if (!groups.length) return null;
  return (
    <fieldset className="grid min-w-0 gap-3" aria-labelledby={titleId}>
      <div className={permissionsInputHeaderClass}>
        <span id={titleId} className="text-sm font-medium">
          {props.title}
        </span>
        <div className={permissionsInputActionsClass}>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={() => send(Message.All({ checked: true }))}
          >
            {props.selectAllLabel}
          </Button>
          {hasSelection(props) && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled}
              onClick={() => send(Message.All({ checked: false }))}
            >
              {props.clearAllLabel}
            </Button>
          )}
        </div>
      </div>
      {props.description && (
        <p className="text-muted-foreground text-sm">{props.description}</p>
      )}
      <Accordion
        className={classes.groups}
        multiple
        value={[...model]}
        onValueChange={(ids) => send(Message.Groups({ ids }))}
      >
        {groups.map(({ id, label, options }) => (
          <AccordionItem key={id} value={id}>
            <AccordionTrigger
              className={`${classes.trigger} [&_[data-slot=accordion-trigger-icon]]:ml-0`}
            >
              <span>{label}</span>{" "}
              <Badge variant="secondary" className="ml-auto tabular-nums">
                {selectedCount(options, selected)}/{options.length}
              </Badge>
            </AccordionTrigger>
            <AccordionContent className={classes.options}>
              {options.map((option) => (
                <label
                  key={option.id}
                  className="flex items-center gap-2 text-sm"
                >
                  <Checkbox
                    checked={selected[option.id] === true}
                    disabled={disabled}
                    onCheckedChange={(checked) =>
                      send(Message.Toggle({ id: option.id, checked }))
                    }
                  />
                  {option.label}
                </label>
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </fieldset>
  );
};
