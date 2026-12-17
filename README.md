# Sebar Post Friends AdibOS

A social media scheduler that runs on Cloudflare (Workers, D1, R2, Workflows, Images).

This is a modified fork of [Postflare](https://github.com/FerdiKT/postflare) by FerdiKT. The changes are to the user
interface and the legal pages, and live mainly in `custom/`. This project is not affiliated with or endorsed by the
upstream author.

## Source code

https://github.com/adibpwd/sebar-post-friends

```bash
git clone https://github.com/adibpwd/sebar-post-friends.git
```

## Run locally

Needs Node.js 22.12 or newer.

```bash
npm install
npm run db:migrate:local
npx vite --config custom/vite.config.ts   # custom UI + local Worker
```

`npm run dev` starts the original upstream UI. `npm test` runs the tests.

To deploy your own instance, copy `wrangler.local.example.jsonc` to `wrangler.local.jsonc` and fill in your own values.
Never commit that file or `.dev.vars`.

## License

[GNU Affero General Public License v3.0](LICENSE). If you run a modified version for others over a network, you must
offer them its source code. See [NOTICE](NOTICE).
