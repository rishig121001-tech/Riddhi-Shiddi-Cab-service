# Riddhi Shiddhi Cab Service — On Time Express (Cab Booking App)

**Faridabad ↔ Greater Noida (All Colleges & Knowledge Park I–V) · Delhi NCR · Airport & Outstation**

- **WhatsApp Booking:** `+91 8860518404`
- **Call:** `+91 9810248288`

---

## 1. Apne Computer / Laptop Par Kaise Chalayein (Local Install)

1. [Node.js (v18 ya usse upar)](https://nodejs.org/) install karein.
2. Is folder ko open karein aur terminal me run karein:
   ```bash
   npm start
   ```
   *(ya `node server.js`)*
3. Browser me kholein: `http://localhost:3000`

---

## 2. Internet Par FREE Live Kaise Karein (5 Minute — Render.com)

Taaki aapke customers aur college students is app ko mobile par khol sakein aur aapko ek permanent HTTPS link mil jaye:

1. **GitHub** par free account banayein → **New Repository** banayein (e.g. `riddhi-shiddhi-cab-app`).
2. Is folder ke saare files (`package.json`, `server.js`, `render.yaml`, `public/`) us GitHub repo me upload karein.
3. **[Render.com](https://render.com)** par free sign up karein (GitHub se login kar sakte hain).
4. Dashboard par **New + → Web Service** click karein aur apna `riddhi-shiddhi-cab-app` repo select karein.
5. Settings:
   - **Runtime:** Node
   - **Build Command:** *(khali chhod dein)*
   - **Start Command:** `node server.js`
   - **Instance Type:** Free
6. **Create Web Service** par click karein — 2 minute me aapka app live ho jayega (e.g., `https://riddhi-shiddhi-cab-service.onrender.com`)!

---

## 3. Mobile Me App Ki Tarah Install Kaise Karein (Android / iPhone)

Live link open karne ke baad:
- **Android (Chrome):** Top-right `⋮` menu → **Install app** ya **Add to Home screen**
- **iPhone (Safari):** Share icon `↑` → **Add to Home Screen**

App ka icon seedha phone home screen par install ho jayega aur full-screen app ki tarah chalega!


## Zaruri setting (Render Environment Variables)

Upload se pehle Render par ye do setting karni hain, warna Driver/Admin login nahi khulega:

- `DRIVER_PIN` — driver login PIN (sirf malik/driver ko pata ho)
- `ADMIN_PIN` — admin PIN, driver PIN se alag rakho
- `COMMISSION_PERCENT` — optional, default 10

PIN code mein nahi likha hai. Kisi ko PIN message mein mat bhejo.
