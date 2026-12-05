export function getSafeRedirectPath(rawRedirect) {
  if (!rawRedirect || typeof rawRedirect !== "string") return "/";
  if (!rawRedirect.startsWith("/") || rawRedirect.startsWith("//")) return "/";
  return rawRedirect;
}
