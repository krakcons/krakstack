"use client";

import { Effect, Fiber, Queue, Stream } from "effect";
import {
  Fragment,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
} from "react";
import {
  Bold,
  Braces,
  ChevronDown,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Pilcrow,
  Redo2,
  SquareCode,
  Strikethrough,
  TextQuote,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useKrakstackLocale } from "@/components/krakstack-provider/react";
import { ModelMessageLogContext, React } from "@/lib/effect-ui-adapter/react";
import { markdownInputClasses as classes } from "../classes";
import {
  MarkdownInputModel,
  MarkdownInputMessage as Message,
  headingFormats,
  formatEnabled,
  markdownCodeLanguages,
  markdownHeadingLabels,
  markdownInputMessages,
  markdownInlineTools,
  markdownInsertionMenu,
  markdownToolbarGroups,
  selectionToolbarEnabled,
  markdownMenuItems,
  markdownMenuKey,
} from "../index";
import type {
  MarkdownFormat,
  MarkdownInputProps as SharedProps,
  MarkdownSurfaceArgs,
  MarkdownToolbar,
} from "../schema";
import { runMarkdownSurface, showMarkdownPopover } from "../surface";

export type MarkdownInputProps = SharedProps & {
  readonly onChange: (value: string) => void;
};

export { MarkdownInputFeatures, MarkdownInputVariable } from "../schema";
export { resolveMarkdownVariables } from "../variables";

const icons = {
  bold: Bold,
  italic: Italic,
  code: Code,
  link: Link2,
  strike: Strikethrough,
  paragraph: Pilcrow,
  heading1: Heading1,
  heading2: Heading2,
  heading3: Heading3,
  bulletList: List,
  numberedList: ListOrdered,
  taskList: ListTodo,
  quote: TextQuote,
  codeBlock: SquareCode,
  divider: Minus,
  undo: Undo2,
  redo: Redo2,
};

