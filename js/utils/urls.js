// Allow web URLs and same-site paths for links and media. Reject schemes
// such as javascript: and data:, including control-character obfuscation.
export function safeUrl(value) {
  if (typeof value !== "string") return null;
  const url = value.trim();
  if (!url || /[\u0000-\u001f\u007f\\]/.test(url) || url.startsWith("//")) return null;
  try {
    const parsed = new URL(url, "https://portfolio.invalid/");
    return ["https:", "http:"].includes(parsed.protocol) ? url : null;
  } catch {
    return null;
  }
}

export function emailUrl(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9.!#$'*+/=_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(value)) return null;
  return `mailto:${encodeURIComponent(value).replace("%40", "@")}`;
}
