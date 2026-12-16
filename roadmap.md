# Website fixes and app connections
## Current request: Coolify deployment
- [x] Diagnose the screenshot and supply a Node production target, start command and Dockerfile.
- [x] Add a credential-free liveness probe and deployment instructions covering ports, secrets and backend migration prerequisites.
- [x] Audit hosting dependencies and update robots/sitemap links to the current hosting domain without changing records or permissions.
- [x] Run 77 regression tests; preview build OK; health, homepage, admin sign-in, robots and sitemap return 200 with no browser errors.
- [x] Use the tracked public backend configuration automatically in Docker; clean production build passed, health/home/admin returned 200, and no environment file was copied into production output.
- [ ] Verify the Docker image and live Coolify deployment — requires the owner's Coolify deployment/logs; Docker is unavailable here.
- [ ] Verify all features on an independent backend — requires migrating managed auth/data/files to an owner-controlled backend; the current privileged key cannot be exported.
- [x] Health check fix: container listens on IPv4 and IPv6 so Coolify's localhost check connects.
- [ ] Confirm a healthy Coolify redeploy — waits on the owner redeploying.

## Current request: one complete Job Applicants menu
- [x] Make Job Applicants a separate admin menu and remove the Applicants and Resumes menus.
- [x] Combine job-linked and general applications, resume tools, filters, exports, interviews and candidate emails in Job Applicants.
- [x] Keep Website Leads and Website Connection together in Website Workspace and redirect old applicant/resume links.
- [x] Run focused and full tests and type checks.
- [ ] Verify the signed-in desktop and mobile menus — owner sign-in has no matching account and temporary test-user approval is unavailable.

## Previous request: one combined website workspace
- [x] Replace the five separate sidebar entries with one Website Workspace menu.
- [x] Combine leads, job applicants, general applicants, resumes and connection status in one tabbed workspace.
- [x] Preserve existing deep links, filters, exports, interviews, secure resume downloads and CRM destinations.
- [x] Run focused and full tests and verify the signed-in combined workspace.

## Earlier request: dedicated lead, applicant, resume and connection menus
- [x] Add separate Website Leads, Job Applicants, general Applicants, Resumes and Website Connection admin menus with direct CRM destinations.
- [x] Add advanced lead filters, search, delivery states and CSV export.
- [x] Split job-linked and general application workspaces while preserving status history, interviews and candidate emails.
- [x] Add a secure searchable resume library with type filters, totals, CSV export and signed downloads.
- [x] Add a website connection status center with CRM read-back and recent content deliveries.
- [x] Add the real MetaEdge Creatives logo to the branded email header and verify rendered previews.
- [x] Add focused tests, run the full suite and verify the signed-in admin flows.
- [ ] Restore CRM lead read-back authorization — the published CRM currently returns 401 unauthorized to the website's read request.

## Accounts, careers, Resend notifications and backups
- [x] Apply the requested admin login email, confirm the existing account and grant admin access.
- [x] Verify the supplied admin password and signed-in portal flows.
- [x] Match the screenshot's applicant status labels and add interview scheduling with branded candidate emails.
- [x] Add the Email center's sent-email history, delivery totals, notification and template tabs.
- [x] Add six-digit email password resets for admin and client accounts.
- [x] Store applications and private resumes on this website while preserving CRM/Workspace Hub delivery.
- [x] Add an applicant manager with resume viewing, status history and candidate email updates.
- [x] Send Resend notifications for applications, form submissions and new chats; add admin notification controls.
- [x] Refresh the email designs with the MetaEdge color scheme and Plus Jakarta Sans.
- [x] Add admin export/restore for website records and resume files.
- [x] Verify public resume submission and cleanup, recovery screens, notification records, Resend acceptance, tests and preview build.
- [x] Verify a full six-digit password change, supplied-password sign-in, applicant interview email and signed-in backup export-import; disposable local records were removed.

## Earlier request: Mobile error, prominent admin logo and CRM control
- [x] Recheck mobile hook: explicit React imports already present, regression passed and preview build OK; reported error did not reproduce.
- [x] Enlarge admin loading/sign-in logo; desktop/mobile screenshots verified loaded images, no overflow and no runtime errors.
- [x] CRM connection: leads sent server-side with the access key; CRM content address built and tested (create, repeat, update, delete, validation).
- [ ] CRM lead read-back — the CRM's published site doesn't have the leads read address yet; owner needs to publish the CRM.
- [ ] Publish the website so the CRM can reach the content address.
- [x] Audit form paths: contact, newsletter, builder leads, chat start and applicants already target CRM; resumes target Workspace Hub. Chat/applicant CRM delivery failures are currently swallowed.
- [ ] Confirm the test enquiry ("Website Connection Test") appears in the CRM — needs the CRM published with read-back.

- [x] Verify the reported mobile-hook error against the running website (code is fine; error text came from the instruction, not the code).
- [x] Remove CAPTCHA from public contact, newsletter, and application forms.
- [x] Home page: render all sections immediately, header visible on load, slide dots no longer overlap banner text.
- [x] Connect contact/newsletter submissions to Metaedge CRM (test lead delivered).
- [x] Connect careers, applications and resumes to MetaEdge Workspace Hub (test application delivered).
- [x] Verify CRM delivery end to end.
- [x] Job applications also sent to CRM as leads (resume stays in Workspace Hub).
- [x] Live chat: asks name/email/phone first, lead sent to CRM, team replies from Admin Portal.
- [x] Login / Sign Up / password reset with real accounts.
- [x] Admin portal: live chats inbox + add/edit/delete portfolio projects.
- [x] Learn More buttons on home services; smoother page changes; glossier home page.
- [x] Make the user's email an admin (info@metaedgecreatives.com).
- [ ] Project photo uploads (currently image links) — workspace blocks public file storage.

