# Content and email documents

- Transactional email designs live in the admin-protected site_settings email_templates key and use a validated block schema shared with React Email; keep account emails separate. Why: safe visual previews and sending use the same document without arbitrary HTML.
- Article reading utilities parse both Tiptap JSON and legacy Markdown; use topic-specific bundled cover art only when no featured image is saved. Why: reading times count visible words and existing articles remain image-led.
- CRM content sync: /api/public/crm/content checks WEBSITE_ACCESS_KEY timing-safely; collection mapping in crm-content.ts, writes in crm-content.server.ts, processed event_ids in crm_content_events. Why: one validated, idempotent entry point for CRM edits.
- The SSR entry handles GET/HEAD `/healthz` before loading app logic. Why: liveness probes must not need credentials or disclose private configuration.
- Robots and sitemap links use the current request origin. Why: discovery must follow the active hosting domain, not a previous deployment.
