"use client";

import { Component, View } from "effect/ui";
import { useId } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useModel } from "@/lib/effect-ui-adapter/use-model";
import {
  permissionsInputActionsClass,
  permissionsInputClasses,
  permissionsInputHeaderClass,
} from "./classes";
import {
  hasSelection,
  PermissionsInputMessage as Message,
  permissionsInputBehaviours,
  permissionsInputOptions,
  selectedCount,
  type PermissionsInputChange,
} from "./index";
import type { PermissionsInputProps } from "./schema";

export type { PermissionsInputChange } from "./index";
export type { PermissionsInputGroup, PermissionsInputProps } from "./schema";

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
  const { model, send } = useModel(component, props, {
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
      <div className={classes.groups}>
        {groups.map(({ id, label, options }) => (
          <Collapsible
            key={id}
            open={model.includes(id)}
            onOpenChange={(open) => send(Message.Group({ id, open }))}
          >
            <CollapsibleTrigger className={classes.trigger}>
              <span>{label}</span>{" "}
              <Badge variant="secondary" className="tabular-nums">
                {selectedCount(options, selected)}/{options.length}
              </Badge>
            </CollapsibleTrigger>
            <CollapsibleContent className={classes.options}>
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
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </fieldset>
  );
};