## Request 25
- [x] Admin email info@metaedgecreatives.com granted admin
- [x] Google sign-in removed
- [x] Products section on/off switch in Admin Portal (off for now)
- [x] Faster page changes
- [ ] Stripe checkout for templates — postponed by the owner ("Not now"); resume when they are ready to add their key
- [x] Page Builder stage 1: drag-and-drop pages in Admin Portal, live at /p/<name>
- [ ] Page Builder stage 2: make the existing site pages (home, services, about...) editable in the builder

## Request: Elementor-style editor, dashboard, careers & blog
- [x] Careers, Blog and FAQ pages load real content; admin can manage all three
- [x] Dashboard redesigned with charts and widgets, top menu instead of sidebar
- [x] Full-screen visual editor: 30 widgets, containers, drag & drop, style/advanced controls, tablet/mobile settings, navigator, templates, page settings & SEO, global colors, revisions, undo/redo, copy/paste, shortcuts
- [ ] Popup builder, site-wide header/footer templates and AI writing help from the Elementor document — not built yet
- [ ] Editing the existing coded pages (home, services, about…) inside the editor — still separate from builder pages

## Request: Left navigation and Website editor workspace
- [x] Move Admin navigation to the left and set the requested portal heading.
- [x] Rename Page Builder to Website editor and provide its own ten-item left menu.
- [x] Implement screenshot-inspired Pages, Blogs, Header, Footer, Menu, Global styles, Media, SEO & redirects and read-only Editor users views.
- [x] Verify navigation and layouts in an isolated desktop/mobile preview; 19 regression tests passed.
- [ ] Verify real admin settings saves, page publish and editor-user listing — test-user sign-in approval unavailable; owner session unavailable.
- [ ] Full Elementor parity (popup design, reusable theme templates, AI authoring, dynamic loops, ecommerce and collaboration) — not implemented in this navigation/settings update.

## Request: Complete website and publishing controls
- [x] List built-in and dynamic public pages and edit their text, images and links at their original addresses.
- [x] Replace blog writing toolbar with a visual rich editor and shared image picker; improve the blog's featured section.
- [x] Expand header/footer controls and image selection; retain editable menus/social links.
- [x] Improve dashboard shortcuts, settings, sign-out and product featured-image controls.
- [x] Verify isolated editor interactions, 25 regression tests, public blog on desktop/mobile and SEO endpoints; email domain is active.
- [ ] Verify authenticated admin page/blog/product saves, profile/password settings and editor users — owner session unavailable and test-user approval unavailable.
- [x] Existing pages now convert to editable block layouts; original public content remains until explicit publishing. Complex coded interactions are not preserved by automatic conversion.

## Request: Full-screen unified editing and public page polish
- [x] Open existing and custom pages in the same full-screen block editor, without admin navigation.
- [x] Add reusable layout import/export and page finder; preserve original pages until publishing a replacement.
- [x] Remove portfolio spotlight and show all projects in the three-column grid.
- [x] Redesign FAQs and Testimonials with responsive layouts and working filters.
- [x] Refresh public header/navigation and verify desktop/mobile interactions.
- [x] Verify isolated full-screen editor, JSON import/export, navigator visibility, undo, Finder, responsive preview and public page/menu interactions; 35 tests passed.
- [ ] Verify actual admin saving/publishing and saved section persistence — test account approval unavailable.
- [ ] Remaining reference modules: popup triggers, theme-template conditions, AI generation, ecommerce checkout and collaboration — not implemented in this editor repair.

## Request: Reliable live Website editor
- [x] Confirm the configured sender domain is active; no duplicate email setup required.
- [x] Repair iframe style application, nested image/text selection and preview reset behavior.
- [x] Extend spacing, typography and image sizing controls; verify 22 regressions and real homepage preview edits, image replacement, undo/redo and resets.
- [ ] Verify authenticated publishing — test-user approval unavailable in this context.

## Request: Professional blog and delivery tools
- [x] Verify mobile hook and use explicit React imports; regression covers screen changes.
- [x] Professional image-led articles with four editable featured covers, captions, image sizing, full-screen writing, preview, export and grid/list views.
- [x] Review existing CRM/resume destinations and add a Submissions menu with direct access.
- [x] Repair admin header dropdown, navigation highlighting, sidebar collapse and mobile layout.
- [x] Add four editable transactional templates with saved designs, block ordering, undo/redo and exact server-rendered preview; sender reads saved designs.
- [x] Verify real article publish/read-back/delete and email save/read-back as a temporary admin, desktop/tablet/mobile layouts, and regression tests.
- [ ] Fresh CRM lead/resume delivery read-back — external CRM/Workspace Hub authenticated records are unavailable in this project; existing delivery endpoints are preserved.
- [ ] Automatic transactional triggers and live email delivery — templates are ready, but event wiring and recipient/delivery checks are not included in this editor update.
