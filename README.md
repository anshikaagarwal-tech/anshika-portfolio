# Anshika Agarwal — Portfolio

A futuristic, recruiter-focused portfolio for an AI/ML, Data Science &amp; Software Development
profile. Dark glassmorphism UI, a live Three.js neural-constellation hero, GSAP scroll
storytelling, and a real Node/Express + MongoDB backend for the contact form.

---

## 1. Folder Structure

```
anshika-portfolio/
├── frontend/
│   ├── index.html              # All sections: hero, about, skills, projects, etc.
│   ├── css/
│   │   └── style.css           # Design tokens + full responsive stylesheet
│   ├── js/
│   │   ├── three-scene.js      # Three.js neural-constellation hero background
│   │   └── main.js             # Loader, cursor, nav, typing FX, GSAP reveals, filters, form
│   └── assets/
│       ├── images/             # Place og-cover.jpg, profile photo, project screenshots here
│       └── resume/             # Place Anshika_Agarwal_Resume.pdf here
│
├── backend/
│   ├── server.js               # Express app entry point
│   ├── config/
│   │   └── db.js               # MongoDB connection (Mongoose)
│   ├── models/
│   │   └── Message.js          # Mongoose schema for contact messages
│   ├── routes/
│   │   └── contact.js          # POST /api/contact
│   ├── middleware/
│   │   ├── validate.js         # express-validator rules + handler
│   │   └── rateLimiter.js      # express-rate-limit configs
│   ├── utils/
│   │   └── sendEmail.js        # Nodemailer — admin notification + sender confirmation
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## 2. Installation

### Prerequisites
- Node.js ≥ 18
- MongoDB (local install **or** a free MongoDB Atlas cluster)
- An SMTP-capable email account (Gmail App Password works well for testing)

### Frontend
The frontend is static — no build step required.

```bash
cd frontend
# open index.html directly, or serve it locally:
npx serve .
# or with VS Code's "Live Server" extension
```

By default, `main.js` calls the API at `http://localhost:5000/api`. To point it elsewhere
(e.g. in production), set this **before** `main.js` loads, in `index.html`:

```html
<script>window.PORTFOLIO_API_BASE = "https://your-api-domain.com/api";</script>
<script src="js/main.js"></script>
```

### Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env with your real MongoDB URI and SMTP credentials
npm run dev      # nodemon, auto-restarts on changes
# or
npm start        # plain node
```

The API will be live at `http://localhost:5000`. Health check: `GET /api/health`.

### Required assets before going live
1. `frontend/assets/resume/Anshika_Agarwal_Resume.pdf` — the actual résumé file the Download
   Resume button links to.
2. `frontend/assets/images/og-cover.jpg` — a 1200×630 social-preview image.
3. Replace the `anshikaagarwal` GitHub handle in `index.html` (GitHub Analytics section) and
   all social links with real URLs.
4. Replace `anshika.agarwal@example.com` with the real contact email throughout.

---

## 3. MongoDB Schema

`Message` collection (`backend/models/Message.js`):

| Field      | Type    | Notes                                   |
|------------|---------|------------------------------------------|
| name       | String  | required, 2–100 chars                    |
| email      | String  | required, validated format, lowercased   |
| subject    | String  | required, 3–150 chars                    |
| message    | String  | required, 10–3000 chars                  |
| ip         | String  | stored, not returned by default queries  |
| userAgent  | String  | stored, not returned by default queries  |
| status     | String  | `new` \| `read` \| `replied` \| `archived` |
| createdAt / updatedAt | Date | automatic timestamps          |

---

## 4. API Routes

| Method | Route            | Description                                  |
|--------|------------------|-----------------------------------------------|
| GET    | `/api/health`    | Health check                                  |
| POST   | `/api/contact`   | Validates, rate-limits, stores a message, sends admin + confirmation emails |

`POST /api/contact` body:
```json
{
  "name": "Jane Recruiter",
  "email": "jane@company.com",
  "subject": "Internship opportunity",
  "message": "Hi Anshika, we'd love to chat about..."
}
```

---

## 5. Security Implementation

- **Helmet** — sensible HTTP security headers by default.
- **CORS allow-list** — only origins listed in `CLIENT_ORIGINS` can call the API.
- **express-rate-limit** — global limiter (200 req / 15 min) plus a tighter limiter on
  `POST /api/contact` (5 req / 15 min by default — tune via `.env`).
- **express-validator** — server-side validation and HTML-escaping of all contact fields,
  independent of the frontend's own validation.
- **express-mongo-sanitize** — strips `$` / `.` operators from incoming data to prevent
  NoSQL injection.
- **Body size limits** — `express.json({ limit: '10kb' })` blocks oversized payloads.
- **Honeypot field** — a hidden `company_website` input; bots that fill it are silently
  no-opped on both the client and server.
- **Centralized error handler** — stack traces and internal error text are never leaked in
  production responses.

---

## 6. Deployment

### Frontend → Vercel
1. Push the `frontend/` folder to a GitHub repo (or import the monorepo and set the project
   **root directory** to `frontend`).
2. In Vercel: **New Project → Import → Root Directory: `frontend`**. No build command needed
   (static site) — Output Directory: `.`
3. Add an environment-style override for the API base by editing the inline script tag in
   `index.html` (see step above) to your deployed backend URL.
4. Deploy. Vercel gives you a `https://*.vercel.app` domain; attach a custom domain if desired.

### Backend → Render
1. Push the `backend/` folder to a GitHub repo (or set root directory to `backend` in a
   monorepo).
2. In Render: **New → Web Service → connect repo**.
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** add every variable from `.env.example` (Mongo URI, SMTP creds, etc.)
3. Once live, copy the Render URL (e.g. `https://anshika-api.onrender.com`) and use it as
   `window.PORTFOLIO_API_BASE` in the frontend.
4. Update `CLIENT_ORIGINS` in Render's environment settings to include your Vercel frontend
   domain, so CORS allows it.

### MongoDB → Atlas
1. Create a free cluster at mongodb.com/atlas.
2. Database Access → add a user with a strong password.
3. Network Access → allow access from anywhere (`0.0.0.0/0`) for Render, or restrict to
   Render's static egress IPs if available on your plan.
4. Copy the connection string into `MONGO_URI` in Render's environment variables.

---

## 7. Performance &amp; Accessibility Notes

- Fonts are loaded via `preconnect` + a single Google Fonts request with `display=swap`.
- GitHub stat images use `loading="lazy"`.
- All interactive elements have visible `:focus-visible` outlines.
- `prefers-reduced-motion` is respected — the Three.js scene, GSAP reveals, and CSS
  animations all degrade to static/instant states.
- Custom cursor and hover rings are disabled on touch devices via a `pointer: fine` media
  query, so mobile never loses default tap behavior.
- Semantic HTML (`<header>`, `<main>`, `<section>`, `<footer>`, labeled form fields) plus a
  `Person` JSON-LD block for SEO/rich results.

---

## 8. Customization Checklist

- [ ] Swap placeholder project screenshots for real ones in `.project-card__screen`
- [ ] Replace social links, email, and GitHub handle
- [ ] Add real certification/hackathon names in the Achievements section
- [ ] Connect a real domain + update `og:url` / canonical tag
- [ ] Set production `.env` values and rotate the SMTP app password
