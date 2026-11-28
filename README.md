# Bolsaati (బోల్‌సాథి / बोलसाथी)
> **"Your business. Just speak."**
> A Voice-First Multilingual AI Business Assistant for India's Small Vendors and Local Shopkeepers.

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-blue?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Vitest Tests](https://img.shields.io/badge/Tests-28%20Passed-brightgreen?style=flat&logo=vitest)](https://vitest.dev/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat&logo=docker)](https://www.docker.com/)
[![GitHub Repo](https://img.shields.io/badge/GitHub-techabbayi%2Fbolsathi--voice-181717?style=flat&logo=github)](https://github.com/techabbayi/bolsathi-voice)

---

## 1. Product Overview & Problem

Millions of micro-vendors across India — tea stall owners, kirana shopkeepers, street vegetable sellers, snack carts, and home businesses — operate entirely on the move. They cannot stop serving customers in busy markets to type numbers into complex accounting ERPs or dense mobile spreadsheets. Many deal with mixed-language speech (Telugu + English, Hindi + English) and maintain mental or paper khatas that lead to forgotten credit and lost revenue.

**Bolsaati** changes this:
Instead of forcing vendors to learn accounting software, Bolsaati allows them to **just speak naturally** in Telugu, Hindi, or English. Transactions are parsed into sales, expenses, customer credit (udhaar), repayments, and stock updates. Vendors preview and confirm the entries with a single tap, updating their balances and ledger in real time.

---

## 2. Key Features

- **🎙️ Voice-First Primary Interface**:
  - Uses the **Browser Web Speech API** for high-accuracy local voice input.
  - Speaks audio answers back using **SpeechSynthesis**.
  - Provides a **Simulated / Manual text fallback** and one-click demo chips for testing without a microphone.
- **🇮🇳 Real Multilingual & Mixed-Language Support**:
  - **Telugu** (`te-IN`): e.g., *"Today 500 sales చేశాను"*, *"పాలు కోసం 100 ఖర్చు"*, *"రవి కి 200 credit ఇచ్చాను"*.
  - **Hindi** (`hi-IN`): e.g., *"आज 500 बिक्री हुई"*, *"दूध के लिए 100 खर्च"*, *"रवि को 200 उधार"*.
  - **English** (`en-IN`): e.g., *"Today 500 sales, 100 expenses, Ravi owes me 200."*
  - Instant one-tap language switching (`తె` | `हि` | `EN`) with localized labels and audio replies.
- **⚡ Zero-Key Startup Requirement**:
  - **Starts immediately without any `.env` file, MongoDB credentials, or external AI API keys.**
  - Boots in **Demo Mode** with realistic seeded data for *"Raju Tea Corner"*.
  - Falls back to robust, atomic file-backed JSON storage (`data/demo_db.json`) mounted in a Docker volume.
  - Seamlessly connects to **MongoDB** via `MONGODB_URI` whenever provided.
- **🛡️ Mandatory Confirmation Workflow**:
  - **No financial entry is ever committed blindly.**
  - Parsed multi-intent proposals are presented in an editable preview card (Amount, Customer Name, Category, Stock item).
  - One-click *Confirm & Save*, *Edit*, or *Cancel*.
- **📊 Real Business Intelligence & Dashboard**:
  - **Sales Today**, **Expenses Today**, **Net Recorded** (strictly estimated earnings, no fake profit jargon), and **Pending Customer Dues**.
  - Responsive **Recharts** weekly comparison chart (Sales vs Expenses).
- **📒 Customer Khata Ledger**:
  - Complete customer credit and repayment tracking.
  - One-tap *Receive Payment* and *Give Credit*.
  - Ledger replay guarantees data integrity on editing or deleting transactions.
- **📦 Smart Stock & Inventory**:
  - Inventory tracking with unit support (litres, kg, packets, pieces).
  - Low-stock threshold warning alerts.
  - Fast 1-tap `+ Stock` and `- Stock` buttons.
- **🗣️ Deterministic Business Query Engine**:
  - Ask natural questions: *"How did I do today?"*, *"How much milk is left?"*, *"Who owes me money?"*, *"How much did I sell today?"*.
  - Returns both a spoken voice answer and an on-screen visual card.

---

## 3. Tech Stack

- **Framework**: Next.js 16.4.6 App Router (Turbopack)
- **Frontend**: React 19.3.0, TypeScript, Tailwind CSS v4, Lucide Icons, Recharts, Framer Motion
- **Backend**: Next.js Route Handlers (`/api/*`), Zod Schema Validation
- **Database / Persistence**:
  - Production / Optional: MongoDB + Mongoose
  - Zero-Key Fallback: Atomic File-backed JSON Storage with write-queue locking
- **Voice Engine**: Browser Web Speech API (`SpeechRecognition`) + `SpeechSynthesis`
- **Testing**: Vitest test suite with 28 passing unit & integration tests
- **Containerization**: Docker & Docker Compose exposing port `3000:3000`

---

## 4. Quick Start (Zero-Key Demo)

Bolsaati requires **zero configuration** to run.

### Option A: Local Development

```bash
# 1. Clone repository
git clone https://github.com/techabbayi/bolsathi-voice.git
cd bolsathi-voice

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Run development server
npm run dev

# 4. Open in browser
# http://localhost:3000
```

### Option B: Production Build

```bash
npm run build
npm start
# http://localhost:3000
```

### Option C: Docker Compose

```bash
git clone https://github.com/techabbayi/bolsathi-voice.git
cd bolsathi-voice
docker compose up --build
# Open http://localhost:3000
```

*Note: Persistent data is stored inside the `bolsaati_data` volume at `/app/data/demo_db.json`.*

---

## 5. Environment Variables (`.env.example`)

No `.env` file is needed for demo mode. If connecting to production services, create a `.env` file:

```env
PORT=3000
NEXT_PUBLIC_APP_NAME=Bolsaati

# Optional: MongoDB connection string (Leave empty for local demo mode)
MONGODB_URI=

# Optional: AI Provider (Local deterministic parser runs out of the box with zero keys)
AI_PROVIDER=
AI_API_KEY=
```

---

## 6. Demo Walkthrough (Acceptance Test)

Follow this exact test sequence to verify end-to-end functionality:

1. **Open the App**:
   - Navigate to `http://localhost:3000`.
   - The home screen loads instantly with *"Namaste, Raju 👋"* and pre-seeded records (Sales: ₹2,450 | Expenses: ₹650 | Net: ₹1,800 | Dues: ₹1,250).
   - Notice the purple `Demo mode` indicator badge.
2. **Multi-Transaction Voice Input**:
   - Tap the microphone or click the demo chip:  
     `"Today 500 sales, 100 expenses, Ravi owes me 200."`
3. **Intent Parsing & Confirmation Preview**:
   - Bolsaati parses all 3 transactions in one sentence:
     - **Sale**: `+₹500`
     - **Expense**: `-₹100` (Miscellaneous / Ingredients)
     - **Customer Credit**: `Ravi ₹200`
   - The confirmation card opens with options to edit or remove any item.
4. **Confirm & Commit**:
   - Click **Confirm and save**.
   - Notice the instant update:
     - Sales Today increases from ₹2,450 to **₹2,950**
     - Expenses Today increases from ₹650 to **₹750**
     - Net recorded increases to **₹2,200**
     - Customer dues increases from ₹1,250 to **₹1,450**
5. **Customer Khata Verification**:
   - Tap the **Customers** tab.
   - Ravi's balance is now updated from ₹200 to **₹400**.
   - Tap **Receive Payment** on Ravi, enter `100`, and confirm.
   - Ravi's balance immediately reduces to **₹300**.
6. **Voice Query Verification**:
   - Return to the **Speak** tab.
   - Click the chip or speak: `"How did I do today?"`
   - The assistant calculates live figures and displays:  
     *"Today you made ₹2,950 in sales and spent ₹750..."* and speaks the response aloud!
7. **Persistence Across Reload**:
   - Refresh the browser (`F5`).
   - All newly recorded entries and updated balances remain intact in persistent storage.
8. **Reset Demo**:
   - Open **Settings** (gear icon) → click **Reset demo data** to return to the original Raju Tea Corner state at any time.

---

## 7. Running Automated Tests

Run the Vitest test suite covering the deterministic parser, mixed-language phrases, business ledger calculations, and API routes:

```bash
npm test
```

Test coverage includes:
- Multi-intent splitting and currency extraction.
- Telugu, Hindi, and English phrase parsing.
- Ledger replay for customer balance integrity on edit/delete.
- Inventory thresholds and stock depletion checks.
- API Route handlers (`/api/assistant/process`, `/api/assistant/confirm`, `/api/dashboard`, `/api/demo/reset`).

---

## 8. Voice Browser Compatibility Notes

| Browser | Web Speech API | SpeechSynthesis (Audio Out) | Notes |
| :--- | :--- | :--- | :--- |
| **Chrome / Edge (Desktop & Android)** | Full Native Support | Full Native Support | Recommended for live mic testing. |
| **Safari (iOS & macOS)** | Supported (SpeechRecognition) | Supported | Requires microphone permission prompt. |
| **Firefox / Unsupported Browsers** | Fallback to text & chips | Full Native Support | One-click demo chips and manual text input work seamlessly. |

---

## 9. Design System & Palette

- **Primary Purple**: `#7541D8`
- **Dark Purple**: `#5830A7`
- **Background**: `#F8F7FC`
- **Surface**: `#FFFFFF`
- **Primary Text**: `#211D2B`
- **Secondary Text**: `#787386`
- **Success Green**: `#21A568`
- **Warning Orange**: `#F3A53D`
- **Danger Red**: `#E45B5B`
- **Accent Warm Orange**: `#FFB869`
- **Touch Target**: Minimum comfortable 48px touch targets, mobile-first responsive layout.

---

## 10. Roadmap

- Offline sync with Service Workers and IndexedDB for zero-connectivity village markets.
- WhatsApp / SMS integration for automated payment reminders to customers.
- Direct UPI QR code generation linked to customer khata dues.
- Bluetooth thermal receipt printer support for micro-vendors.

---

## 👨‍💻 Creator & Links

Made with ❤️ by **techabbayi** (**Lokeswara Reddy Muthumula**)

- 🐙 **GitHub / More Works**: [https://github.com/techabbayi](https://github.com/techabbayi)
- 💼 **LinkedIn Profile**: [Lokeswara Reddy Muthumula | LinkedIn](https://www.linkedin.com/in/lokeswaramuthumula/)

---

Made with ❤️ for India's small vendors.
