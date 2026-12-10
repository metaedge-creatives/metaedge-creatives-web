// Thin adapter so the imported site's wouter-style calls run on TanStack Router.
import {
  Link as RouterLink,
  Navigate,
  useNavigate,
  useParams as useRouterParams,
  useRouterState,
} from "@tanstack/react-router";
import { forwardRef, useCallback, type AnchorHTMLAttributes, type ReactNode } from "react";

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href?: string;
  to?: string;
  children?: ReactNode;
};

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { href, to, children, ...rest },
  ref,
) {
  const target = href ?? to ?? "/";
  if (/^(https?:|mailto:|tel:)/.test(target) || target.includes("#")) {
    return (
      <a ref={ref} href={target} {...rest}>
        {children}
      </a>
    );
  }
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <RouterLink ref={ref} to={target as any} {...(rest as any)}>
      {children}
    </RouterLink>
  );
});

export function useLocation(): [string, (to: string, opts?: { replace?: boolean }) => void] {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const go = useCallback(
    (to: string, opts?: { replace?: boolean }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      void navigate({ to: to as any, replace: opts?.replace });
    },
    [navigate],
  );
  return [pathname, go];
}

export function useRoute(pattern: string): [boolean, Record<string, string> | null] {
  const [pathname] = useLocation();
  const p = pattern.split("/").filter(Boolean);
  const a = pathname.split("/").filter(Boolean);
  if (p.length !== a.length) return [false, null];
  const params: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    const seg = p[i]!;
    if (seg.startsWith(":")) params[seg.slice(1)] = decodeURIComponent(a[i]!);
    else if (seg !== a[i]) return [false, null];
  }
  return [true, params];
}

export function useParams<T extends Record<string, string> = Record<string, string>>(): T {
  return useRouterParams({ strict: false }) as unknown as T;
}

export function Redirect({ to }: { to: string }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Navigate to={to as any} replace />;
}
