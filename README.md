# 👑 Queen VIHA - WhatsApp Bot

Owner: **Dhanka Shenak** — wa.me/94742967661

## Site eka
- `/`       -> Pair page (number dala pairing code ganna) + Owner contact details
- `/admin`  -> **Owner Panel** (owner witharai login wenne). Site eke name, owner details, colors, logo, announcement, channel/group links, pairing on/off wenas karanna puluwan. "Paired users" tab eken users la remove karanna puluwan.

### Admin login
Render eke **Environment** tab eke:
- `ADMIN_USER`     (default `owner`)
- `ADMIN_PASSWORD` (render.yaml eken auto generate wenawa - Render dashboard eke balanna puluwan)

`ADMIN_PASSWORD` set karala nathnam, server start wenakota logs wala thaawakalika password ekak print wenawa.

### Edits permanent karanna (Render Free)
Free plan eke disk eka temporary, nisa admin panel eke edits redeploy unama reset wenawa.
Panel eke **Export site.defaults.json** click karala, ena file eka GitHub repo eke root ekata (index.js ekath ekka) upload karanna. Eka permanent wenawa.

## Commands add karanna
`commands/` folder eke aluth `.js` file ekak hadanna (`commands/_template.js` balanna). Restart unama auto load wela `.menu` ekatath enawa.

## Deploy
Render -> New Web Service -> GitHub repo -> Build `npm install`, Start `npm start`.

## Anti-Delete
`.antidelete on|off|inbox|chat|status` (oyage own number eken withrai).
