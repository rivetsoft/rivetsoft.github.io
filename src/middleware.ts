import { defineMiddleware } from "astro:middleware";
import { localeFor } from "./i18n/config";
import { messages } from "./i18n/catalog";
import { names } from "./i18n/names";
import { translatedPaths } from "./i18n/pages";
import { translatePage } from "./i18n/segments.mjs";

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const locale = localeFor(context.url.pathname);
  if (!locale || !response.headers.get("content-type")?.includes("text/html")) return response;
  const link = (href: string) => {
    if (!href.startsWith("/") || href.startsWith("//")) return href;
    const [, path, rest] = href.match(/^([^?#]*)(.*)$/)!;
    return translatedPaths.has(path.slice(1)) && !localeFor(path) ? `/${locale.path}${path}${rest}` : href;
  };
  const html = translatePage(await response.text(), { code: locale.code, messages: messages[locale.path], names, link });
  return new Response(html, { status: response.status, headers: response.headers });
});
