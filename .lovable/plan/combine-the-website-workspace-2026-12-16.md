# Combine the website workspace

- Replace the five separate admin sidebar entries with one **Website Workspace** menu.
- Put Website Leads, Job Applicants, general Applicants, Resumes, and Website Connection into tabs inside that single workspace.
- Preserve existing filters, CSV exports, applicant status updates, interview emails, secure resume downloads, and CRM links.
- Keep old notification and bookmarked links working by opening the correct tab in the combined workspace.
- Add focused coverage for the workspace mapping, run the full tests and type check, then verify the signed-in desktop and mobile menus.

## Technical details

Add a `WebsiteWorkspace` container with a validated tab state and URL synchronization. Reduce `AdminShell` to one `workspace` section, map legacy section parameters to workspace tabs, and update notification links to `/admin?section=workspace&tab=...`.
