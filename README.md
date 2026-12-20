# EduCare-DS

A learning app for children with Down syndrome. It has learning games, speech practice, daily schedules, and classes where teachers and therapists assign exercises.

## Roles

| Role | Logs in with | Can do |
|---|---|---|
| **Admin** | email + password | Create classes, teachers, therapists and children. Assign children and staff to classes. Reset child PINs. |
| **Teacher** / **Therapist** | email + password | See their classes, assign games or speech exercises to a class, and see each child's progress and full report. |
| **Parent** | email + password | See each child's class, assigned exercises, results and reports. Manage the child's daily schedule. |
| **Child** | username + 4-digit PIN | See their class and exercises, play games, practice speech, use Buddy and the schedule. |

There is no public sign-up. The admin creates every account. When the admin adds a child, they enter the parent's email: an existing parent account is linked, or a new one is created.

## Running locally

```bash
npm install && (cd server && npm install)

# server/.env needs MONGO_URI, JWT_SECRET and PORT (see server/.env.example)
cd server
npm run seed        # demo data (wipes the database!)
npm start           # API on http://localhost:5000

# in another terminal, from the project root
npm run dev         # app on http://localhost:8080
```

To point the app at a different API, set `VITE_API_URL` (default `http://localhost:5000/api`).

To create the first admin in a real database without seeding, run `cd server && npm run create-admin -- "Full Name" admin@school.org 'strong-password'`.

### Testing with a local MongoDB

If MongoDB runs on your machine (`brew services start mongodb-community`), the `:local` scripts use the `educare_local` database at `mongodb://127.0.0.1:27017` and ignore `MONGO_URI` in `server/.env`:

```bash
cd server
npm run seed:local   # demo data into educare_local (wipes only that database)
npm run dev:local    # API on http://localhost:5000
# then `npm run dev` from the project root, as above
```

`npm run create-admin:local -- "Name" email password` adds an admin to the local database.

### Demo accounts (after `npm run seed`)

- Grown-ups, password `password123`: `admin@example.com`, `teacher@example.com`, `therapist@example.com`, `parent@example.com`, `emma@example.com`
- Kids, PIN `1234`: `leo`, `mia`, `noah`

## Where things live

- `server/lib/access.js` holds who can see which child or class. Every data route uses it.
- `server/lib/activities.js` and `src/lib/activities.ts` list the assignable activities. Keep the two in sync.
- An assignment link (`/games?play=…&level=…&assignment=…` or `/speech?assignment=…`) tags the result with the assignment. That is how the progress screens work out "done".
