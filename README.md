# Cuffa Barber

Booking website for Cuffa Barber, Malishevë.

- Customers pick a free time, choose services and send a request.
- The barber logs in at `/#admin`, approves or declines requests. Approving opens WhatsApp with the confirmation message ready to send.
- The **Pushimet** tab blocks whole days or hours (no bookings accepted then).
- Open every day 08:30 – 20:00, 35-minute appointments.

## Files

- `index.html`: the whole page (design, text, booking and admin screens)
- `services.js`: services, prices, opening hours, appointment length (used by the page and the server)
- `api/`: server functions Vercel runs automatically (`slots`, `book`, `admin`)
- `lib/`: database helper and optional SMS helper
- `logo.jpg`, `icon.png`, `favicon.ico`, `share.jpg`: logo, tab icon and link preview image

## Put it online (GitHub + Vercel)

1. Create a new repository on GitHub and upload all files from this folder (keep the `api` and `lib` folders).
2. On vercel.com, click **Add New → Project**, import the GitHub repository and click **Deploy**.
3. In the Vercel project, open **Storage**, add **Upstash for Redis** from the Marketplace and connect it to the project. Vercel adds the database keys automatically.
4. In **Settings → Environment Variables**, add:
   - `ADMIN_PASSWORD`: the barber's admin password
5. Open **Deployments** and click **Redeploy** so the new settings are used.

The site is now live at the address Vercel shows (for example `cuffabarber.vercel.app`). The admin page is that address followed by `/#admin`.

After the first deploy, edit `index.html` and change `content="share.jpg"` in the `og:image` line to the full address, for example `content="https://cuffabarber.vercel.app/share.jpg"`, so link previews on WhatsApp and Facebook show the logo.

## Common changes

- Prices or services: edit `SERVICES` in `services.js`
- Appointment length: edit `STEP` in `services.js` (minutes)
- Opening hours: edit `OPEN` and `CLOSE` in `services.js` (minutes from midnight, e.g. `8 * 60 + 30` = 08:30)
- WhatsApp confirmation text: search for `waLink` in `index.html`
- Address and phone: search for `Skënderbeu` and `045 588 920` in `index.html`

Every change pushed to GitHub is published by Vercel automatically.

## Optional: automatic SMS

The site can also send an automatic SMS when a booking is approved or declined (costs per message). Add these environment variables from a Twilio account: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` (e.g. `CuffaBarber`). Without them no SMS is sent.
