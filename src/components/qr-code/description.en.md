# QR Code

Pass the text or URL as `value` and a localized accessible name as `label`. Set `size` to change the default 176-pixel square. Empty values and values exceeding the QR code’s capacity render nothing.

Encoding happens locally, without an image request. For sensitive input, pass an Effect `Redacted` value to prevent JSON encoding. Only render a secret for someone authorized to see it: the SVG itself still encodes the value.
