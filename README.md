# High Priestess by Ritashu

The website and its admin. This page is for the person looking after it. No coding is needed to follow it.

## See it on your computer

You need [Node.js](https://nodejs.org) 22.18 or newer. In this folder, run these two lines in a terminal:

```
npm install
npm run dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin

This is a **practice copy**. The admin opens without a password, and whatever you change stays on your computer. Try everything. To start again, delete the folder called `data`.

To see it on your phone, connect the phone to the same Wi-Fi and open the "Network" address that appears in the terminal.

## Put it online

Do these once, in this order.

1. **GitHub.** Make the repository private: Settings, then General, then "Change visibility" at the bottom. Then push this folder to it.
2. **Vercel.** On [vercel.com](https://vercel.com) choose "Add New", then "Project", pick this repository and deploy. Change nothing in the settings.
3. **Storage.** In the project on Vercel open "Storage", create a **Blob** store, choose **Private** access, and connect it to this project. Bookings, photos and everything changed in the admin are kept there.
4. **Password.** In the project open "Settings", then "Environment Variables", and add `ADMIN_PASSWORD` with the password for the admin. Use a long one: a short sentence works well. Never write it in the code.
5. **Deploy again.** Open "Deployments" and choose "Redeploy" on the newest one. The storage and the password work only after this. The admin is at `your-address/admin`.
6. **Try it.** Change one price in the admin, press Update website, and look at the website on another phone. Send one booking from the form and find it in the admin.
7. **Domain.** In the project open "Settings", then "Domains", and add the domain. The main one is `www.thehighpriestess.in`, and it is also written in `next.config.ts` for search engines. If the main domain ever changes, change it there too.

To change the password later, change `ADMIN_PASSWORD` and deploy again. Everyone then has to sign in with the new one.

After that, every push to the main branch goes online by itself.

## What Ritashu can do alone

Prices, sessions, words, photos, feedback, videos, questions, the yearly prediction, the order of the page, the service pages, the small words and buttons, the privacy page, what Google shows, the phone number and social links, and all booking requests. It works on a phone.

New kinds of sections, a different look, or payments need a change in the code.

## Google

1. Open [Google Search Console](https://search.google.com/search-console), add `https://www.thehighpriestess.in/` as a "URL prefix" and choose "HTML tag". The code is already in the website (`app/layout.tsx`), so press Verify.
2. Open "Sitemaps" and send `sitemap.xml`. It lists every page and keeps itself up to date.

## Good to know

- **The admin wins.** What is saved in the admin replaces the words in the code. If you change a price in the code and nothing happens on the live website, change it in the admin.
- **Feedback from visitors.** Anyone can leave a name and a message under "Feedback" on the website. Nobody sees it until it is added: open "Page sections", then "Client feedback", press "Add to the website" and then "Update website". At most 200 messages wait at a time, so delete the ones you do not want.
- **Bookings are private.** They hold names, phone numbers and birth details. Anyone with the admin password sees them, so share it with care. Delete the ones you no longer need. Ask Ritashu to read the privacy page (`/privacy`) before the launch.
- **Costs.** Vercel's free plan (Hobby) is only for personal, non-commercial use, so a website that sells sessions needs a paid plan. The free plan also has a monthly allowance for the storage: 10,000 reads and 2,000 writes or lists. If it runs out, the storage stops for 30 days. Look at the usage page in Vercel after a big video goes out.
- **Photos come from Cloudinary.** The website asks Cloudinary for each photo, and shows its own copy when Cloudinary cannot send it. New photos need no extra step: Cloudinary fetches them from the live website the first time someone looks at them. To replace a photo in the project, give the new one a new file name, because Cloudinary keeps the old picture under the old name. When the website gets its own domain, change the address in Cloudinary too, under "Settings", "Upload", "Auto Upload Mapping". To switch Cloudinary off, empty `CLOUD` in `lib/photos.ts`.
- **Undo after a mistake.** The admin has an Undo button. For yesterday's version, bring back the daily copy (`before-<date>.json` in the folder `content` of the Blob store).
