<img src="https://github.com/omilang/omi/raw/main/logo.png" alt="Omi Logo" width="300">

# Omi VS Code Extension

Syntax highlighting, file styling, code tips, and signature hints for [Omi Language](https://github.com/OmiLang/Omi)

## Omi 1.6.0

- `@use nolint` autocomplete for files that should skip automatic pre-run lint.
- Updated directive hints for lint/test flags: `json`, `fix`, `failfast`, `level`, `rules`, `config`, and test-only `save`.
- Added completions and highlighting for `throw` and the `in` membership operator.
- Added completions and signature hints for new array helpers: `insert`, `remove`, `contains`, `index_of`, `slice`, `reverse`, and `sort`.
- Added `omi:dict` import suggestions and module member completions.

## Build from source

```
npm install
npm run build:vsix
```

`npm run compile` compiles TypeScript sources from `src/` into `out/`

`npm run build:vsix` also runs compile and then packages the extension into a `.vsix` file
