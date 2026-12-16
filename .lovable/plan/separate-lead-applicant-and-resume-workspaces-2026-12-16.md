# Separate lead, applicant and resume workspaces

## What changes
- Replace the combined Submissions destination cards with dedicated admin sidebar menus: **Website Leads**, **Job Applicants**, **Applicants**, **Resumes**, and **Website Connection**.
- Keep **Careers** for managing job openings. Job Applicants shows applications tied to a posted job; Applicants shows general applications; Resumes provides one secure file library across both.
- Add useful working tools: search, type/status filters, meaningful totals, CSV exports, secure resume access, application detail/history, interview scheduling, and clear CRM delivery states.
- Make Website Connection a practical status center with CRM lead read-back, recent content deliveries, integration destinations, and direct CRM links.
- Update notification links so each event opens its new dedicated section.

## CRM scope
- Link each new admin section to the corresponding CRM destination.
- The CRM is a separate project and its checked-out code is read-only from this chat. Its own sidebar cannot be edited here; that final CRM navigation change must be made from the CRM project.

## Branded emails
- Add the real MetaEdge Creatives logo to the email header and retain the maroon color scheme and Plus Jakarta Sans/Poppins typography from the supplied reference.
- Keep every existing template editable and verify the rendered preview, including the interview and application emails.

## Verification
- Add focused tests for applicant grouping and lead filtering/export rules.
- Run the full test suite and type check, then exercise the new signed-in admin menus and email preview in the browser.
