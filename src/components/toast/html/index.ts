import { Schema } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import {
  ToastProvider as ToastRequests,
  ToastProviderProps as KitToastProps,
} from "effect/ui/kit";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastText,
  ToastTitle,
  ToastViewport,
} from "@/components/effectcn/toast";
import {
  CircleAlert,
  CircleCheck,
  Info as InfoIcon,
  LoaderCircle,
  TriangleAlert,
} from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import { resolveToastClasses } from "../classes";
import { toastMessages } from "../index";
import { ToastSharedPropsSchema } from "../schema";

export { ToastRequests };
export {
  Toaster,
  ToasterRelay,
  type ToastData,
  type ToastRequest,
} from "effect/ui/kit";
export type { ToastPosition, ToastMessages, ToastClassNames } from "../schema";

export const ToastProviderPropsSchema = Schema.Struct({
  ...KitToastProps.fields,
  ...ToastSharedPropsSchema.fields,
}).annotate({ identifier: "ToastProviderHtmlProps" });
export type ToastProviderProps = typeof ToastProviderPropsSchema.Type;

const icons = {
  success: CircleCheck,
  error: CircleAlert,
  warning: TriangleAlert,
  loading: LoaderCircle,
};

/** Descendants post requests to ToastRequests; callers own action messages. */
export const ToastProvider = <Msg, R>(
  h: Html.H<Msg>,
  options: {
    readonly props?: ToastProviderProps;
    readonly view: () => View.Input<Msg, R>;
    readonly action?: (
      id: string,
    ) => { readonly label: string; readonly message: Msg } | undefined;
    readonly renderAction?: (id: string) => View.Input<Msg, R>;
  },
) => {
  const {
    position = "bottom-right",
    locale,
    messages,
    classNames,
    classes,
    ...props
  } = options.props ?? {};
  const toastClasses = resolveToastClasses(classes);
  const copy = toastMessages(locale, messages);
  return ToastRequests(h, {
    props: {
      ...props,
      swipeDirections: props.swipeDirections ?? [
        position.endsWith("left")
          ? "left"
          : position.endsWith("right")
            ? "right"
            : position.startsWith("top")
              ? "up"
              : "down",
      ],
    },
    view: (provider) =>
      h.div(
        options.view(),
        ToastViewport(h, provider, {
          position,
          class: cn("pointer-events-none z-[100]", classNames?.viewport),
        })
          .attrs({
            "aria-label": copy.notifications,
            "data-slot": "toast-viewport",
            "data-position": position,
          })
          .children(
            provider.toasts.map((toast) => {
              const { type } = toast;
              const Icon =
                type === "loading" ||
                type === "success" ||
                type === "error" ||
                type === "warning"
                  ? icons[type]
                  : InfoIcon;
              const action = options.action?.(toast.id);
              return Toast(h, provider, toast, {
                class: cn(
                  "not-data-[limited]:pointer-events-auto",
                  classNames?.toast,
                ),
              })
                .attr("data-slot", "toast")
                .children(
                  ToastContent(h, provider, toast, {
                    class: classNames?.content,
                  })
                    .attr("data-slot", "toast-content")
                    .children(
                      Icon(h, {
                        size: 16,
                        className: cn(
                          "mt-px shrink-0",
                          type === "loading" && toastClasses.pendingIcon,
                          type === "error" && "text-destructive",
                          type === "warning" && "text-amber-600",
                          type === "success" && "text-emerald-600",
                          classNames?.icon,
                        ),
                      }),
                      ToastText(h, {
                        class: cn("[overflow-wrap:anywhere]", classNames?.body),
                      })
                        .attr("data-slot", "toast-body")
                        .children(
                          toast.title !== undefined &&
                            ToastTitle(h, provider, toast, {
                              class: classNames?.title,
                            }).attr("data-slot", "toast-title"),
                          toast.description !== undefined &&
                            ToastDescription(h, provider, toast, {
                              class: classNames?.description,
                            }).attr("data-slot", "toast-description"),
                          action &&
                            ToastAction(h, provider, toast, {
                              class: classNames?.action,
                            })
                              .attr("data-slot", "toast-action")
                              .on("click", action.message)
                              .children(action.label),
                          options.renderAction?.(toast.id),
                        ),
                      ToastClose(h, provider, toast, {
                        class: classNames?.close,
                      }).attrs({
                        "aria-label": copy.dismiss,
                        "data-slot": "toast-close",
                      }),
                    ),
                );
            }),
          ),
      ),
  });
};
