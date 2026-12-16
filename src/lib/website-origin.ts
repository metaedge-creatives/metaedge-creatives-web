/** Search discovery follows the host serving the request, including test ports. */
export function websiteOrigin(requestUrl: string): string {
  return new URL(requestUrl).origin;
}