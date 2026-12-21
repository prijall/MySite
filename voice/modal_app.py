"""Prijal's voice for the portfolio chat: Kyutai Pocket TTS on a Modal CPU container.

POST /speak  {"text": "..."}  with header  X-Voice-Key: <shared key>  ->  audio/wav (24 kHz, mono, 16-bit)
GET  /health                 with the same header                ->  {"ok": true} (used to start a container early)

Only the Cloudflare Worker (worker/src/index.js) calls this. It holds the same key, and it only sends
sentences the chat assistant itself wrote, so nobody can make this voice say anything else.

The model files and the voice profile live in a private Modal Volume named "prijal-voice", never in git:
    model.safetensors, tokenizer.json, english.yaml (paths point at /data), my_voice.safetensors
Setup and deploy steps: voice/README.md.

Voice model: Kyutai Pocket TTS (code MIT, weights CC BY 4.0).
"""

import os

import modal

app = modal.App("prijal-voice")

image = (
    modal.Image.debian_slim(python_version="3.12")
    .pip_install("torch==2.16.0", index_url="https://download.pytorch.org/whl/cpu")
    .pip_install("pocket-tts==4.0.1", "tokenizers<1", "fastapi[standard]")
    # Everything is read from the Volume; never reach out to Hugging Face.
    .env({"HF_HUB_OFFLINE": "1", "OMP_NUM_THREADS": "2"})
)

volume = modal.Volume.from_name("prijal-voice")

DATA = os.environ.get("VOICE_DATA", "/data")  # where the Volume is mounted (overridable for local tests)
MAX_CHARS = 400  # the Worker sends one or two sentences at a time
SEED = 3  # fixed seed for each sentence, picked by ear (takes still vary slightly between runs)


@app.cls(
    image=image,
    volumes={"/data": volume},
    secrets=[modal.Secret.from_name("prijal-voice-key")],  # provides VOICE_KEY
    cpu=2.0,
    memory=2048,
    scaledown_window=180,  # stay warm 3 minutes after the last sentence, then cost nothing
    max_containers=2,  # hard cap on spend if the endpoint is ever hammered
    timeout=60,
)
class Voice:
    @modal.enter()
    def load(self) -> None:
        import threading

        import torch
        from pocket_tts import TTSModel

        torch.set_num_threads(2)
        self.model = TTSModel.load_model(config=f"{DATA}/english.yaml")
        self.voice = self.model.get_state_for_audio_prompt(f"{DATA}/my_voice.safetensors")
        self.lock = threading.Lock()  # one sentence at a time per container

    @modal.asgi_app()
    def web(self):
        import hmac
        import io

        import scipy.io.wavfile
        import torch
        from fastapi import FastAPI, Header, HTTPException, Response
        from pydantic import BaseModel

        key = os.environ["VOICE_KEY"].encode()
        api = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)

        class SpeakRequest(BaseModel):
            text: str

        @api.post("/speak")
        def speak(req: SpeakRequest, x_voice_key: str = Header(default="")) -> Response:
            if not hmac.compare_digest(x_voice_key.encode(), key):
                raise HTTPException(status_code=401, detail="unauthorized")
            text = " ".join(req.text.split())
            if not text or len(text) > MAX_CHARS:
                raise HTTPException(status_code=400, detail="bad text")
            with self.lock:
                torch.manual_seed(SEED)
                audio = self.model.generate_audio(self.voice, text)
            buf = io.BytesIO()
            pcm = (audio.clamp(-1, 1) * 32767).to(torch.int16).numpy()
            scipy.io.wavfile.write(buf, self.model.sample_rate, pcm)
            return Response(buf.getvalue(), media_type="audio/wav", headers={"Cache-Control": "no-store"})

        @api.get("/health")
        def health(x_voice_key: str = Header(default="")) -> dict:
            # The Worker calls this to start a container early; it needs the key too, so strangers can't keep one running.
            if not hmac.compare_digest(x_voice_key.encode(), key):
                raise HTTPException(status_code=401, detail="unauthorized")
            return {"ok": True}

        return api
