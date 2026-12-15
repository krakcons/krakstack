import { identiconMotionClasses } from "../classes";
import { identiconArtwork } from "../index";
import type { IdenticonProps } from "../schema";

export type { IdenticonProps, IdenticonVariant } from "../schema";

export const Identicon = ({
  seed,
  variant,
  animated,
  size = 32,
  label,
  className,
}: IdenticonProps) => {
  const { background, paths } = identiconArtwork(seed, variant);

  return (
    <svg
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={
        animated
          ? [identiconMotionClasses.root, className].filter(Boolean).join(" ")
          : className
      }
      width={size}
      height={size}
      viewBox="0 0 32 32"
    >
      <rect width="32" height="32" rx="7" fill={background} />
      <g className={animated ? identiconMotionClasses.artwork : undefined}>
        {paths.map(({ d, fill, part }) => (
          <path
            key={d}
            d={d}
            fill={fill}
            className={
              animated && part === "eyes"
                ? identiconMotionClasses.eyes
                : undefined
            }
          />
        ))}
      </g>
    </svg>
  );
};
