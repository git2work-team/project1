# SLOFoods

[![CI Testing](https://github.com/git2work-team/project1/actions/workflows/ci-testing.yml/badge.svg)](https://github.com/git2work-team/project1/actions/workflows/ci-testing.yml)
[![Deploy to Azure](https://github.com/git2work-team/project1/actions/workflows/main_slofoods.yml/badge.svg)](https://github.com/git2work-team/project1/actions/workflows/main_slofoods.yml)
[![Deploy frontend](https://github.com/git2work-team/project1/actions/workflows/frontend_slofoods.yml/badge.svg)](https://github.com/git2work-team/project1/actions/workflows/frontend_slofoods.yml)

SLOFoods is a web app for Cal Poly students to find restaurants on and off campus, read and write reviews with photos, and save places they want to try.

## Deployed App

- Frontend: https://slofoods-frontend-c6h7bnaccbe8g4hx.belgiumcentral-01.azurewebsites.net
- Backend API: https://slofoods-d4gbfph3eaczcegh.belgiumcentral-01.azurewebsites.net

## Getting Started (for users and testers)

Open the frontend link above in any browser. Nothing needs to be installed.

The site runs on a free Azure plan, and the server goes to sleep when nobody has used it for a while. The first load can take up to a minute. If the page is empty or the restaurants do not show up, wait a little and refresh.

What you can do on the site:

- Browse and search restaurants, and filter them by cuisine
- Open a restaurant page to see its hours, location, menu, photos and reviews
- Sign up and log in with an email and password (the Google button does not work on the live site yet)
- Write a review with a star rating and photos
- Report someone else's review
- Save places to your Saved list
- Change your settings (name, profile photo, bio, dietary restrictions and foods you do not like)

### First time on the site

1. Open the live site and give it a minute to wake up.
2. Click **Browse** in the top bar. Type in the search box, or open the cuisine menu and pick one or more cuisines.
3. Click a restaurant to open its page.
4. To do more than look around, make an account. Click the profile icon in the top right, then **Log in**. On the log in page, click **Sign Up** and fill in the form.
5. On a restaurant page, click **Write a review**. Pick a star rating, write a few words, add photos if you want, and click **Post Review**.
6. Under someone else's review, click **Report**, pick a reason and send it.
7. On a restaurant page, click **Save**. Then click **Saved** in the top bar to see your saved restaurants.
8. Click the profile icon, then **Settings**, to change your name, photo, bio or dietary restrictions.

## Running it locally (for developers)

### Prerequisites

- Node.js 22 or newer. CI runs on Node 24 and the deploy workflows use Node 22.
- npm (comes with Node).
- The team's secret values for the `.env` file. Ask a teammate for them. Do not post them in issues, chats or commits.

### Steps

1. Install dependencies from the project root: `npm install`
2. Create `packages/express-backend/.env` with the backend variables below. Never commit this file (`.env` is in `.gitignore`).
3. If you want to test Google sign-in locally, create `packages/react-frontend/.env.local` with the frontend variables below. Git ignores this file too.
4. Start the backend: `npm run dev -w express-backend` (runs on port 8000 with nodemon)
5. In a second terminal, start the frontend from the root: `npm run dev` (runs on http://localhost:5173)

### Backend variables (`packages/express-backend/.env`)

| Variable                | Required                   | What it is for                                                                                                                  | Where to get it                                                     |
| ----------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `MONGODB_URI`           | Yes                        | Connection string for the MongoDB database. The server stops if it is missing.                                                  | Ask a teammate                                                      |
| `JWT_SECRET`            | Yes                        | Signs login tokens. It must be at least 32 characters or the server refuses to start.                                           | Ask a teammate, or make your own random string for a local database |
| `GOOGLE_CLIENT_ID`      | For Google login           | Checks Google sign-in tokens. Without it, Google login fails.                                                                   | Ask a teammate (same value as `VITE_GOOGLE_CLIENT_ID`)              |
| `CLOUDINARY_CLOUD_NAME` | For photos                 | Cloudinary account that stores review and profile photos                                                                        | Ask a teammate                                                      |
| `CLOUDINARY_API_KEY`    | For photos                 | Cloudinary API key                                                                                                              | Ask a teammate                                                      |
| `CLOUDINARY_API_SECRET` | For photos                 | Cloudinary API secret                                                                                                           | Ask a teammate                                                      |
| `FRONTEND_URL`          | No                         | The frontend origin allowed by CORS. Use the full `https://` URL with no slash at the end. Defaults to `http://localhost:5173`. | Leave it out locally. On Azure it is the frontend URL above.        |
| `PORT`                  | No                         | Port the server listens on. Defaults to `8000`.                                                                                 | Leave it out locally. Azure sets it.                                |
| `JWT_EXPIRES_IN`        | No                         | How long a login lasts. Defaults to `1d`.                                                                                       | Leave it out unless you need to change it                           |
| `TRUST_PROXY`           | Azure only                 | Set to `1` on Azure so the rate limiter sees the real client IP behind Azure's proxy                                            | Azure App Settings                                                  |
| `NODE_ENV`              | Azure only                 | Set to `production` on Azure. When it is not `production`, Mongoose prints every database query.                                | Azure App Settings                                                  |
| `GOOGLE_PLACES_API_KEY` | Only for the import script | Used only by `import-restaurants.js` to pull restaurants from Google Places. The server does not need it.                       | Ask a teammate                                                      |

On Azure these are set in the backend Web App under App Settings, not in a file.

### Frontend variables (`packages/react-frontend`)

| Variable                | What it is for                                                                                                                     | Where to get it                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `VITE_API_URL`          | URL of the backend. Defaults to `http://localhost:8000`. Production builds read it from `packages/react-frontend/.env.production`. | Leave it out locally                              |
| `VITE_GOOGLE_CLIENT_ID` | Google client ID for the "Sign in with Google" button. Without it the button does not work.                                        | Ask a teammate (same value as `GOOGLE_CLIENT_ID`) |

## Testing

All of these run from the project root. The backend tests do not need a `.env` file.

| What                                         | Command                                             |
| -------------------------------------------- | --------------------------------------------------- |
| All backend tests (unit, mock and in-memory) | `npm test`                                          |
| Backend mock tests only                      | `npm run test:mock -w express-backend`              |
| Backend in-memory database tests only        | `npm run test:memory -w express-backend`            |
| API acceptance tests (Supertest)             | `npm run test:acceptance -w express-backend`        |
| Backend coverage                             | `npm test -w express-backend -- --coverage`         |
| Frontend component tests                     | `npm run test:comp -w react-frontend`               |
| Frontend coverage                            | `npm run test:comp -w react-frontend -- --coverage` |
| Lint the backend (same as CI)                | `npm run -w express-backend lint`                   |
| Lint the frontend (same as CI)               | `npm run -w react-frontend lint`                    |
| Check formatting                             | `npm run format:check`                              |

### Coverage report

(backend 80.95%, frontend 75.5%)

The following results were recorded on the current end-to-end test branch:

| Test suite | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| Backend Jest report | 84.21% | 80.95% | 86.07% | 84.20% |
| Frontend source-only Jest report | 78.89% | 75.50% | 73.94% | 79.83% |

The frontend report is below the 80% branch-coverage target. Some frontend
files, including Browse, Login, and Review, had branches not covered by the
Jest component tests. The Cypress end-to-end tests exercise Browse and
sign-up separately, but their execution is not included in this Jest report.
Additional component tests are needed to improve frontend branch coverage.

The backend “All files” result includes test helpers. The two reports use
different file selections, so these percentages are reported separately
rather than as one overall project percentage.

Commands used:

```bash
npm test -w express-backend -- --coverage
npm run test:comp -w react-frontend -- --coverage '--collectCoverageFrom=src/**/*.{js,jsx}'
```

Notes:

- The API acceptance tests are in `packages/express-backend/tests/acceptance`. Each test file matches a Gherkin `.feature` file in `tests/acceptance/features`, and each Given, When and Then step is a comment in the test. They use Supertest to send real HTTP requests to the Express app, with an in-memory database. `npm test` runs them too.
- The in-memory tests use `mongodb-memory-server`. The first run downloads a MongoDB binary, so it is slow and needs internet. After that it is cached.
- The backend coverage command has to use `-w express-backend`. Coverage reports go to a `coverage/` folder in each package, which git ignores.
- CI lints each package with its own ESLint config (the two lint commands above). The root `npm run lint` uses a different config and reports extra errors on the frontend files, so use the package commands to match CI.

### End-to-end acceptance tests

The Cypress end-to-end tests run against the frontend and a temporary
in-memory database. They do not use the shared MongoDB database.

From the project root, use three terminals:

1. Start the test backend:

   ```bash
   node packages/express-backend/tests/e2e-server.js
   ```

2. Start the frontend connected to the test backend:

   ```bash
   VITE_API_URL=http://localhost:8001 npm run dev -w react-frontend -- --host localhost --port 5173 --strictPort
   ```

3. Run the browser tests:

   ```bash
   npx cypress run --project packages/react-frontend
   ```

Keep the first two terminals running while Cypress runs. Stop them with
Control + C afterward. The temporary database is discarded when the test
backend stops.

The automated scenarios and their acceptance criteria are:

**Browse a restaurant**

```gherkin
Scenario: A visitor searches for and opens a restaurant
  Given the restaurant list includes E2E Test Cafe
  When I search for E2E Test Cafe
  And I open its restaurant card
  Then I see the E2E Test Cafe restaurant page
```

**Sign up**

```gherkin
Scenario: A visitor signs up with valid details
  Given I am a visitor on the sign-up page
  When I enter my name, email, and a valid password
  And I submit the sign-up form
  Then my account is created
  And I am taken to the homepage
```

The Cypress tests and matching feature files are in
`packages/react-frontend/cypress/e2e`.

### API acceptance criteria

The automated Supertest scenarios include the following GET and POST cases:

```gherkin
Scenario: A visitor asks for the restaurant list
  Given there are restaurants with reviews
  When I ask for the restaurant list
  Then I get every restaurant back
  And each restaurant shows its name, rating and number of reviews
```

```gherkin
Scenario: A visitor signs up with valid details
  Given no account exists for my email
  When I sign up with my name, email and a valid password
  Then my account is created
  And I am logged in
```

The full API scenarios are in
`packages/express-backend/tests/acceptance/features`.

## CI/CD and Deployment

GitHub Actions run CI and deploy the backend and the frontend to two Azure Web Apps on every push to `main`. The two deploy workflows can also be started by hand from the Actions tab.

- **CI Testing** (`.github/workflows/ci-testing.yml`) runs on every push to `main`. It installs dependencies with `npm ci`, lints the backend and frontend, builds the frontend, and runs the backend tests.
- **Deploy to Azure** (`.github/workflows/main_slofoods.yml`) runs on every push to `main`. It runs the backend tests, then deploys only the `packages/express-backend` folder to an Azure Web App.
- **Deploy frontend** (`.github/workflows/frontend_slofoods.yml`) runs on every push to `main`. It builds `packages/react-frontend` and deploys the `dist` folder to a second Azure Web App, which serves it with `pm2 serve`. (Azure Static Web Apps are not available in the regions our student subscriptions allow.) Production builds read the backend URL from `packages/react-frontend/.env.production`, and `npm run dev` uses `http://localhost:8000`.

## Figma Storyboard Link

https://www.figma.com/design/r69OzTUJHwbV4n88coYpSb/3100-Project?node-id=0-1&t=N1Dm5d8RDRSwiGb0-1

## Code Style and Quality Tools

This project uses ESLint and Prettier to keep JavaScript and React code consistent across all team members.

We use the [Airbnb JavaScript and React Style Guide](https://airbnb.io/javascript/react/) as a general reference. The Prettier configuration and rules below are the final style decisions for this project.

### Required Setup

After cloning the repository, install all project dependencies:

```bash
npm install
```

Each contributor should also install these VS Code extensions:

- Prettier - Code formatter
- ESLint

In VS Code settings:

1. Enable Format On Save.
2. Set Prettier - Code formatter as the default formatter.

This automatically formats code whenever a file is saved and shows ESLint warnings and errors while editing.

### Commands

Run these from the project folder:

- `npm run lint` checks JavaScript and React code for potential errors and code-quality issues.
- `npm run format` formats project files with Prettier.
- `npm run format:check` checks whether files are already formatted correctly without changing them.

Before pushing code to GitHub, run the two package lint commands from the Testing section and `npm run format`.

### Formatting Rules

Prettier automatically applies these formatting rules:

- Use double quotes for strings.
- Use semicolons at the end of JavaScript statements.
- Use 2 spaces for indentation.
- Keep lines at approximately 100 characters or fewer.
- Use trailing commas in multiline objects and arrays where JavaScript allows them.
- Put spaces inside object braces, such as { name: "Dillon" }.
- Always use parentheses around arrow-function parameters.
- Use consistent LF line endings to avoid unnecessary Git changes between Windows and Mac computers.

### Naming Conventions

- Use PascalCase for React component names and component files, such as RestaurantCard.jsx.
- Use camelCase for variables and functions, such as averageRating and getRestaurantRating().
- Name boolean variables beginning with is, has, or can, such as isLoading, hasReviews, or canSubmit.
- Use UPPER_SNAKE_CASE only for values that truly never change, such as MAX_RATING.
- Use const by default. Use let only when a variable needs to change.
- Use lowercase, hyphenated CSS class names, such as restaurant-card.

### Team Expectation

All team members should have ESLint and Prettier set up before contributing code. This keeps the codebase readable, consistent, and easier to review.
