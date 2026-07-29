# Coding Rules & Conventions

To maintain a consistent codebase across developers, follow these standards for naming, formatting, and design.

## Directory Structure
- All folder names must be lowercase.
  - Good: `frontend/src/components`
  - Bad: `Frontend/src/Components`

## Component and File Naming
- **React Components**: Use PascalCase.
  - Good: `DashboardCard.jsx`, `AlertTable.jsx`
  - Bad: `dashboard-card.jsx`, `alerttable.jsx`
- **Utility / Service files**: Use camelCase or kebab-case.
  - Good: `authService.js`, `api.js`

## Variable and Function Naming
- Use camelCase for variables, function names, and React state parameters.
  - Good: `const [logEvents, setLogEvents] = useState([]);`
  - Bad: `const [log_events, set_log_events] = useState([]);`

## Backend Style Guide
- **Python Code**: Adhere to PEP 8 guidelines.
- Use snake_case for Python variables, functions, and file names.
- Keep routes clean; delegate database queries to models and business logic to services/detectors.
- Format responses as REST-compliant JSON. Include helpful message strings on errors.

## Code Quality Rules
- **No Hardcoded Configs**: Move database connections, JWT secret keys, and ports into environment variables (e.g., `.env` for Flask, `.env.local` for React).
- **Reusable Components**: Keep React components modular. Separate rendering of data tables, modals, and charts.
- **DRY (Don't Repeat Yourself)**: Extract common logic, such as network requests, into unified services (e.g., [api.js](file:///c:/Users/SIDDHARTH/Desktop/cybercctv/frontend/src/services/api.js)).
