# Koine (`koine.yearl.uk`)

Koinē Greek Word of the Day (`kword`), 1,000-card Mounce vocabulary trainer (from `yearl.uk`),
accent-insensitive lookup, and fact-checked Greek philology — styled in the `paperSage` sister
edition to [Wordhoard](../wordhoard).

## Build

```sh
python3 tools/build.py
```

Outputs a static reading view + JSON datasets into `dist/`, ready for local preview or Cloudflare Workers (`wrangler.toml`).
