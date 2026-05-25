/**
 * Neutralizes HTML and Javascript codes inside text entries to shield against XSS.
 */
export function sanitizeInput(text: string): string {
  if (!text || typeof text !== "string") return "";

  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;")
    .trim();
}

/**
 * Iterates over request payload object values to sanitize text strings recursively.
 */
export function sanitizePayload<T extends Record<string, any>>(payload: T): T {
  const result: any = Array.isArray(payload) ? [] : {};

  for (const key in payload) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      const val = payload[key];
      
      if (typeof val === "string") {
        result[key] = sanitizeInput(val);
      } else if (typeof val === "object" && val !== null) {
        result[key] = sanitizePayload(val);
      } else {
        result[key] = val;
      }
    }
  }

  return result as T;
}
