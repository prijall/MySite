# Voice replies (Modal)

The contact chat can read the assistant's answers aloud in an AI copy of Prijal's voice.

```
browser --/chat {voice:true}--> Cloudflare Worker --> Workers AI      (reply + signature)
browser --/speak {reply,sig,part}--> Worker --X-Voice-Key--> Modal (modal_app.py) --> audio/wav
```

- **Voice model:** Kyutai Pocket TTS (code MIT, weights CC BY 4.0), on 2 CPU cores. No GPU is needed.
- **Only the assistant's own words:** the Worker signs every reply it writes. `/speak` reads only signed replies from the last 30 minutes, so nobody can make the voice say anything else.
- **Cost:** a container starts when someone uses voice and stops 3 minutes after the last sentence. There are at most 2 containers.
- **Private files:** the model weights and voice profile live in a private Modal Volume. They are never in this repo.

## Deploy (one time)

All commands run from the repo root. `voice-lab/` is excluded from git.

1. Log in to Modal (opens the browser):

   ```
   voice-lab/.venv-modal/Scripts/modal setup
   ```

2. Upload the model files and voice profile to a private volume:

   ```
   voice-lab/.venv-modal/Scripts/modal volume create prijal-voice
   voice-lab/.venv-modal/Scripts/modal volume put prijal-voice voice-lab/modal-data/model.safetensors /model.safetensors
   voice-lab/.venv-modal/Scripts/modal volume put prijal-voice voice-lab/modal-data/tokenizer.json /tokenizer.json
   voice-lab/.venv-modal/Scripts/modal volume put prijal-voice voice-lab/modal-data/english.yaml /english.yaml
   voice-lab/.venv-modal/Scripts/modal volume put prijal-voice voice-lab/modal-data/my_voice.safetensors /my_voice.safetensors
   ```

3. Create one random key and store it in both places. Modal gets it as the `prijal-voice-key` secret (`VOICE_KEY`). The Worker gets it with `npx wrangler secret put VOICE_KEY`.

4. Deploy the server:

   ```
   voice-lab/.venv-modal/Scripts/modal deploy voice/modal_app.py
   ```

5. Turn voice on:
   1. Put the printed URL in `VOICE_URL` in `worker/wrangler.toml` and redeploy the Worker.
   2. Add `data-voice="on"` to the chat form in `contact.html`.

**Changing the key:** running containers keep the old key. Stop them so new ones pick it up: run `modal container list`, then `modal container stop -y <id>`.

Set a monthly budget in Modal's billing settings as a safety net.
