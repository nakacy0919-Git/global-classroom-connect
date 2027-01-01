# GCC Certificate Generator

## Deployment order
1. Review the feature branch and run npm ci, npm run build, node --test tests/*.test.mjs.
2. Apply supabase/migrations/20270101113000_gcc_certificates.sql to GCC Supabase only.
3. Preview with the existing VITE_SUPABASE_URL and publishable key, then verify public, teacher and host routes on desktop and phone.
4. Deploy using the existing manual Vercel workflow; git deploymentEnabled remains false.

## Administrator
- Open #/certificate-admin from the host sidebar. Choose an existing GCC session or create a manual one.
- Upload landscape PNG/JPG/WebP or reuse the background and positioning from a prior certificate session. The image is fitted to A4 with no cropping, compressed on-device, then stored in Supabase Storage. Set each field's x/y position, size and color with preview clicks or sliders. Hide optional date/title when already embedded in artwork. Name and ID must be visible. Download sample PDF to proof the layout before issuing any real certificate.
- Confirm actual attendance before adding names: paste one name per line or check the imported participant candidates. Assign a responsible teacher to allow scoped class downloads.
- Save; the generated code is shown once. Copy it for distribution to attendees. Code can be rotated in settings without changing existing IDs. Do not send it in public channels.
- See issued status and timestamp in the roster. Select up to 50 people per combined PDF.

## Participants
- #/certificates accepts the session code and full name, without login or email. A4 PDF is generated locally and downloaded. Share / email PDF uses the device share sheet for a PDF file; if unsupported download, then attach manually. No automated delivery service or mail quota consumption.
- Verification requires both certificate ID and full name. Issued IDs remain stable and verification continues after claims expire.
- Approved teachers can use #/certificate-teacher for only their assigned recipients.

## Privacy and load
- Vercel serves the application only. No Vercel Functions, PDF rendering, uploads, email or jobs. Supabase handles private certificate metadata, narrowly authorized RPCs, and a public bucket for non-personal background artwork (not certificates). PDFs and emails are not stored.
- Session code indexed by keyed HMAC; random certificate IDs; IP and session-based limits. Shared access code plus name is not proof of an individual's identity. Administrators should keep codes private; exact duplicate normalized names cannot be distinguished using just these two inputs and need a manually differentiated name before issue.
- Legacy event registrations without a verified teacher-account mapping are imported unassigned; set the teacher in the certificate roster explicitly. Imported registrations are candidates, not proof of attendance.
- The artwork and certificate details are locked after first issuance. New design requires a new certificate session. Up to 50 pages per batch avoids mobile memory pressure; raster PDF at 1684x1191.
- Public bucket only accepts host-uploaded JPEG templates, never names or generated PDFs.