export const MarkdownInput = ({ onChange, ...props }: MarkdownInputProps) => {
  const {
    value,
    disabled,
    label,
    className,
    messages,
    variables,
    codeLanguages,
    features,
  } = props;
  const locale = useKrakstackLocale(props.locale);
  const copy = useMemo(
    () => markdownInputMessages(locale, messages),
    [locale, messages],
  );
  const notice = useId();
  const menuId = useId();
  const node = useRef<HTMLDivElement>(null);
  const linkField = useRef<HTMLInputElement>(null);
  const messageLog = useContext(ModelMessageLogContext);
  const changes = useRef<Queue.Queue<MarkdownSurfaceArgs> | null>(null);
  const { model, send } = React.useView(MarkdownInputModel, props, {
    onEmit: ({ value }) => onChange(value),
  });
  const {
    request,
    supported,
    tools,
    active,
    link,
    marks,
    heading,
    history,
    slashHint,
    codeBlocks,
  } = model;
  const editable = supported === true && !disabled;
  const hasVariables = features?.variables !== false && !!variables?.length;
  const showSelection = selectionToolbarEnabled(features, hasVariables);
  const groups = markdownToolbarGroups(features, hasVariables);
  const linkEnabled = formatEnabled(features, "link");
  const focusLinkId =
    editable && linkEnabled && link?.focus ? link.id : undefined;
  useEffect(() => {
    if (focusLinkId !== undefined)
      linkField.current?.focus({ preventScroll: true });
  }, [focusLinkId]);
  const surfaceArgs = useMemo(
    () => ({
      value,
      disabled,
      request,
      taskLabel: copy.task,
      headingLabels: markdownHeadingLabels(copy),
      slashItems: markdownMenuItems(copy, variables, features),
      features,
    }),
    [value, disabled, request, copy, variables, features],
  );
  const initialArgs = useEffectEvent(() => surfaceArgs);
  const notify = useEffectEvent((message: typeof Message.Type) =>
    send(message),
  );

  useEffect(() => {
    if (!node.current || messageLog === null) return;
    const queue = Effect.runSync(Queue.unbounded<MarkdownSurfaceArgs>());
    changes.current = queue;
    const fiber = Effect.runFork(
      runMarkdownSurface(
        node.current,
        initialArgs(),
        Stream.fromQueue(queue),
        notify,
      ).pipe(Effect.scoped),
    );
    return () => {
      changes.current = null;
      Effect.runFork(Fiber.interrupt(fiber));
    };
  }, [messageLog]);

  useEffect(() => {
    if (changes.current) Queue.offerUnsafe(changes.current, surfaceArgs);
  }, [surfaceArgs, messageLog]);

  const button = (format: MarkdownFormat) => {
    const Icon = icons[format];
    return (
      <Button
        key={format}
        type="button"
        size="icon-sm"
        variant="ghost"
        title={copy[format]}
        aria-label={copy[format]}
        aria-pressed={
          headingFormats.some((item) => item === format)
            ? editable && heading === format
            : undefined
        }
        className={classes.pressedFormat}
        disabled={
          !editable ||
          ((format === "undo" || format === "redo") && !history[format])
        }
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => send(Message.Format({ format }))}
      >
        <Icon aria-hidden="true" />
      </Button>
    );
  };
  const showSlash =
    features?.slashMenu !== false && !!surfaceArgs.slashItems.length;
  const menu = editable
    ? markdownInsertionMenu(tools, features, hasVariables)
    : undefined;
  const selectionPosition =
    tools?.kind === "selection" ? tools : menu?.selectionPosition;
  const inlineTools = (trigger: MarkdownToolbar) => {
    const inline = markdownInlineTools(
      marks,
      hasVariables,
      menu?.trigger === trigger,
      trigger,
      features,
    );
    if (!inline.items.length) return null;
    return (
      <ToggleGroup
        multiple
        size="sm"
        spacing={0.5}
        value={inline.value}
        disabled={!editable}
        onValueChange={(value) => {
          const message = inline.toggled(value);
          if (message) send(message);
        }}
      >
        {inline.items.map((item) => {
          const Icon = item === "variable" ? Braces : icons[item];
          const label = item === "variable" ? copy.insertVariable : copy[item];
          return (
            <ToggleGroupItem
              key={item}
              value={item}
              title={label}
              aria-label={label}
              aria-haspopup={item === "variable" ? "listbox" : undefined}
              data-markdown-menu-trigger={
                item === "variable" ? trigger : undefined
              }
              onMouseDown={(event) => event.preventDefault()}
            >
              <Icon aria-hidden="true" />
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    );
  };

  return (
    <div
      data-slot="markdown-input"
      className={`${classes.root} ${classes.codeHeaderReact} ${className ?? ""}`}
    >
      {!!groups.length && (
        <div
          role="group"
          aria-label={copy.formatting}
          className={classes.toolbar}
        >
          {groups.map(({ key, formats }, index) => (
            <Fragment key={key}>
              {index > 0 && (
                <div aria-hidden="true" className={classes.separator} />
              )}
              <div className={classes.group}>
                {key === "inline" ? (
                  <>
                    {inlineTools("toolbar")}
                    {linkEnabled && button("link")}
                  </>
                ) : (
                  formats.map(button)
                )}
              </div>
            </Fragment>
          ))}
        </div>
      )}
      {linkEnabled && link && editable && (
        <div
          data-markdown-link-form=""
          data-above={link.position.above ? "" : undefined}
          popover="manual"
          ref={showMarkdownPopover}
          className={classes.linkForm}
          style={{ top: link.position.y, left: link.position.x }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              send(Message.LinkClosed());
            }
          }}
        >
          <Input
            aria-label={copy.url}
            className="w-auto flex-1"
            aria-invalid={link.invalid}
            key={link.id}
            ref={linkField}
            defaultValue={link.value}
            onChange={(event) =>
              send(Message.LinkEdited({ value: event.target.value }))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                send(Message.LinkApplied({ value: event.currentTarget.value }));
              }
            }}
          />
          <Button
            size="sm"
            type="button"
            onClick={() =>
              send(Message.LinkApplied({ value: linkField.current?.value }))
            }
          >
            {copy.apply}
          </Button>
          {link.existing && (
            <Button
              size="sm"
              type="button"
              variant="ghost"
              onClick={() => send(Message.LinkRemoved())}
            >
              {copy.remove}
            </Button>
          )}
          <Button
            size="sm"
            type="button"
            variant="ghost"
            onClick={() => send(Message.LinkClosed())}
          >
            {copy.cancel}
          </Button>
          {link.invalid && (
            <p role="alert" className="text-destructive basis-full text-sm">
              {copy.invalidLink}
            </p>
          )}
        </div>
      )}
      {supported === false && (
        <p id={notice} className={classes.notice}>
          {copy.unsupported}
        </p>
      )}
      <div
        ref={node}
        className={classes.surface}
        data-code-language={features?.codeLanguage === false ? undefined : ""}
        role="textbox"
        aria-label={label}
        aria-busy={supported === null}
        aria-multiline="true"
        aria-readonly={!editable}
        aria-placeholder={editable && showSlash ? copy.placeholder : undefined}
        data-placeholder={
          editable && showSlash && !value.trim() && !slashHint
            ? copy.placeholder
            : undefined
        }
        aria-controls={menu ? menuId : undefined}
        aria-activedescendant={
          menu?.items[active] ? `${menuId}-${active}` : undefined
        }
        aria-describedby={supported === false ? notice : undefined}
        tabIndex={0}
        contentEditable={editable}
      />
      {editable &&
        features?.codeLanguage !== false &&
        codeBlocks.map(({ id, language, top, left, right }) => (
          <div
            key={id}
            className={classes.codeHeader}
            style={{ top, left, right }}
          >
            <span className="relative inline-flex max-w-full">
              <select
                aria-label={copy.codeLanguage}
                data-markdown-code-language=""
                className={classes.codeLanguage}
                value={language}
                onChange={(event) =>
                  send(
                    Message.CodeLanguageSelected({
                      id,
                      language: event.currentTarget.value,
                    }),
                  )
                }
              >
                {markdownCodeLanguages(
                  copy.plainText,
                  codeLanguages,
                  language,
                ).map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className={classes.codeLanguageChevron}
              />
            </span>
          </div>
        ))}
      {editable && showSlash && slashHint && (
        <span
          aria-hidden="true"
          className={classes.slashHint}
          style={{ top: slashHint.y, left: slashHint.x }}
        >
          {copy.placeholder}
        </span>
      )}
      {editable &&
        showSelection &&
        !(linkEnabled && link) &&
        selectionPosition && (
          <div
            role="group"
            aria-label={copy.selection}
            data-markdown-selection-tools=""
            popover="manual"
            ref={showMarkdownPopover}
            className={classes.floating}
            style={{ top: selectionPosition.y, left: selectionPosition.x }}
          >
            {inlineTools("selection")}
            {linkEnabled && button("link")}
          </div>
        )}
      {menu && (
        <div
          id={menuId}
          role="listbox"
          aria-label={menu.trigger ? copy.insertVariable : copy.slash}
          popover="manual"
          ref={showMarkdownPopover}
          className={classes.menu}
          style={{ top: menu.y, left: menu.x, maxHeight: menu.maxHeight }}
        >
          {menu.toolbarQuery && (
            <p aria-hidden="true" className={classes.menuQuery}>
              {menu.toolbarQuery}
            </p>
          )}
          {menu.items.length === 0 && (
            <p className="text-muted-foreground px-2 py-1.5 text-sm">
              {copy.empty}
            </p>
          )}
          {menu.items.map((item, index) => {
            const Icon = item._tag === "Block" ? icons[item.format] : Braces;
            return (
              <Button
                key={markdownMenuKey(item)}
                id={`${menuId}-${index}`}
                role="option"
                aria-label={item.label}
                aria-selected={index === active}
                data-active={index === active ? "" : undefined}
                className={classes.option}
                type="button"
                size="sm"
                variant="ghost"
                tabIndex={-1}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => send(Message.MenuPicked({ index }))}
              >
                <Icon aria-hidden="true" />
                <span className="truncate">{item.label}</span>
                {item._tag === "Variable" && (
                  <code
                    className={classes.variableToken}
                  >{`{{${item.key}}}`}</code>
                )}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
};
