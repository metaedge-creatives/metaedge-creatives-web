import { useMemo } from "react";
import { useWebsiteConfig } from "./use-website-config";
const assets = import.meta.glob("../assets/*.{png,jpg,jpeg,webp,gif,avif}", {
  eager: true,
  query: "?url",
  import: "default",
});
export function useImageLibrary() {
  const { data } = useWebsiteConfig();
  return useMemo(
    () =>
      [
        ...(data?.media ?? []),
        ...Object.entries(assets).map(([path, url]) => {
          const name =
            path
              .split("/")
              .pop()
              ?.replace(/\.[^.]+$/, "")
              .replace(/-/g, " ") ?? "Website image";
          return { id: path, name, alt: name, url: String(url) };
        }),
      ].filter((m, i, all) => all.findIndex((v) => v.url === m.url) === i),
    [data?.media],
  );
}
