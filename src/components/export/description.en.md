`ExportButton` takes JSON data and downloads it as CSV, JSON, PDF, or XLSX. Set `formats` to limit the choices and `fileName` to name the download.

CSV, PDF, and XLSX use object keys as columns, leave missing and null values blank, and write nested objects and arrays as JSON within their cells. Scalar values use a `value` column. CSV prefixes formula-like text with an apostrophe; XLSX stores it as plain text and preserves native number and boolean cells. PDF creates printable image-based pages, so text cannot be selected. JSON preserves the original structure and values.

Set `iconOnly` to always hide the visible label or `hideLabelOnMobile` to hide it on small screens. Both retain the accessible label.

In React, pass a named button element as `trigger`, for example `trigger={<Button>Download data</Button>}`. In Effect UI HTML, set `customTrigger: true` in `props` and pass `slots: { trigger: h.span("Download data") }` to replace the button’s contents. Use `label` for its accessible name and `triggerClassName` to style the button.
