import type { Native } from "@effect/ui-native";
import { Pressable } from "@effect/ui-native/kit/Pressable";
import { getTheme, type ThemeAppearance } from "@/lib/theme";
import { buttonVariantTokens, type ButtonProps } from "./index";

const sizes = {
  default: { minHeight: 44, paddingHorizontal: 16 },
  sm: { minHeight: 44, paddingHorizontal: 10 },
  "icon-sm": { minHeight: 44, minWidth: 44, paddingHorizontal: 4 },
} satisfies Record<NonNullable<ButtonProps["size"]>, Native.ViewStyle>;

export const nativeButtonStyles = ({
  variant = "primary",
  size = "default",
  appearance,
  disabled = false,
}: Pick<ButtonProps, "variant" | "size"> & {
  appearance?: ThemeAppearance | undefined;
  disabled?: boolean | undefined;
} = {}) => {
  const { colors } = getTheme(appearance);
  const {
    color,
    background,
    backgroundOpacity,
    interactionBackground,
    border,
  } = buttonVariantTokens[variant];
  const alpha =
    backgroundOpacity === undefined
      ? ""
      : Math.round((backgroundOpacity / 100) * 255)
          .toString(16)
          .padStart(2, "0");

  return {
    view: {
      ...sizes[size],
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 8,
      borderWidth: 1,
      borderColor: border ? colors[border] : "transparent",
      backgroundColor: background
        ? `${colors[background]}${alpha}`
        : "transparent",
      opacity: disabled ? 0.5 : 1,
    } satisfies Native.ViewStyle,
    pressed: {
      backgroundColor: colors[interactionBackground],
    } satisfies Native.ViewStyle,
    text: {
      color: colors[color],
      fontSize: 14,
      fontWeight: "500",
    } satisfies Native.TextStyle,
  };
};

export type NativeButtonProps<Msg> = Pick<ButtonProps, "variant" | "size"> & {
  label: string;
  appearance?: ThemeAppearance | undefined;
  disabled?: boolean | undefined;
  onPress: NonNullable<
    NonNullable<Parameters<typeof Pressable<Msg>>[1]>["onPress"]
  >;
  style?: Native.ViewStyle | undefined;
};

export const Button = <Msg>(
  h: Native.H<Msg>,
  {
    label,
    disabled,
    onPress,
    style,
    ...options
  }: NativeButtonProps<NoInfer<Msg>>,
) => {
  const styles = nativeButtonStyles({ ...options, disabled });
  return Pressable(h, {
    onPress,
    props: { disabled, pressedStyle: styles.pressed },
  })
    .prop("accessibilityRole", "button")
    .prop("accessibilityLabel", label)
    .style({ ...styles.view, ...style })
    .children(h.text.style(styles.text).children(label));
};
