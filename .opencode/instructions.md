# FS03 Day11 project instructions

## Stack and scope

- React 19 + Vite frontend in `src/`.
- Existing FastAPI ticket API at `http://127.0.0.1:8000`.
- Do not create a second backend, replace endpoints, or change backend behavior.
- Do not add runtime dependencies unless the task cannot be completed without them.

## Required structure

Use these folders where practical:

- `src/components/` — reusable presentational components.
- `src/pages/` — screen-level components.
- `src/services/` — all HTTP/API functions.
- `src/types/` — shared TypeScript types and API contracts.
- `src/utils/` — shared pure helpers.

## Rules

- Use TypeScript for all React, API, and utility files (`.tsx` / `.ts`).
- Define explicit types for tickets, comments, users, filters, API inputs, and API responses. Avoid `any`.
- Keep components reusable and focused. Extract repeated UI instead of copying markup.
- Keep API calls in `src/services/api.ts`. Components and pages must not call `fetch` directly.
- Never hardcode fake tickets, comments, users, or API responses in application code.
- Use the real FastAPI endpoints from its OpenAPI schema. Do not invent paths, fields, statuses, or response properties.
- Preserve the existing ticket list, filters, create form, detail view, comments, status update, and loading/empty/error states.
- Use semantic HTML: `main`, `header`, `nav`, `section`, `article`, `form`, `label`, `ul`/`li`, `dl`, and heading levels.
- Associate every form control with a visible label.
- Provide accessible names for buttons and controls, visible keyboard focus, and keyboard-operable interactions.
- Use stable React keys and memoization only where it avoids real unnecessary re-renders.
- Show useful loading, empty, validation, and API error messages.
- Keep the layout responsive at mobile, tablet, and desktop widths.
- Run `npm run lint` and `npm run build` before reporting completion.
- Do not claim a feature or test passed unless it was actually verified.
