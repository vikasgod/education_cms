# LearnHub LMS — Next.js starter

A custom LMS starter built with Next.js App Router, TypeScript, Tailwind CSS, MongoDB/Mongoose, Razorpay and PDF certificate generation.

## Included in this starter
- Public home, about, contact, course listing/details and blog listing
- Student registration/login with hashed passwords and HTTP-only JWT cookie
- Student profile/dashboard and paid course order list
- Admin-only course, order, coupon, testimonial and blog management; blogs and testimonials support create, list, edit, delete and paginated admin views
- Blog covers and testimonial photos can be uploaded as JPG, PNG or WebP (up to 5 MB) and are stored in `public/uploads`; use persistent writable storage when deploying
- Admin dashboard totals for courses, blogs and orders
- Razorpay order creation and payment-signature verification endpoint
- Course enrollment after verified payment
- Video progress endpoint, exam submission/scoring and certificate PDF endpoint
- MongoDB models for users, courses, orders, coupons, testimonials, blogs, progress, exams, attempts and certificates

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
- The current `/api/progress/complete` route is an API placeholder. Do not call it from an ordinary button: completion must be confirmed by a trusted private video player/provider webhook or server-validated playback event. Otherwise a student can mark videos complete without watching.
- The PDF link is course material only. Exam question authoring/import from the PDF is not implemented. Admin must create the 10 MCQ records in the `Exam` collection (with `correctIndex` kept server-side); build an admin exam authoring UI before production.
- Coupon creation UI and storage are included, but coupon validation/application is not yet wired into checkout. Add server-side validation, expiry/max-use checks and atomic usage increments before enabling coupon marketing.
- Course pages let students add courses to a browser-persisted cart or buy directly. Cart checkout creates one Razorpay payment for the selected published courses, and verified payment enrolls each course. Configure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` with test keys to try the checkout; use Razorpay's test payment methods before switching to live keys.
- Razorpay payment verification endpoint is included. Production should also configure Razorpay webhooks and make webhook handling idempotent before accepting real payments.
- Testimonials and blog admin APIs/screens are basic starter versions; edit/delete controls and full public detail pages can be added.
- Profile editing, password reset, email verification, order invoice, course progress UI, admin exam authoring, certificate listing UI and PDF-derived MCQ extraction remain to be implemented.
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
- `/admin/courses`, `/admin/orders`, `/admin/coupons`, `/admin/testimonials`, `/admin/blogs`

## Suggested next development milestone
Finish production workflows in this order:
1. Admin seed/bootstrap and role management
2. Private video hosting and trusted completion callbacks
3. PDF upload/storage and admin exam builder (10 MCQs per video)
4. Coupon apply + order price calculation
5. Razorpay webhook verification/idempotency
6. Student exam UI, certificate list and certificate download buttons
7. Profile editing, blog detail, testimonial CRUD and contact email delivery
