# LearnHub LMS — Next.js starter

A custom LMS starter built with Next.js App Router, TypeScript, Tailwind CSS, MongoDB/Mongoose, Razorpay and PDF certificate generation.

## Included in this starter
- Public home, about, contact, course listing/details and blog listing
- Homepage team carousel with member photos, roles, introductions, qualifications, skills, controls and expandable profiles
- Course management with learning outcomes, topics, prerequisites, target audience, level, language and duration
- Admin-managed course categories with a category dropdown in course creation/editing
- Student registration/login with hashed passwords and HTTP-only JWT cookie
- Student profile/dashboard and paid course order list
- Admin-only course, order, coupon, team and blog management; blogs and team profiles support create, list, edit, delete and paginated admin views
- Blog covers and team photos can be uploaded as JPG, PNG or WebP (up to 5 MB) and are stored in `public/uploads`; use persistent writable storage when deploying
- Admin dashboard totals for courses, blogs and orders
- Razorpay order creation and payment-signature verification endpoint
- Course enrollment after verified payment
- Admin-authored 10-question course exams, five-minute attempts, result review and certificates for scores of 70% or higher
- MongoDB models for users, courses, orders, coupons, team profiles (stored in the existing testimonials collection), blogs, progress, exams, attempts and certificates

## Requirements
- Node.js 20.9+
- MongoDB local or Atlas
- Razorpay test account for payment testing

## Setup
1. Extract the zip and open this folder in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `MONGODB_URI`, a long random `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
5. Add Razorpay test keys to `.env.local`.
6. Run `npm run dev`.
7. Open http://localhost:3000.
8. Login with the admin email/password from `.env.local`, then visit `/admin`.

## Important setup notes
- The starter intentionally does not seed fake courses or users. Admin is created on first admin API access only if `ensureAdminSeed()` is called; to seed the admin, add `await ensureAdminSeed()` in a protected admin bootstrap route or create the admin manually in MongoDB. Never expose an unauthenticated admin-seed endpoint in production.
- Purchased courses show a YouTube thumbnail with a play button in My Courses and open the video in a modal. If a course video URL is invalid, a sample YouTube video is shown until a valid link is configured. Course video settings accept YouTube URLs or YouTube iframe embed code; the player extracts and validates only the video ID and never renders supplied HTML. The raw YouTube URL is not rendered as a link, but iframe video IDs/URLs remain visible to the viewer in browser developer tools; use a private video platform (for example, Bunny Stream or Mux) with short-lived signed playback tokens for actual content protection.
- The course player unlocks the revision PDF and exam after YouTube reports playback ended. This is a learner-flow gate, not tamper-proof proof of watching; a determined student can bypass client-side checks. Use a provider with signed playback events/webhooks if verified watch completion is required.
- Add each course's PDF URL in course settings. The learner page displays the download link only after the video completion step. Admins create and edit exactly 10 MCQs per course under `/admin/exams`; correct answers stay server-side until submission. Each learner gets one attempt, answers are saved as selected, and the server enforces the five-minute expiry and 70% certificate threshold.
- Coupon creation UI and storage are included, but coupon validation/application is not yet wired into checkout. Add server-side validation, expiry/max-use checks and atomic usage increments before enabling coupon marketing.
- Course pages let students add courses to a browser-persisted cart or buy directly. Cart checkout creates one Razorpay payment for the selected published courses, and verified payment enrolls each course. Configure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` with test keys to try the checkout; use Razorpay's test payment methods before switching to live keys.
- Razorpay payment verification endpoint is included. Production should also configure Razorpay webhooks and make webhook handling idempotent before accepting real payments.
- Team profiles and blogs can be created, edited, hidden and deleted in the admin; public blog detail pages are not included.
- Profile editing, password reset, email verification, order invoice, certificate listing UI and PDF-derived MCQ extraction remain to be implemented.
- Contact form uses a placeholder `mailto:` address. Replace it or connect a transactional email service.
- Validate all user inputs, configure rate limiting, CSRF/origin checks, secure headers, logging, backups and privacy/terms pages before production.

## Main routes
- `/` public home
- `/courses` course catalog
- `/cart` cart and multi-course checkout
- `/login`, `/register`
- `/dashboard` student account
- `/learn/[courseId]` purchased course
- `/admin` admin home
- `/admin/courses`, `/admin/orders`, `/admin/coupons`, `/admin/team`, `/admin/blogs`
- `/admin/testimonials` redirects to `/admin/team` for compatibility
- `/team` active team-member list; select a member to view their details
- `/team/[memberId]` public profile details for active team members
- `/admin/categories` course category management
- `/admin/exams` course exam authoring

## Suggested next development milestone
Finish production workflows in this order:
1. Admin seed/bootstrap and role management
2. Private video hosting and trusted completion callbacks
3. PDF upload/storage and PDF-derived MCQ assistance
4. Coupon apply + order price calculation
5. Razorpay webhook verification/idempotency
6. Certificate listing UI
7. Profile editing, blog detail, team profile CRUD and contact email delivery
