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
2. **Netlify.** Make a free account at [netlify.com](https://www.netlify.com). Choose "Add new project", then "Import an existing project", pick GitHub and this repository, and deploy. Change nothing in the settings.
3. **Make it public.** A new project starts private, so only you can open it. When the first version is ready, look at it, then choose **Make public**. Without this, visitors and Ritashu see a Netlify page that says they have no access.
4. **Sign-in.** In the project on Netlify open "Project configuration", then "Identity", and enable it. Under "Registration" choose **Invite only**.
5. **Invite.** Under "Identity", then "Users", invite Ritashu's email address, and your own.
6. **Role.** Open each invited person there, choose "Edit settings" and type `admin` under Roles. Without it the admin stays closed for them.
7. **Password.** The invitation email has a link. It opens the website and asks for a password. After that the admin is at `your-address/admin`. There you can change the password whenever you want.
8. **Try it.** Change one price in the admin, press Update website, and look at the website on another phone. Send one booking from the form and find it in the admin.
9. **Domain.** In Netlify open "Domain management" and add the domain. When it works, deploy once more, so that shared links show the new address.

After that, every push to the main branch goes online by itself.

## What Ritashu can do alone

Prices, sessions, words, photos, feedback, videos, questions, the yearly prediction, the order of the page, the phone number and social links, the password, and all booking requests. It works on a phone.

New kinds of sections, a different look, or payments need a change in the code.

## Good to know

- **The admin wins.** What is saved in the admin replaces the words in the code. If you change a price in the code and nothing happens on the live website, change it in the admin.
- **Bookings are private.** They hold names, phone numbers and birth details. Only people with the `admin` role see them. Delete the ones you no longer need. Ask Ritashu to read the privacy page (`/privacy`) before the launch.
- **Costs.** Netlify's free plan has a monthly allowance. Each time you put a new version online uses some of it, and so do visitors. If it runs out, the website pauses until the next month or until you upgrade. Changes made in the admin do not count as new versions. Look at the usage page in Netlify after a big video goes out. The small "Powered by Netlify" badge is switched off in the settings of the project on Netlify. The Personal plan ($9 a month) has more allowance.
- **Photos come from Cloudinary.** The website asks Cloudinary for each photo, and shows its own copy when Cloudinary cannot send it. New photos need no extra step: Cloudinary fetches them from the live website the first time someone looks at them. To replace a photo in the project, give the new one a new file name, because Cloudinary keeps the old picture under the old name. When the website gets its own domain, change the address in Cloudinary too, under "Settings", "Upload", "Auto Upload Mapping". To switch Cloudinary off, empty `CLOUD` in `lib/photos.ts`.
- **Undo after a mistake.** The admin has an Undo button. For yesterday's version, bring back the daily copy (`before-<date>.json` in the store `content`).
