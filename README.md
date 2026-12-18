![SquadVela Lite — roster, attendance and scheduling](docs/cover.png)

# SquadVela Lite · Free Sports Team Management Software

[**Live Demo — open the free app**](https://squadvela-lite.netlify.app/app/) · [Product overview](https://squadvela-lite.netlify.app/)

On mobile, open the live demo and choose **Use my team**. The same app works for everyday use. Keep using the same browser and address. The website and the downloaded file have separate storage.

[**Download the offline ZIP**](https://github.com/gemberliao/squadvela-lite/releases/latest/download/SquadVela-Lite-v1.0.zip) · [Watch the tour](#see-it-in-action) · [繁體中文](README.zh-TW.md)

Run practice from one phone or laptop. Import a roster, plan sessions on a calendar and check players in at the court. SquadVela Lite works without an account, database or API key. Your team records stay in the current browser.

**Free for your own noncommercial team.** The [source-available license](LICENSE) permits private modifications and restricts redistribution, resale and hosted copies. The free-software topic refers to zero cost. This project has a proprietary license.

## Start in a minute

1. Download **SquadVela-Lite-v1.0.zip** from [Releases](https://github.com/gemberliao/squadvela-lite/releases/latest). Extract all files to a private folder. Open **SquadVela-Lite.html** in a current desktop Chrome or Edge browser. Skip GitHub's automatically generated source archives unless you want to build from code.
2. Try the fictional Harbor Athletics workspace. Choose **Use my team** to switch to a separate, empty roster. Under **Settings → Edit team**, set your club name and logo.
3. Add players or import a UTF-8 CSV. Choose **Add event** or select a calendar day. In **Attendance**, record absent and excused players, then mark the remaining players present.
4. Use **Settings → Back up JSON** after each session. Store the file privately. Before switching browsers, upgrading or moving the HTML file, export a backup. Restore it into **My team** on the new device.

## See it in action

![Recorded browser walkthrough of the dashboard, roster, calendar, attendance and Chinese interface](docs/tour.gif)

| Sports team management dashboard | Roll call |
| --- | --- |
| ![Dashboard with attendance trends](docs/dashboard.png) | ![Mark present, absent or excused](docs/attendance.png) |
| **Team calendar** | **Member statistics** |
| ![Calendar](docs/calendar.png) | ![Player attendance and CSV options](docs/members.png) |

[Phone layout](docs/mobile.png) · [Traditional Chinese dashboard](docs/zh.png). Captured from the working app with fictional records.

## A free attendance tracker for sports teams

- **Roster** — Find players by name or number, edit their details and archive inactive members without discarding past check-ins.
- **Practice calendar** — Add, reschedule or cancel a session. Times use your device's local calendar.
- **Statistics** — See individual participation, team totals and the last six marked sessions. Attendance is present divided by present plus absent. Excused, unmarked and canceled sessions are excluded.
- **Exports** — Download roster and attendance CSV files with a UTF-8 BOM for spreadsheet apps. JSON preserves the complete workspace, including the logo.
- **Touch controls** — Tap a selected status again to clear it. Use the mobile menu for the full event list. Switch between English and Traditional Chinese at any time.

A badminton coach can use Lite as badminton club management software for weekly court bookings and roll call. A student captain looking for a simple university club management system can pass a private backup to the next authorized organizer at the end of the season.

### Import a roster

Save this as a UTF-8 comma-separated file, then open **Members → Import CSV**.

```csv
name,number
Alex Tan,7
Robin Park,12
```

Use unique names and optional unique numbers. Add an initial for namesakes. An optional third column, `status`, accepts `active` or `archived`. Check the preview before importing. Correct duplicates or invalid rows in the file and retry. Maximum per import is 1,000 rows and 1 MB. Import jersey numbers as text in your spreadsheet if leading zeros matter.

## Lite or Pro?

| Capability | Lite · $0 | SquadVela Pro · US$19.99 |
| --- | --- | --- |
| Storage | One browser profile | Your own Supabase project |
| Roster, calendar, attendance, CSV | Yes | Yes |
| Team identity, English and 繁體中文 | Yes | Yes |
| Portable offline HTML and JSON recovery | Included | Operator manages backups |
| Member accounts, approvals and RSVPs | — | Included |
| Recurring events, announcements and optional lineups | — | Included |
| Dues, income and expenses | — | Included |
| Deployment | Open locally | Self-host a team website |

Need players to sign in? Pro is a self-hosted sports club management template for one team and one production site. The purchase includes team management system source code. You configure hosting and Supabase. External services may incur costs. Pro has its own license.

[**Get SquadVela Pro — $19.99**](https://gember.gumroad.com/l/squadvela?utm_source=github&utm_medium=referral&utm_campaign=lite_v1)

## FAQ

**Does it sync between devices?** Each browser profile and local file can have separate storage. Move records manually using JSON. Restoring replaces the selected workspace after confirmation. Lite backups are specific to Lite. To move names into Pro, adapt the roster CSV to the Pro format and add verified emails.

**What if the data disappears?** Check the selected workspace, browser profile, file location and site address. Browser storage is finite and may be cleared. Local file storage behavior varies. Save backups regularly, avoid private browsing and close other editing tabs. If a save fails, export your current records before leaving.

**Is it private?** Anyone using the same browser profile can read the records. Use a trusted device. Keep exports and backups secure. See [Privacy](PRIVACY.md).

**Can I share this tool?** Link to this repository or the official release. Private use and modifications are permitted under the [license](LICENSE). GitHub's required platform rights including viewing and forking remain in force. Other redistribution, resale and hosting for others are prohibited.

## Build locally

Use Node.js 24 and npm. No environment file is needed.

```sh
npm ci
npm test
npm run lint
npm run build
npm run preview
```

Visit http://localhost:4173/ for the static introduction and http://localhost:4173/app/ for the app. The standalone file is `dist/app/index.html`. For development use `npm run dev`. Only enter fictional data on development servers.

## Credits and transparency

AI assisted with code, interface design, tests, translations and documentation. The tour and screenshots show the running Lite build. The SquadVela mark is reserved. [Third-party notices](THIRD-PARTY.txt) cover the bundled React, React DOM, Scheduler, Papa Parse and Lucide components. Development dependencies and their license identifiers are recorded in [package-lock.json](package-lock.json).
