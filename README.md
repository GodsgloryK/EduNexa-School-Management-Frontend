# School Management System — Frontend

Vanilla HTML/CSS/JavaScript frontend for the School Management System MVP.

## Tech
- HTML5, CSS3, Vanilla JavaScript (no frameworks)
- Hosted on Vercel (production)
- Connects to FastAPI backend via `API_BASE_URL`

## Structure
- `index.html` / `login.html` / `dashboard.html` — entry pages
- `students/`, `teachers/`, `parents/`, `fees/`, `attendance/`, `results/`, `communication/`, `chatbot/` — module pages
- `css/` — styles
- `js/` — API client and UI logic
- `assets/brand/` — logo and static assets
- `tests/` — frontend tests/checks
- `.github/workflows/` — CI/CD

## Logo
Place the exact provided logo at `assets/brand/logo.png` (used by pages and favicon). Do not substitute a different image.

## Local run (offline demo)
1. Ensure backend is running (see backend README / Docker Compose).
2. Serve this folder with a static server:
   - Python: `python -m http.server 5500`
   - Then open `http://localhost:5500/login.html`
3. Default API base is `http://localhost:8000/api/v1` (set in `js/config.js` or local env injection).

## Configuration
- `API_BASE_URL` is read from `js/config.js` (defaults to local backend). No secrets in frontend.

## CI/CD
GitHub Actions runs checks/tests on push/PR; merges to `main` deploy to Vercel.
