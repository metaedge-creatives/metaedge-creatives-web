<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Imported MetaEdge site
- Pages from the original Replit site live in src/pages and are mounted by thin route files in src/routes; keep page logic in src/pages. Why: keeps the imported code diffable against the source.
- Imported code imports routing helpers from src/lib/wouter-compat.tsx (wouter-style API on TanStack Router). Why: avoids rewriting ~80 call sites.
- Tailwind theme comes from tailwind.config.ts via @config in src/styles.css (HSL tokens). Why: preserves the original v3 theme exactly.
- tsconfig strict extras (noUncheckedIndexedAccess, exactOptionalPropertyTypes, noPropertyAccessFromIndexSignature, noImplicitReturns) are off. Why: imported code was written without them.
- react-icons is pinned to 5.4.0. Why: later versions removed brand icons the site uses.
- Home page sections are imported eagerly and server-rendered (no IntersectionObserver/React.lazy gating). Why: lazy gating left large blank areas while visitors scrolled.
- Before hydration, styles.css forces framer-motion `opacity:0` inline styles visible, and SiteLayout sets MotionGlobalConfig.instantAnimations until `html[data-hydrated]` is set. Mark elements that must stay hidden (inactive slides, hover glows) with `data-keep-hidden`. Why: entrance animations otherwise leave pages blank while scripts load.
- Login/Sign Up link to the CRM portal (src/lib/crm-links.ts). Why: client accounts live in the CRM.
- Leads use submitLead with a server-side CRM key; submitJobApplication saves private resumes locally before forwarding them. Why: external failures must not lose applicants.
- Live chat lives in Lovable Cloud (chat_conversations/chat_messages); visitors have no account and reach their chat only via server functions in src/lib/chat.functions.ts that check a per-chat visitor_token; admins reply via RLS (has_role admin). Why: the CRM has no public chat API.
- Accounts use Lovable Cloud auth through src/hooks/use-client-auth.ts; admins are granted by the signup trigger from public.admin_emails (or a user_roles row). Why: roles must never come from user-editable data.
- Portfolio = static src/data/portfolio.ts (+ portfolio-more.ts) plus portfolio_projects rows merged by src/hooks/use-projects.ts. Project images are links because the workspace blocks public storage buckets.
- Products (templates store) = public.products rows managed in the Admin portal Products tab; shown at /products and /products/$slug via src/hooks/use-products.ts. Why: owner adds templates without code changes.
- Site-wide on/off switches live in public.site_settings (key, enabled), admin-editable; the Products module is gated by key `products_module` via useProductsEnabled in src/hooks/use-site-settings.ts. Why: owner toggles modules without code changes.
- Sign-in is email/password only (Google removed at the owner's request).
- Page Builder: pages are public.builder_pages rows (blocks = tree of {id,type,props,style,children}, settings jsonb) edited in the full-screen Elementor-style editor (src/components/builder/Editor.tsx) and served at /p/$slug. Widget catalog, style/advanced controls and tree ops live in src/lib/builder-blocks.ts; widgets render in BlockView.tsx; saves also insert builder_page_revisions. Responsive styles use container queries on `.bld-page` (and `@3xl:` instead of `md:` inside widgets) so the editor's device preview matches the live page. Why: owner wanted a real Elementor-like editor.
- Careers, blog posts and FAQs are Lovable Cloud tables (careers, blog_posts, faqs) read via src/hooks/use-content.ts and managed in Admin → Careers / Blog / FAQs. Why: the imported pages called the old Replit /api endpoints, which don't exist here.
- Admin portal uses a left sidebar and a separate ten-section Website editor navigation in AdminShell; SiteLayout skips public chrome on /admin. Why: editing tools must replace administration navigation inside the Website editor.
- Admin and client portals are separate: /admin shows its own dark sign-in (src/pages/account/AdminLogin.tsx) and never sends people to /client/login; password reset links carry ?portal=admin|client so /reset-password returns to the right portal. Why: owner wants the two portals entirely different.
- App emails use server-only Resend and the React Email registry; recovery uses hashed six-digit codes. Why: the owner chose Resend and shared editable designs.

- Website-wide editor settings live in site_settings.value under website_editor, with existing admin-only writes; public chrome consumes that configuration and websiteSeoMiddleware serves validated redirects, robots and sitemap. Why: one saved source controls the live website without changing coded page content.

- Existing pages use the live iframe inspector with website_editor.pageEdits; custom pages use the block Editor and pageLayouts. Apply edits to either layout and keep preview snapshots reversible. Why: native pages must retain their exact layout and interactions.
- Blog articles support Tiptap JSON documents in the existing content column and legacy Markdown; render both through ArticleContent without raw HTML. Why: visual editing and published formatting share one safe representation.
- Reuse ImagePicker for blog, product, header/footer and page image selection from saved media or image addresses; do not add public storage buckets. Why: this workspace restricts public upload storage.

- Mount the visual editor in a document-body portal and lock background scrolling. Why: the editor replaces admin chrome across desktop and mobile without ancestor clipping or scroll interference.
- Reusable sections live in website_editor.savedSections and are cloned with new IDs on insertion; JSON layout import is validated against the widget registry. Why: templates can be shared across pages without duplicate element IDs or unsupported widgets.
- Inner page heroes use GlossyHero.tsx (dark maroon, like Portfolio); bodies stay light. Why: owner choice.
- `.site-page-content` in styles.css glosses light rounded cards site-wide; opt out with `data-no-gloss`. Why: glossy look everywhere.
- Coolify uses Dockerfile + build:coolify. Why: Node; managed build unchanged.
