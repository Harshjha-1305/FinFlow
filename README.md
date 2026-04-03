# FinFlow — Finance Dashboard

A clean, dark-themed, interactive finance dashboard built with React.

🔗 **Live Demo**: https://your-vercel-url.vercel.app

---

## Setup & Run Locally

```bash
git clone https://github.com/YOUR_USERNAME/finance-dashboard.git
cd finance-dashboard
npm install
npm start
```

Open http://localhost:3000

---

## Build for Production

```bash
npm run build
```

---

## Project Structure

src/
├── api/
│ └── mockApi.js # Simulated async API with delays
├── components/
│ ├── Sidebar.jsx # Navigation + role switcher
│ ├── TransactionModal.jsx # Add / edit modal form
│ ├── LoadingScreen.jsx # Animated loading state
│ └── SavingToast.jsx # Saving spinner toast
├── context/
│ └── AppContext.js # Global state (Context API)
├── data/
│ └── transactions.js # Default mock dataset
├── pages/
│ ├── Overview.jsx # Dashboard with charts
│ ├── Transactions.jsx # Full transactions table
│ └── Insights.jsx # Analytics & insights
├── App.js
└── index.css # All styles + animations

---

## Features

### Core

| Feature            | Details                                                                                      |
| ------------------ | -------------------------------------------------------------------------------------------- |
| Dashboard Overview | Summary cards, bar trend chart, donut spending chart, recent transactions                    |
| Transactions       | Full list with date, amount, category, type                                                  |
| Search             | Real-time search by description or category                                                  |
| Filter             | Filter by type (income/expense) and category                                                 |
| Sort               | Sort by date, category, or amount (asc/desc)                                                 |
| Role-Based UI      | Admin can add/edit/delete; Viewer is read-only                                               |
| Insights           | Top spending category, monthly change, savings rate, avg monthly expense, category breakdown |
| State Management   | React Context API — transactions, filters, role, date range all in one store                 |
| Responsive         | Works on mobile, tablet, desktop                                                             |
| Empty States       | Graceful handling when no data or no filter results                                          |

### Optional (All Implemented)

| Feature                  | Details                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------- |
| Dark Mode                | Full dark theme using CSS variables — entire app                                      |
| localStorage Persistence | Auto-saves all changes; survives page refresh                                         |
| Mock API                 | Simulated fetch/create/update/delete with async delays and loading states             |
| Animations               | Page entrance, staggered card delays, progress bar grow, modal slide-in, button press |
| CSV Export               | Exports current filtered view as downloadable .csv                                    |
| Date Range Filter        | From/To date pickers in Transactions; Clear button when active                        |
| Group by Month           | Toggle grouped view with per-month income, expense, and net summary                   |

---

## Tech Stack

- **React** (Create React App)
- **Chart.js** + **react-chartjs-2** — Bar, Line, Doughnut charts
- **React Context API** — global state management
- **CSS Variables** — theming and dark mode
- **localStorage** — data persistence
- **Vercel** — deployment

---

## Role-Based UI

| Feature            | Admin | Viewer |
| ------------------ | ----- | ------ |
| View dashboard     | ✅    | ✅     |
| View transactions  | ✅    | ✅     |
| View insights      | ✅    | ✅     |
| Add transaction    | ✅    | ❌     |
| Edit transaction   | ✅    | ❌     |
| Delete transaction | ✅    | ❌     |
| Reset data         | ✅    | ❌     |

Switch roles using the toggle in the sidebar.

---

## Assumptions

- All amounts are in INR (₹)
- Mock data covers Jan–Mar 2025
- Role switching is frontend-only simulation (no backend auth)
- Mock API simulates ~400–800ms network delay

---

## Author

Built for Zorvyn Frontend Internship Assignment — April 2026
