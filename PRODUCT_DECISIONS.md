# Better Alarm — Product Decisions Log

**Project started:** May 15, 2026
**Last updated:** May 15, 2026
**Status:** Prototype, v2 — in testing

---

## What This Is

A personal-use web app prototype with three core tools: Alarms, Reminders, and Calendar. Runs in any browser on desktop or mobile. No backend, no accounts, no native app installation required.

---

## Scope Decisions

| Question | Decision | Reason |
|---|---|---|
| Platform | Web browser only | No Xcode installed; prototype doesn't need App Store |
| Native sync | No | Adds significant complexity; not needed for personal use |
| Alarm notifications | On-screen + sound only | Push notifications require a backend service |
| Data persistence | LocalStorage | No backend needed for prototype; simple and self-contained |
| Deployment | Localhost dev server | Personal use only |
| Custom theme | Removed | 10 preset themes cover enough variety |

---

## Tech Stack

- **Framework:** React 19 + Vite 8 + TypeScript
- **Styling:** CSS custom properties (inline styles throughout) — chosen over Tailwind because theming is dynamic and CSS variables are cleaner for runtime theme switching
- **Icons:** lucide-react
- **Fonts:** Google Fonts (Inter, Nunito, Poppins, IBM Plex Sans, DM Sans, Lato, Space Grotesk, Playfair Display, Georgia)
- **Data:** Browser LocalStorage
- **No backend, no router, no state management library**

---

## Navigation

- **Bottom tab bar** with three tabs: Alarms, Reminders, Calendar
- Active tab highlighted in accent color
- Header bar at top shows current screen title + Theme button

---

## Alarms

- Editable: label, time, recurrence, toggle on/off
- **Recurrence options:** Once, Every day, Weekdays, Weekly (with day-of-week picker)
- **Firing behavior:** Full-screen overlay with time + label, audio beep loop (Web Audio API), two action buttons
- **Snooze:** 5 minutes (browser-side setTimeout — does not persist across page refresh)
- **Dismiss:** Clears the overlay and stops sound
- **Once alarms** auto-disable after firing
- Alarms sorted by time in the list
- Audio note: browser may block audio until the user has interacted with the page first; visual overlay always fires regardless

---

## Reminders

- **Pre-loaded lists:** Personal, Work, Shopping (with sample items)
- List tabs shown as horizontal scrollable pills at top
- Items show pending first, completed items grouped below with strikethrough
- Can add new items (press Enter or tap +)
- Can delete individual items
- Can add new lists (auto-assigned a color)
- Can delete lists (removes all items in that list; minimum one list required)
- No due dates — check-off only

---

## Calendar

- **Monthly grid view only** (no week or agenda view)
- Navigate months with prev/next arrows
- Today's date highlighted in accent color; selected day gets an accent outline
- Days outside current month not shown (blank cells)
- **Event dots** appear below any day that has at least one event
- **Tap any day** to select it and see its events in a panel below the grid
- **Add/edit events** via bottom sheet — title (required) + time (optional)
- Events sorted by time within a day; untimed events appear last
- Events stored in localStorage under key `calendarEvents`
- Event times displayed in 12-hour format (same utility as alarms)

---

## Themes

10 preset themes. Each theme changes: background color, surface/card colors, text color, accent color, border color, font family, and base font size.

| # | Name | Accent | Font | Base Size |
|---|---|---|---|---|
| 1 | Default | Blue #3b82f6 | Inter | 16px |
| 2 | Dark | Indigo #818cf8 | Inter | 16px |
| 3 | Ocean | Cyan #06b6d4 | Nunito | 16px |
| 4 | Forest | Green #16a34a | Georgia (serif) | 15px |
| 5 | Sunset | Orange #f97316 | Poppins | 16px |
| 6 | Slate | Slate #475569 | IBM Plex Sans | 15px |
| 7 | Rose | Rose #e11d48 | DM Sans | 16px |
| 8 | Sand | Amber #d97706 | Lato | 16px |
| 9 | Midnight | Violet #7c3aed | Space Grotesk | 16px |
| 10 | Retro | Brown #b45309 | Playfair Display (serif) | 17px |

Theme selection persists in LocalStorage. Accessed via the "Theme" button in the header.

---

## File Structure

```
Better Alarm/
├── src/
│   ├── App.tsx                  # Root: alarm check loop, firing overlay, tab state, header
│   ├── main.tsx
│   ├── index.css                # CSS reset + :root variable defaults
│   ├── types/index.ts           # Alarm, ReminderItem, ReminderList, CalendarEvent, TabId
│   ├── themes/themes.ts         # 10 theme definitions (CSS variable maps)
│   ├── context/ThemeContext.tsx # Theme provider — injects CSS vars into :root
│   ├── hooks/useLocalStorage.ts # Generic localStorage hook with functional updates
│   ├── utils/time.ts            # format12h() — converts HH:MM to 12-hour display
│   ├── components/
│   │   ├── BottomNav.tsx        # 3-tab bottom navigation
│   │   └── ThemeSelector.tsx   # Bottom sheet with theme swatches
│   └── screens/
│       ├── AlarmsScreen.tsx     # Alarm list + add/edit modal (props: alarms, setAlarms)
│       ├── RemindersScreen.tsx  # Lists + items + add flows (self-contained localStorage)
│       └── CalendarScreen.tsx   # Monthly grid + events (self-contained localStorage)
├── index.html                   # Google Fonts loaded here
├── package.json
└── PRODUCT_DECISIONS.md         # This file
```

---

## How to Run

```bash
# From this folder:
npm run dev -- --host

# Desktop preview:
http://localhost:5173/

# Mobile preview (same Wi-Fi network):
http://192.168.1.27:5173/
```

---

## Known Limitations (Prototype)

- **Alarm snooze** uses a browser `setTimeout` — does not survive a page refresh
- **Alarm sound** requires prior user interaction with the page in some browsers (Chrome policy); visual overlay always fires
- **LocalStorage** — clearing browser data wipes all alarms, reminders, and theme preference
- **Calendar is read-only** — no event creation or connection to reminders
- **No reminders due dates** — check-off only

---

## Potential Future Updates

- [ ] Add due dates and optional time to reminders
- [ ] Connect calendar to reminders (show reminder due dates on calendar)
- [ ] Add a custom/freeform theme builder
- [ ] Add a week or agenda view to the calendar
- [ ] Add alarm sound options (multiple tones)
- [ ] Export/import data as JSON (backup)
- [ ] PWA manifest so it can be "installed" to home screen on mobile
- [ ] Snooze persistence across page refresh (store snooze state in localStorage)
- [ ] Drag-to-reorder reminders within a list
- [ ] Recurring calendar events
