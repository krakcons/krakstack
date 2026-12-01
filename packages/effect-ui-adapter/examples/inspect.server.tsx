import { renderToStaticMarkup } from "react-dom/server";

export const inspectorToggle = (
  path: string,
  selected: "native" | "react" | "solid",
  copy: {
    readonly label: string;
    readonly native: string;
    readonly react: string;
    readonly solid?: string;
  },
) =>
  renderToStaticMarkup(
    <nav aria-label={copy.label} className="button-group">
      {(["native", "react", "solid"] as const).map((target) =>
        copy[target] === undefined ? null : (
          <a
            key={target}
            className="btn"
            href={`${path}?inspect=${target}`}
            aria-current={target === selected ? "page" : undefined}
            data-variant={target === selected ? undefined : "outline"}
          >
            {copy[target]}
          </a>
        ),
      )}
    </nav>,
  );
