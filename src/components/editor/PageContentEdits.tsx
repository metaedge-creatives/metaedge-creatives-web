import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useWebsiteConfig } from "@/hooks/use-website-config";
import { applyPageEdits } from "@/lib/page-edits";
export default function PageContentEdits() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { data } = useWebsiteConfig();
  useEffect(() => {
    if (window.frameElement?.hasAttribute("data-page-editor")) return;
    const root = document.querySelector(".site-page-content");
    const edits = data?.pageEdits[path];
    if (!root || !edits?.length) return;
    const run = () => applyPageEdits(root, edits);
    run();
    const observer = new MutationObserver(() => {
      observer.disconnect();
      run();
      observer.observe(root, { childList: true, subtree: true });
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [data, path]);
  return null;
}
