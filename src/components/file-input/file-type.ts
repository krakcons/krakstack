export const fileType = (mimeType: string) => {
  const type = mimeType.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  if (!type || type === "application/octet-stream") return "file";
  if (type.startsWith("image/")) return "image";
  if (type.startsWith("video/")) return "video";
  if (type.startsWith("audio/")) return "audio";
  if (type.startsWith("font/")) return "font";
  if (type.startsWith("model/")) return "model";
  if (type.startsWith("message/")) return "mail";
  if (type.endsWith("+json") || type === "application/json") return "json";
  if (type.includes("spreadsheet") || type.includes("ms-excel"))
    return "spreadsheet";
  if (type.includes("presentation") || type.includes("ms-powerpoint"))
    return "presentation";
  switch (type) {
    case "text/vtt":
    case "application/x-subrip":
    case "application/ttml+xml":
      return "caption";
    case "application/zip":
    case "application/x-zip-compressed":
    case "application/x-7z-compressed":
    case "application/vnd.rar":
    case "application/x-rar-compressed":
    case "application/x-tar":
    case "application/gzip":
    case "application/x-gzip":
    case "application/x-bzip2":
    case "application/x-xz":
    case "application/zstd":
      return "archive";
    case "text/csv":
    case "text/tab-separated-values":
      return "spreadsheet";
    case "text/html":
    case "application/xhtml+xml":
      return "web";
    case "text/css":
    case "text/javascript":
    case "application/javascript":
    case "text/typescript":
    case "application/typescript":
    case "application/yaml":
    case "text/yaml":
    case "application/toml":
      return "code";
    case "application/x-sh":
    case "text/x-shellscript":
    case "application/x-bat":
      return "script";
    case "application/sql":
    case "application/vnd.sqlite3":
    case "application/x-sqlite3":
      return "database";
    case "application/epub+zip":
    case "application/x-mobipocket-ebook":
    case "application/vnd.amazon.ebook":
      return "book";
    case "application/x-iso9660-image":
    case "application/x-apple-diskimage":
      return "disc";
    case "application/vnd.android.package-archive":
    case "application/x-debian-package":
    case "application/x-rpm":
    case "application/x-msi":
      return "package";
    case "application/wasm":
    case "application/x-msdownload":
    case "application/x-executable":
      return "binary";
    case "application/vnd.ms-fontobject":
    case "application/font-woff":
    case "application/x-font-ttf":
      return "font";
    case "application/vnd.ms-outlook":
      return "mail";
    case "text/calendar":
      return "calendar";
    case "text/vcard":
    case "text/x-vcard":
      return "contact";
    case "application/xml":
    case "text/xml":
      return "code";
    default:
      if (type.endsWith("+xml") || type.startsWith("text/x-")) return "code";
      if (
        type.startsWith("text/") ||
        type.includes("word") ||
        type === "application/pdf" ||
        type === "application/rtf"
      )
        return "document";
      return "file";
  }
};
