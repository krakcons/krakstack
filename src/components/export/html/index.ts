import { Redacted, Schema } from "effect";
import { Html } from "effect/ui/html";
import { cn } from "@/lib/cn";
import { Menu } from "effect/ui/kit";
import {
  MenuItem,
  MenuPopup,
  MenuPositioner,
  MenuSeparator,
  MenuTrigger,
} from "@/components/effectcn/menu";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Download, FileJson, FileText, RefreshCw } from "@/lib/lucide-effect";
import {
  exportButtonBehaviours,
  exportButtonOptions,
  exportDisabled,
  exportLabels,
  exportFile,
  exportFormatActions,
  isExportFormat,
  DownloadExport,
  DownloadMessage,
  ExportMessage as Message,
} from "../index";
import { ExportButtonPropsSchema } from "../schema";

export type { ExportAction } from "../schema";

const icons = { csv: FileText, json: FileJson };
const triggerFields = {
  customTrigger: Schema.optionalKey(Schema.Boolean),
  triggerClassName: Schema.optionalKey(Schema.String),
};
const propsSchema = Schema.Struct({
  ...ExportButtonPropsSchema.fields,
  ...triggerFields,
}).annotate({ identifier: "HtmlExportButtonProps" });
export type ExportButtonProps = typeof propsSchema.Type;

export const ExportMenu = Html.component({
  ...exportButtonOptions,
  props: Schema.Struct({
    ...exportButtonOptions.props.fields,
    ...triggerFields,
  }).annotate({ identifier: "HtmlExportMenuProps" }),
  slots: ["trigger"],
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...exportButtonBehaviours,
  view: (h, open) => {
    const { pending, iconOnly, hideLabelOnMobile, actions } = h.props;
    const locale = h.props.locale ?? h.reads.localeConfig?.locale;
    const { label, loading } = exportLabels({
      ...h.props,
      ...(locale && { locale }),
    });
    const disabled = exportDisabled(h.props);
    return Menu(h, {
      props: {
        open: open && !disabled,
        disabled,
        modal: false,
        align: "end",
        locale,
        items: actions.map(({ id, label, disabled }) => ({
          value: id,
          label,
          disabled,
        })),
      },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
        Picked: ({ value }) => Message.Picked({ id: value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined,
      },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu, {
            size: iconOnly ? "icon" : "default",
            class: cn(
              hideLabelOnMobile && "max-sm:size-9 max-sm:px-0",
              h.props.triggerClassName,
            ),
          })
            .attr("aria-label", label)
            .attr("aria-busy", pending ? "true" : undefined)
            .attr("title", iconOnly ? label : undefined)
            .children(
              h.props.customTrigger
                ? h.slots.trigger
                : [
                    pending
                      ? RefreshCw(h, {
                          size: 16,
                          className: "motion-safe:animate-spin",
                        })
                      : Download(h, { size: 16 }),
                    !iconOnly &&
                      h.span
                        .class(hideLabelOnMobile ? "hidden sm:inline" : "")
                        .children(pending ? loading : label),
                  ],
            ),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              h.div
                .class("px-2 py-1.5 text-xs font-medium text-muted-foreground")
                .children(label),
              MenuSeparator(h, menu),
              menu.list(h.div).children(
                actions.map((action) => {
                  const icon = action.format && icons[action.format];
                  return h.div
                    .key(action.id)
                    .children(
                      action.separatorBefore && MenuSeparator(h, menu),
                      MenuItem(h, menu, { value: action.id }).children(
                        icon && icon(h, { size: 16 }),
                        action.label,
                      ),
                    );
                }),
              ),
            ),
          ),
        ),
    });
  },
});

export const ExportButton = Html.component({
  name: "ExportButton",
  props: propsSchema,
  slots: ["trigger"],
  model: Schema.Boolean,
  message: DownloadMessage,
  restore: false,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  init: () => false,
  update: {
    Download: ($, { format }) => {
      const { filename, content, type } = exportFile(
        $.props.data,
        format,
        $.props.fileName,
      );
      return $.set(false).run(
        DownloadExport.make({
          filename,
          content: Redacted.make(content),
          type,
        }),
      );
    },
    Finished: (_, { failed }) => failed,
  },
  view: (h, failed) => {
    const {
      data: _data,
      formats: _formats,
      fileName: _fileName,
      ...props
    } = h.props;
    const locale = props.locale ?? h.reads.localeConfig?.locale;
    return h.div.children(
      ExportMenu(h, {
        props: { ...props, actions: exportFormatActions(h.props) },
        slots: props.customTrigger ? { trigger: h.slots.trigger } : undefined,
        onEmit: {
          Requested: ({ id }) =>
            isExportFormat(id)
              ? DownloadMessage.Download({ format: id })
              : undefined,
        },
      }),
      failed &&
        h.p
          .attr("role", "alert")
          .class("text-destructive text-sm")
          .children(exportLabels(locale ? { locale } : {}).failed),
    );
  },
});
