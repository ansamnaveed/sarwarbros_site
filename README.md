# Sarwar Bros. IT Services Website

This is a Vue 3 + Firebase Firestore website for Sarwar Bros. IT Services. It includes:

- Animated public website
- Dynamic Firestore-driven content
- About, services, software, job portal, courses, location map, and contact sections
- Contact, job application, and course enrollment forms
- Admin editor at `admin.html`
- Firestore rules starter file

## Run Locally

Node is not installed on this computer, so this project uses CDN scripts and does not need a build step.

Open this file in a browser:

```text
SarwarBrosITServices/index.html
```

If your browser blocks Firebase or module requests from local files, run any simple static server from this folder. For example, if Python is installed:

```powershell
cd SarwarBrosITServices
python -m http.server 5173
```

Then open:

```text
http://localhost:5173
```

## Connect Firebase

1. Create a Firebase project.
2. Enable Firestore Database.
3. Enable Authentication, then enable Email/Password sign-in.
4. Create one admin user in Firebase Authentication.
5. Open `js/firebase-config.js` and replace the placeholder values with your Firebase web app config.
6. In Firebase Console, copy the admin user's UID.
7. Open `firestore.rules`, replace `PASTE_YOUR_ADMIN_USER_UID_HERE`, and publish the rules.
8. Open `admin.html`, sign in, click `Defaults`, then click `Save`.

The public website reads from:

```text
site/public
```

The forms write to:

```text
contactMessages
jobApplications
courseEnrollments
```

## Editing Website Content

After Firebase is connected, use `admin.html` to edit the JSON content. You can change:

- Business name, subtitle, owner, phones, WhatsApp, address, and map query
- Hero text, stats, and announcements
- About section
- Services
- Jobs
- Courses
- Software solutions
- Contact form service options

The website listens to Firestore in real time, so saved changes appear without rebuilding the site.

## Job Post Format

Each job in the `jobs` array can use this format:

```json
{
  "id": "punjab-police",
  "title": "Punjab police Jobs 2026",
  "description": "<p>Long rich text description here.</p><ul><li>Eligibility details</li><li>Documents required</li></ul>",
  "isOpen": true,
  "image_url": "https://www.gstatic.com/mobilesdk/260209_mobilesdk/cloud_storage.png",
  "location": "Punjab",
  "last_date": "25 July 2026",
  "website_url": "ppsc.gov.pk"
}
```

Notes:

- `description` supports basic rich text HTML like `p`, `br`, `strong`, `ul`, `ol`, `li`, and `a`.
- The older misspelled field `descrition` is also supported as a fallback.
- `image_url` can be a normal image URL or a Google Drive sharing link.
- `website_url` can be written as `ppsc.gov.pk` or `https://ppsc.gov.pk`; the site will open it from the Apply button.

## Deploy to GitHub Pages

This project includes a GitHub Actions workflow at `.github/workflows/pages.yml`.

1. Create a GitHub repository.
2. Push this folder to the repository's `main` branch.
3. In GitHub, open `Settings` -> `Pages`.
4. Set `Source` to `GitHub Actions`.
5. Open the `Actions` tab and wait for `Deploy to GitHub Pages` to finish.

The live site will be available at:

```text
https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPOSITORY_NAME/
```

If you use the admin login on GitHub Pages, add `YOUR_GITHUB_USERNAME.github.io` to Firebase Authentication's authorized domains.

## Deploy to Firebase

You can deploy this folder to Firebase Hosting, Netlify, Vercel, GitHub Pages, or any static hosting service.

For Firebase Hosting after installing Firebase CLI:

```powershell
firebase login
firebase init hosting
firebase deploy
```

This folder already includes `firebase.json` and `firestore.rules`, so during `firebase init hosting` you can keep the existing hosting configuration.
