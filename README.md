# Ujjwal Electropathy — Full-Stack Website + Admin Panel

A responsive healthcare website with a full content-managed Admin Panel:

- React + Vite frontend, Express + MongoDB backend
- Hero slides, About Us, Clinical Services, Doctors, Products/Medicines,
  Product Categories, Appointments, Contact Messages, Emergency Requests,
  Patient Reviews and Settings — all editable from `/admin`
- Product/medicine images (and every other image in the admin panel) are
  stored **permanently in MongoDB via GridFS**, so they survive server
  restarts, redeploys, and hosting changes
- JWT-protected admin authentication
- Emergency call button, responsive mobile navigation

## 1. Requirements

- Node.js 18+
- MongoDB (local install, or a persistent hosted instance such as MongoDB Atlas)

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run seed
npm run dev
```

Backend runs at `http://localhost:5000`.

The seed script is **safe to re-run at any time** — it only creates records
in collections that are currently empty, and never deletes or overwrites
data you've since added or edited from the Admin Panel.

## 3. Frontend setup

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`.

## 4. Admin login

The seed script creates:

- Email: `admin@ujjwalelectropathy.com`
- Password: `Admin@12345`

**Change this password before any production deployment** (edit it directly
in MongoDB, or add a "change password" flow before going live).

Open `http://localhost:5173/admin/login` to sign in.

## 5. Environment variables

`backend/.env` (see `backend/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ujjwal_electropathy
JWT_SECRET=change_this_to_a_long_random_secret
CLIENT_URL=http://localhost:5173
EMERGENCY_PHONE=+91XXXXXXXXXX
```

`frontend/.env` (see `frontend/.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
VITE_EMERGENCY_PHONE=+91XXXXXXXXXX
```

For the Vercel deployment, set `VITE_API_URL` to
`https://ujjwal-electropathy-web.onrender.com/api` in the project's
Environment Variables and redeploy. Production builds use the deployed API
URL by default and will not send requests to localhost.

Never commit real `.env` files, JWT secrets, database credentials, or the
admin password to source control — only the `.env.example` files are committed.

## 6. How image storage works (GridFS)

Every image uploaded from the Admin Panel (product photos, doctor photos,
hero slides, category images, etc.) is uploaded to `POST /api/upload`,
which streams it directly into **MongoDB GridFS** — the same database
your `MONGO_URI` already points at. No separate file storage service,
bucket, or cloud credentials are needed.

- Images are served back publicly (no login required, since regular site
  visitors need to see them too) from `GET /api/files/:id`.
- Deleting/replacing an image removes the old GridFS file automatically.
- Because images live in MongoDB rather than the local `uploads/` folder,
  they are unaffected by server restarts, redeploys, or moving to new
  hosting — as long as `MONGO_URI` points at the same persistent database.
- Older images uploaded before this change (paths like `/uploads/xyz.jpg`)
  keep working: the backend still serves the `backend/uploads/` folder as a
  static directory for backward compatibility.

For production, point `MONGO_URI` at a persistent database (e.g. MongoDB
Atlas) rather than a local MongoDB instance that could be wiped.

## 7. Main routes

Frontend (public):
`/`, `/about`, `/services`, `/services/:id`, `/doctors`, `/blogs`,
`/products`, `/appointment`, `/contact`

Frontend (admin, JWT-protected — redirects to `/admin/login` if not
authenticated):
`/admin/dashboard`, `/admin/hero-slides`, `/admin/about`, `/admin/services`,
`/admin/doctors`, `/admin/products`, `/admin/categories`,
`/admin/appointments`, `/admin/messages`, `/admin/emergency`,
`/admin/reviews`, `/admin/settings`

Backend API (selected):
`/api/auth/login`, `/api/dashboard/stats`, `/api/doctors`, `/api/services`,
`/api/products`, `/api/products/admin`, `/api/categories`,
`/api/categories/admin`, `/api/appointments`, `/api/contact`,
`/api/emergency`, `/api/reviews`, `/api/settings`, `/api/upload` (admin,
multipart image upload), `/api/files/:id` (public image retrieval,
admin-only delete).

Admin-only write endpoints (`POST`/`PUT`/`PATCH`/`DELETE` on the resources
above, plus `/api/upload`) all require a valid `Authorization: Bearer
<token>` header from the JWT auth middleware — this is enforced on the
backend, not just hidden in the UI.

## 8. Testing persistence

After adding a product with an image from the Admin Panel:

1. Refresh the browser — product and image should still show.
2. Restart the backend (`Ctrl+C`, then `npm run dev` again) — product and
   image should still show, because both live in MongoDB.
3. Re-run `npm run seed` — existing data is left untouched (only ever fills
   in empty collections).

## 9. Production deployment notes

- Replace the JWT secret with a long random value.
- Change the demo admin password.
- Use a persistent MongoDB deployment (e.g. MongoDB Atlas) for `MONGO_URI`.
- Restrict `CLIENT_URL`/CORS to your real frontend domain.
- Serve everything over HTTPS.
- Replace placeholder clinic details, phone numbers, address, doctors,
  services and products with verified content before going live.