# Traction end-to-end tests

Browser tests that drive the Tenant UI and Innkeeper UI of a running Traction
environment, written with [Playwright](https://playwright.dev/). They test the
whole stack as a user sees it: the UI, the tenant proxy, ACA-Py and the plugins.

Unit tests stay next to the code they cover (`plugins/`, `services/tenant-ui/`).

## What runs today

| Project   | What it does                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------- |
| `setup`   | Waits for the environment, then creates an issuer and a holder tenant through the reservation form            |
| `smoke`   | Innkeeper sign-in and tenant list; an invitation from the issuer accepted by the holder, active on both sides |
| `cleanup` | Deletes the two tenants through the innkeeper API                                                             |

`setup` runs before any test project and `cleanup` after, automatically.

## Requirements of the environment

- **Reservations are auto-approved** (`traction_innkeeper.reservation.auto_approve`),
  so the reservation form ends on the new wallet's ID and key. Pull request
  environments and the local docker compose stack are set up this way.
- **The innkeeper admin sign-in form is shown** (`ui.oidc.showInnkeeperAdminLogin`),
  for the innkeeper test.

## Running locally

Needs Node 24.

```bash
cd test/e2e
npm ci
npx playwright install chromium
cp .env.example .env      # then edit
npm test
```

| Variable                   | Purpose                                                             |
| -------------------------- | ------------------------------------------------------------------- |
| `E2E_BASE_URL`             | Root URL of the Tenant UI. Defaults to `http://localhost:5101`      |
| `E2E_INNKEEPER_TENANT_ID`  | Innkeeper tenant ID, the "Admin Name" on the innkeeper sign-in form |
| `E2E_INNKEEPER_WALLET_KEY` | Innkeeper wallet key, the "Admin Key" on the innkeeper sign-in form |
| `E2E_KEEP_TENANTS`         | `true` leaves the tenants in place after the run                    |

Without the two innkeeper values the innkeeper test and the clean-up are
skipped, and everything else still runs. `.env` is git-ignored; do not commit
real keys.

Useful commands:

```bash
npm run test:smoke                              # one project (setup still runs first)
npx playwright test --project=smoke --no-deps   # reuse the tenants of the last run
npm run test:ui                                 # Playwright's interactive runner
npm run report                                  # open the last HTML report
npm run lint && npm run type-check && npm run format:check
```

`--no-deps` only works while the tenants still exist, so use it with
`E2E_KEEP_TENANTS=true` or without innkeeper values.

## In GitHub Actions

The `Smoke tests` job in `.github/workflows/on_pr_opened.yaml` runs after a pull
request environment is deployed, against that environment. On failure it
uploads the HTML report, with a screenshot and a trace for each failed test, as
the `playwright-report` artifact of the run (kept 7 days). To read it:

```bash
gh run download <run-id> -n playwright-report -D playwright-report
npx playwright show-report playwright-report
```

The innkeeper values are read from the `PR_INNKEEPER_TENANT_ID` and
`PR_INNKEEPER_WALLET_KEY` repository secrets. While those are not set, the job
skips the innkeeper test and leaves the two tenants of each run in the pull
request environment, which is removed when the pull request closes.

A failed test is retried once; one that passes on the retry is reported as
flaky and does not fail the job.

Traces record what was typed and every request, so a report holds the
innkeeper key and the wallet keys of the test tenants. That is acceptable for
throwaway pull request environments only. Turn traces off before pointing the
suite at an environment with a real innkeeper key.

## Layout

```
playwright.config.ts   projects, timeouts, reporters
specs/
  setup/               creates and removes the tenants a run uses
  smoke/               fast checks that the main paths work
src/
  env.ts               settings read from the environment
  fixtures.ts          `test` with the fixtures below; specs import from here
  state.ts             tenants handed from setup to the test projects
  names.ts             unique names for test data
  api/                 direct API calls, for readiness checks and clean-up only
  pages/
    components/        parts shared by many pages, such as data tables
    tenant/            Tenant UI page objects, gathered in TenantApp
    innkeeper/         Innkeeper UI page objects, gathered in InnkeeperApp
```

Fixtures a spec can ask for:

- `tenants`: the `issuer` and `holder` tenants created for the run.
- `signInAsTenant(tenant)`: opens a separate browser session, signs the tenant
  in and returns a `TenantApp`. Call it once per tenant to have several signed
  in side by side.
- `innkeeper`: a signed-in `InnkeeperApp`.

## Adding tests

- **A new check of an existing kind** goes in a spec under `specs/smoke/`.
- **A new kind of test** (for example a longer regression suite) gets its own
  folder under `specs/` and its own project in `playwright.config.ts` with
  `dependencies: ['setup']`. It can then be run alone with `--project`.
- **Selectors live in page objects**, not in specs. A spec should read as what
  the user does.
- **Prefer element ids and roles.** Where the UI offers neither, the visible
  English text is used; the UI always starts in English.
- **Anything the agents settle in the background** (connection state, credential
  exchange) needs `DataTable.expectRowToShow`, which refreshes the table until
  the value arrives. The tables do not update on their own.
- **Give test data a unique name** with `uniqueName()`, since an environment
  keeps its data between runs.
