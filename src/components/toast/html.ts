import { Schema } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import {
  ToastProvider as ToastRequests,
  ToastProviderProps as KitToastProps,
} from "effect/ui/kit";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide";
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
import { LoaderCircle, X, createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import { resolveToastClasses } from "./classes";
import { toastMessages } from "./index";
import { ToastSharedPropsSchema } from "./schema";

export { ToastRequests };
export {
  Toaster,
  ToasterRelay,
  type ToastData,
  type ToastRequest,
} from "effect/ui/kit";
export type { ToastPosition, ToastMessages, ToastClassNames } from "./schema";

export const ToastProviderPropsSchema = Schema.Struct({
  ...KitToastProps.fields,
  ...ToastSharedPropsSchema.fields,
}).annotate({ identifier: "ToastProviderHtmlProps" });
export type ToastProviderProps = typeof ToastProviderPropsSchema.Type;

const icons = {
  success: createLucideIcon(CircleCheck),
  error: createLucideIcon(CircleAlert),
  warning: createLucideIcon(TriangleAlert),
  loading: LoaderCircle,
};
const InfoIcon = createLucideIcon(Info);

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
          label: copy.notifications,
          class: classNames?.viewport,
        }).children(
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
              class: classNames?.toast,
            }).children(
              ToastContent(h, provider, toast, {
                class: classNames?.content,
              }).children(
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
                ToastText(h, { class: classNames?.body }).children(
                  toast.title !== undefined &&
                    ToastTitle(h, provider, toast, {
                      class: classNames?.title,
                    }),
                  toast.description !== undefined &&
                    ToastDescription(h, provider, toast, {
                      class: classNames?.description,
                    }),
                  action &&
                    ToastAction(h, provider, toast, {
                      class: classNames?.action,
                    })
                      .on("click", action.message)
                      .children(action.label),
                  options.renderAction?.(toast.id),
                ),
                ToastClose(h, provider, toast, {
                  label: copy.dismiss,
                  class: classNames?.close,
                }).children(X(h, { size: 16 })),
              ),
            );
          }),
        ),
      ),
  });
};
