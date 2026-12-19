`ExportButton` takes JSON data and downloads it in the selected format. It offers CSV and JSON by default. Set `formats` to limit the choices and `fileName` to name the download.

CSV uses object keys as columns, leaves missing and null values blank, and writes nested objects and arrays as JSON within their cells. Scalar values use a `value` column. Formula-like text and headers get an apostrophe prefix so spreadsheets can treat them as text. JSON preserves the original structure and values.

Set `iconOnly` to always hide the visible label or `hideLabelOnMobile` to hide it on small screens. Both retain the accessible label.

In React, pass a named button element as `trigger`, for example `trigger={<Button>Download data</Button>}`. In Effect UI HTML, set `customTrigger: true` in `props` and pass `slots: { trigger: h.span("Download data") }` to replace the button’s contents. Use `label` for its accessible name and `triggerClassName` to style the button.
