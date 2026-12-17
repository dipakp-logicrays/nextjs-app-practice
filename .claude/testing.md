# Testing Configuration

## Test Framework
Vitest + `@testing-library/react` (jsdom for component tests, Node environment for service/API tests)

## TDD Methodology

Each task follows strict Red → Green → Refactor:

1. Write failing test for one requirement
2. Write minimum code to pass
3. Refactor while tests stay green
4. Repeat for next requirement
5. Commit when task complete

## Commands
```bash
# Run all tests (parallel - Vitest runs test files in parallel by default)
npx vitest run

# Run all tests (sequential, for debugging flaky/shared-state failures)
npx vitest run --no-file-parallelism

# Run specific test file
npx vitest run tests/path/to/file.test.ts

# Run with coverage
npx vitest run --coverage
```

## Parallel Execution
- **Default**: Always run tests in parallel unless debugging a specific failure
- Parallel command: `npx vitest run`
- Sequential fallback: `npx vitest run --no-file-parallelism`

## Test File Locations
- Unit & utility tests: `tests/unit/` (mirrors `lib/`, `services/`)
- API & integration tests: `tests/api/` (mirrors `app/api/`)
- Component tests: `tests/components/` (mirrors `components/`)

## Coverage Requirements
- Minimum: 80%
- New code must have tests

## Test Naming Convention
- Test files: `<feature>.test.ts` or `<Component>.test.tsx`
- Test methods: `it('<behavior>', ...)` matching task requirement names verbatim
