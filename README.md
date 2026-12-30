# Beacon Support: AI Customer Support Assistant

Text and voice support chat with AI answers and SQLite interaction logging. No login.

**Stack:** HTML, CSS, JavaScript, Flask (REST), Anthropic Claude API, Web Speech API, SpeechSynthesis, SQLite.

## Structure
    app.py                 routes and validation
    config.py              environment settings
    backend/ai_service.py  AI integration
    backend/database.py    SQLite operations
    templates/, static/    UI (chat.js = chat, voice.js = speech)
    tests/test_app.py      automated tests

## Setup (Python 3.10+)
1. `python -m venv .venv`, then `source .venv/bin/activate` (Windows: `.venv\Scripts\activate`)
2. `pip install -r requirements.txt`
3. Copy `.env.example` to `.env`. Create a key at console.anthropic.com (API usage is billed) and set `ANTHROPIC_API_KEY`. `AI_MODEL` and `DATABASE_PATH` are optional.
4. `python app.py`, then open http://localhost:5000

## Conversation flow
Browser → `POST /api/chat` `{message, session_id, request_id, input_type}` → validation → last 10 turns of the session read from SQLite → Claude → row saved → reply shown.
A page load or **Clear chat** starts a new session. Clearing keeps the logs.

## Voice
Press Speak, talk, review the text, press Send. A message filled by voice is logged as `Voice`, even if edited. Use Chrome or Edge; the microphone needs localhost or HTTPS. The browser may send audio to its vendor's speech service. Play and Stop control spoken replies; nothing autoplays.

## AI integration
The key stays on the server. Requests have a 30 s timeout and one retry. The assistant has no company knowledge base or account access.

## Database
Table `interactions`: `customer_query`, `ai_response`, `timestamp` (UTC ISO 8601), `input_type` (`Text`/`Voice`), plus `id`, `session_id` (context) and a unique `request_id` (prevents duplicate rows).

**Verify logs:** run `python -m backend.database`, or open http://localhost:5000/api/logs (latest 100, local requests only).

## Testing
`pip install pytest`, then `python -m pytest`. The AI is replaced by a test double, so also check by hand with a real key:

- [ ] Several kinds of question, then a follow-up that depends on context
- [ ] Voice query, logged as Voice
- [ ] Silence (recognition failure) and denied microphone permission
- [ ] Unsupported browser message
- [ ] Play and Stop
- [ ] Wrong API key shows an error
- [ ] Narrow mobile screen

## Troubleshooting
- **Not configured:** check `.env` and restart.
- **AI unavailable:** check the key, credit, model name and network; the terminal shows the cause.
- **Mic not working:** check browser and site permissions.
- **Port in use:** change the port in `app.py`.

## Before public deployment
Use a production server, HTTPS and rate limiting, and protect `/api/logs` (behind a reverse proxy, every request looks local). Logs may contain personal data.
