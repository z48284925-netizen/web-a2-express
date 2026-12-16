# Assignment 2 — Web Application Architecture with Express 5

- **Student:** Жибек Серікбекқызы (Zhibek Serikbekkyzy)
- **Student ID:** 251056
- **Group:** SE-2523
- **Domain / Variant:** Resource Catalog Management (`items`)
- **Tech Stack:** Node.js, Express 5, EJS, `fs/promises` (JSON persistence), `node:test` + Supertest

---

## Project Architecture

The application follows the **MVC + Service + Repository** layered architecture with strict separation of responsibilities:

```text
app.js                  # Express app configuration & middleware pipeline (exported for tests)
server.js               # Entry point calling app.listen(PORT)
routes/                 # Express routers (pages, items, api, calculator)
controllers/            # HTTP request/response handling (HTML rendering & JSON responses)
services/               # Business logic, search/filter/sort, and domain rules
models/                 # JSON file persistence layer using fs/promises
middlewares/            # Custom logger, schema validator, item loader, 404 & central error handler
views/                  # Server-rendered EJS templates and layout partials (header, footer)
public/                 # Static assets (CSS styles)
lib/                    # Calculator logic from Assignment 1
data/                   # JSON storage with seed records (data/items.json)
tests/                  # Automated tests for validator and JSON API endpoints