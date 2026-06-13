# 😊 Smile Edge

**Invoice & Contract Generation Automator**

Professional-grade invoice and UGC services agreement generator with automated email delivery and Google Drive uploads.

## Features

- 🧾 **Invoice Generation** — Create professional PDF invoices with line items, tax, discounts
- 🤝 **Contract Generation** — Generate UGC Services Agreements with full legal structure
- 📧 **Email Delivery** — Auto-send PDFs to clients via SMTP/Gmail
- ☁️ **Google Drive Upload** — Auto-upload generated PDFs to Drive folders
- 👁️ **Live Preview** — Preview invoices and contracts before generating
- 🌙 **Dark Mode Dashboard** — Beautiful, responsive web UI

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Start server
npm start
```

Server runs on `http://localhost:3001`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/generate-invoice` | Generate & send invoice PDF |
| `POST` | `/api/generate-client-contract` | Generate & send client contract |
| `POST` | `/api/preview` | Live HTML preview of templates |

## Tech Stack

- **Backend:** Node.js + Express
- **PDF Engine:** Puppeteer (headless Chrome)
- **Templates:** EJS
- **Email:** Nodemailer
- **Cloud:** Google Drive API
- **Frontend:** Vanilla HTML/CSS/JS

## License

ISC
