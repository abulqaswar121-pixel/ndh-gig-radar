# NDH Gig Radar

Build a modern, high-trust B2B SaaS web application called "NDH Radar" (a product of Najeeb Digital Hub, ndhnet.com) that aggregates live global website creation, web design, and AI-builder (Lovable, Webflow, WordPress, React) freelance gigs in real time.

### 1. Visual Design & Branding
- Aesthetic: Clean, institutional dark-mode enterprise theme matching ndhnet.com (deep slate/charcoal background `#0B0F17`, subtle card borders `#1E293B`, crisp white typography, and emerald/amber status accents).
- Header Navigation:
  - Left: "NDH RADAR" logo with a subtle "LIVE FEED" pulsing green dot indicator and a small "by Najeeb Digital Hub" link to https://ndhnet.com.
  - Right: "Post a Gig ($29)", "Need an Agency?" (links to https://agency.ndhnet.com), "Upgrade to Pro", and Login/Sign Up buttons.

### 2. Hero & Live Metrics Bar
- Compact hero section: Headline "Real-Time Global Web Design & AI-Builder Gigs." Subheadline: "Aggregated every 10 minutes from Freelancer, Contra, Reddit, RemoteOK, and verified clients—so you apply before the crowd."
- Live stats strip showing: Total Active Gigs Today, Average Budget ($), and Last Synced timestamp.

### 3. Main Gig Board & Filters (Core Feature)
- Sidebar or top filter bar with:
  - Search input (search by keyword, client, or stack).
  - Tech Stack multi-select pills: All, Lovable / AI Builder, Webflow, WordPress, React / Next.js, UI/UX & Figma, Shopify.
  - Source Platform filter: All, Freelancer.com, Contra, Reddit, RemoteOK, Direct Client.
  - Budget filter: All, $100+, $500+, $1,000+.
  - Freshness filter: All, Last 1 Hour, Last 12 Hours, Last 24 Hours.
- Gig Cards Layout:
  - Clean vertical feed of cards. Each card displays:
    - Featured badge (gold border/tag if `is_featured` is true, pinned at the top).
    - Gig Title, 2-line description summary, Budget badge (e.g., "$450 Fixed" or "$35/hr"), Source badge, Tech Stack tags, and relative time ("Posted 6 mins ago").
    - Action button: "View & Apply ↗" (opens `apply_url` in a new tab).

### 4. Freemium Paywall Logic (Supabase Auth + Profiles)
- Create a `profiles` table linked to Supabase Auth (`id`, `email`, `full_name`, `is_pro` boolean default false, `pro_expires_at` timestamp, `alert_preferences` jsonb).
- Create a `gigs` table (`id`, `title`, `description`, `budget_display`, `budget_min`, `source`, `tech_stack` text[], `apply_url`, `posted_at` timestamp, `is_featured` boolean default false, `is_active` boolean default true).
- Seed the `gigs` table with 12 realistic, varied sample web design & Lovable gigs (some posted 5–45 minutes ago, some posted 14–20 hours ago, and 1 featured gig) so the app looks live immediately.
- Paywall rule:
  - If a user is NOT logged in or `is_pro` is false: gigs posted less than 12 hours ago show their title, budget, and timestamp, but blur the description and replace the "View & Apply" button with a "Unlock Real-Time Access (Pro)" button. Gigs older than 12 hours remain completely unlocked for free users.
  - If `is_pro` is true: all gigs are unlocked immediately.

### 5. Pro Upgrade Modal & "Post a Gig" Modal
- "Upgrade to Pro" Modal: Clean pricing card showing Pro benefits (Instant access to 0–12hr gigs, Email & WhatsApp instant job alerts, Unlimited filters) with two currency toggle buttons: "₦5,000 / month (Paystack)" and "$7 / month (International)" with placeholder checkout trigger buttons ready for Paystack webhook integration.
- "Post a Gig" Modal: A clean form allowing clients to submit a web design job (Title, Budget, Tech Stack, Description, Apply Link/Email) with a "Submit & Pay $29 to Feature" button, plus a callout box saying "Want our team to build it for you? Hire NDH Agency" linking to https://agency.ndhnet.com.

### 6. Footer & Ecosystem Cross-Sell
- Include a sleek banner above the footer: "Missing a skill required for these gigs? Learn Lovable, Supabase, and Full-Stack Web Engineering at NDH Academy ->" linking to https://academy.ndhnet.com.
- Standard NDH footer matching ndhnet.com ("© 2026 Najeeb Digital Hub · radar.ndhnet.com").

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/30fa92bc-e0dd-4cf9-916f-9d13d2276e97).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
