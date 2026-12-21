# Portfolio AI assistant (Cloudflare Workers AI)

A small Cloudflare Worker that answers visitors' questions about Prijal on the Contact page.
It runs `@cf/openai/gpt-oss-120b` on Workers AI's free daily allowance (10,000 Neurons, about 150 answers).
There is no API key: the model is attached to the Worker through the `AI` binding in `wrangler.toml`.

- `src/profile.js`: the facts the assistant knows. **Public information only.** Edit this file to change its answers.
- `src/index.js`: the Worker. It only accepts requests from the sites in `ALLOWED_ORIGINS`, limits each visitor to 6 messages a minute, and refuses off-topic questions.
- `test/worker.test.mjs`: tests that run the Worker with a fake model (`npm test`, no account needed).

## Deploy (one time, about 5 minutes)

1. Create a free account at https://dash.cloudflare.com/sign-up (no card needed).
2. In PowerShell, from this `worker` folder:

   ```powershell
   npx wrangler login
   ```

   A browser tab opens: approve it there.

3. Deploy:

   ```powershell
   npx wrangler deploy
   ```

   It prints a URL like `https://prijal-chat.<your-subdomain>.workers.dev`.

4. In `contact.html`, set the form's endpoint to that URL plus `/chat`:

   ```html
   <form class="composer" autocomplete="on" data-chat-endpoint="https://prijal-chat.<your-subdomain>.workers.dev/chat">
   ```

   Commit and push. The Contact page then switches to the AI assistant (the header shows "· AI assistant").
   With the endpoint left empty, the page keeps the old "open in Mail" reply.

## Updating

- Change facts: edit `src/profile.js`, then `npx wrangler deploy`.
- Watch usage: Cloudflare dashboard, then AI, then Workers AI.
- When the daily allowance is used up, visitors see "I've answered all I can for today" with your email. It resets every day at 00:00 UTC. The free plan never bills you.
