# SMS – Siddhata Management Services Pvt. Ltd.

A complete responsive five-page website using HTML5, CSS3, JavaScript and a dependency-free Node.js enquiry server.

## Run locally on Windows
1. Extract the ZIP and open the extracted folder in VS Code.
2. Install Node.js 18 or later if needed.
3. Open the terminal in this folder and run:
   ```powershell
   npm start
   ```
4. Open http://localhost:3000 in your browser. No npm install is needed.

Opening public/index.html directly works for browsing only; use the local server for enquiry submission.

## Website files
- public/index.html — Home
- public/services.html — Services
- public/management.html — Management
- public/about.html — About Us
- public/contact.html — Contact Us
- public/style.css — responsive styling, sunset brand, accessible states
- public/main.js — navigation, enquiry validation, configuration
- public/assets/ — optimized original AI-generated illustrative photos and favicon
- public/config.js — verified company phone, email, office address, map and social profile links
- server.mjs, validate.mjs — real local enquiry endpoint with server-side validation and persistent storage
- build-pages.py — optional page generator; generated HTML files are already included
- worker/handler.mjs, build-worker.mjs, drizzle/ — Cloudflare-style hosted enquiry endpoint/database schema

## Configure business information
Edit public/config.js: fill in phone, email and address; provide the real Google Maps embed URL and Google Maps link; add social profile URLs under social. Empty values intentionally display placeholders or hide social links. No business contact details or credentials have been invented.

## Enquiries
When using the Node server, the validated submission is written to data/enquiries.ndjson outside the public web directory. The file is created after the first successful enquiry. The sender receives a unique reference. There is no invented recipient or automatic email delivery: configure an approved email or CRM integration after receiving the actual company details. Restrict access to enquiry data, set retention rules and review privacy and spam controls before public production launch. For the hosted Worker, the same validation is applied and enquiries are stored in the private D1 enquiries table. Map and social links are editable as above.

## Tests
Run `npm test` to build the hosted worker locally and verify all five pages, static assets, validation, successful local enquiry persistence, non-public data path, and the Worker handler.

## Artwork
All photography is AI-generated illustrative imagery, not evidence of company locations, staff or achievements. The artwork was generated specifically for the website with prompts describing a golden-hour corporate office park and a consistent nine-image professional services photo contact sheet. The logo is a vector implementation of the supplied SMS lettering and golden arc design.
