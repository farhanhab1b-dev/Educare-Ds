# EduCare-DS

A learning app for children with Down syndrome. It has learning games, speech practice, daily schedules, and classes where teachers and therapists assign exercises.

## Roles

| Role | Logs in with | Can do |
|---|---|---|
| **Admin** | email + password | Approve or reject sign-ups. Create classes, assign teachers and therapists to them, and enroll students. Can also add staff and students directly and reset student PINs. |
| **Teacher** / **Therapist** | email + password | See their classes and students. Assign tasks (a game at a level, or speech practice) to a class for one day or every day. See a daily report for any date, and daily / weekly / monthly / yearly stats for the class and for each student. |
| **Parent** | email + password | See each child's tasks (done and pending), a daily report for any date, daily / weekly / monthly / yearly stats, charts, and a printable report. Manage the child's home schedule. |
| **Student** | username + 4-digit PIN | See today's tasks, do them, and see their own reports. Nothing else. |

**Sign-up.** Teachers, therapists and parents sign up at `/register`; a parent adds their children (name, age, username and PIN) in the same form. Nobody can log in until the admin approves. Approving a parent approves their children too, and the admin picks each child's class at that point.

**Tasks and days.** A task is for one day, or every day from a start date to an optional end date. A game task is done for a day when the student finishes the game that day; a speech task when they practice the set number of words. A one-day task still not done shows on the student's list as late, and counts as done if finished later. A student's tasks count from the day they joined their class.

**Free play.** Free-play games, speech practice and the Buddy AI chat are hidden from students for now. Students open games and speech practice only from a task. To bring free play back, set `FREE_PLAY_FOR_STUDENTS` to `true` in `src/lib/features.ts`.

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
- Students, PIN `1234`: `leo`, `mia`, `noah`
- Waiting for approval: `bilal@example.com` (teacher) and `sara@example.com` (parent, with student `zara`)
- About 60 days of task history, so the reports and stats tables have data

## Where things live

- `server/lib/access.js` holds who can see which child or class. Every data route uses it.
- `server/lib/activities.js` and `src/lib/activities.ts` list the assignable activities. Keep the two in sync.
- An assignment link (`/games?play=…&level=…&assignment=…` or `/speech?assignment=…`) tags the result with the assignment. That is how the progress screens work out "done".
- `server/lib/progress.js` holds the report maths: which days a task is due, its status on a day, day reports and the stats tables. The browser sends its timezone offset so days match the viewer's calendar.
