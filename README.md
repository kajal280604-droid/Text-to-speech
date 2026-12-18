# Text-to-Speech Application

A full-stack web application that converts text into natural-sounding speech. Users enter text, choose a language and voice, generate audio, play it in the browser and download it as an MP3.

**Stack:** React (Vite) · Node.js · Express · Text-to-Speech via Google Translate voice (gtts provider)

## Features

- Text input with character count, word count and a configurable maximum length
- Language selection (English US/UK/India, Hindi, Gujarati, Marathi, Spanish, French, German)
- Voice selection per language (the default gtts provider offers one voice per language, with US/UK/India accents for English; the Google provider lists many male/female voices)
- Audio player with play, pause, seek and volume, plus MP3 download
- Clear button, loading state and clear error messages (empty text, text too long, invalid voice/language, API-key failure, network failure, server errors)
- Backend validation, rate limiting, CORS, security headers, temporary audio storage with automatic cleanup

## Project structure

```
text-to-speech/
├── client/                 React frontend (Vite)
│   └── src/
│       ├── components/     TextInput, LanguageSelector, VoiceSelector, GenerateButton,
│       │                   AudioPlayer, DownloadButton, ErrorMessage
│       ├── pages/          Home.jsx
│       ├── services/       api.js (all HTTP calls)
│       └── App.jsx
├── server/                 Express backend
│   ├── controllers/        ttsController.js
│   ├── routes/             ttsRoutes.js
│   ├── services/           ttsService.js, googleProvider.js, gttsProvider.js, audioStorage.js
│   ├── middleware/         validateTts.js, rateLimiter.js, errorHandler.js
│   ├── utils/              config.js, AppError.js, asyncHandler.js, languages.js
│   └── server.js
├── postman_collection.json
├── .env.example
└── README.md
```

## Application flow

```
React  --POST /api/tts-->  Express  --API request-->  TTS provider
React  <--audioUrl--------  Express  <--audio (MP3)--  TTS provider
React  --GET /audio/<id>.mp3--> Express (static)  -->  <audio> player / download
```

## Setup

**Requirements:** Node.js 18 or newer.

### 1. Configure environment variables

```bash
cp .env.example .env        # Windows: copy .env.example .env
```

The default configuration uses the key-free `gtts` provider, so no API key is needed and nothing has to be edited in `.env`.

### 2. Install and run

```bash
# terminal 1 - backend (http://localhost:5000)
cd server
npm install
npm run dev

# terminal 2 - frontend (http://localhost:5173)
cd client
npm install
npm run dev
```

Open http://localhost:5173.

### 3. Optional: use Google Cloud Text-to-Speech (multiple male/female voices)

The `gtts` provider offers one voice per language. For a full list of male and female voices, switch to the Google Cloud provider:

1. Create a project in the [Google Cloud Console](https://console.cloud.google.com/) and enable billing (the free tier covers normal development use).
2. Enable the **Cloud Text-to-Speech API**.
3. Go to **APIs & Services → Credentials → Create credentials → API key**. Restrict the key to the Text-to-Speech API.
4. In `.env`, set:

```
TTS_PROVIDER=google
TTS_API_KEY=your_api_key
```

5. Restart the backend (`npm run dev` in the `server` folder)

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `CLIENT_ORIGIN` | Allowed frontend origin(s) for CORS, comma separated | `http://localhost:5173` |
| `TTS_PROVIDER` | `google` or `gtts` | `gtts` (set in `.env.example`) |
| `TTS_API_KEY` | API key, only needed for the `google` provider (server only) | none |
| `TTS_ENDPOINT` | TTS API base URL | Google TTS v1 URL |
| `MAX_TEXT_LENGTH` | Maximum characters per request | `500` |
| `AUDIO_TTL_MINUTES` | How long generated audio is kept | `15` |
| `VITE_API_BASE_URL` | (client) API URL when hosted on another domain | empty |

## API documentation

All error responses use the shape `{ "success": false, "message": "...", "code": "..." }`.

### `GET /api/health`
```json
{ "success": true, "status": "ok", "provider": "gtts", "uptime": 42 }
```

### `GET /api/languages`
```json
{ "success": true, "maxTextLength": 500, "languages": [ { "code": "en-US", "name": "English (US)" } ] }
```

### `GET /api/voices?language=en-US`
`language` is optional; without it all voices are returned.
```json
{ "success": true, "voices": [ { "id": "gtts-en-US", "name": "Standard", "language": "en-US", "gender": "Neutral" } ] }
```

### `POST /api/tts`
Request (`Content-Type: application/json`):
```json
{ "text": "Hello, welcome to the Text-to-Speech application.", "language": "en-US", "voice": "en-US-Neural2-C" }
```
Response `201`:
```json
{ "success": true, "audioUrl": "/audio/3f6c1b0e-6c0a-4f5e-9d54-0c2f0f4b7a11.mp3" }
```
`voice` is optional; the first voice for the language is used if it is omitted.

### HTTP status codes

| Code | When |
|---|---|
| 200 | Successful read request |
| 201 | Audio generated |
| 400 | Empty or too long text, unsupported language, invalid voice, invalid JSON |
| 401 | TTS provider rejected the server API key |
| 404 | Unknown route |
| 415 | `Content-Type` is not `application/json` |
| 429 | Rate limit or provider quota exceeded |
| 500 | Internal server error or TTS not configured |
| 503 | TTS provider unreachable or unavailable |

## Validation and security

- Text is required, trimmed, cleaned of control characters and limited to `MAX_TEXT_LENGTH`
- Language must be supported and the voice must belong to that language (checked on the server)
- `Content-Type` is validated and the JSON body is limited to 10 KB
- Rate limiting: 200 requests / 15 min per IP overall and 10 speech requests / minute
- The API key lives only in the server `.env`(when the Google provider is used) and is sent from the backend, never from React
- `helmet` security headers and CORS restricted to `CLIENT_ORIGIN`
- Audio files are random UUID names, stored temporarily and deleted after `AUDIO_TTL_MINUTES`
- Unexpected errors return a generic message; details are only logged on the server

## Testing

Import `postman_collection.json` into Postman (set the `baseUrl` variable, default `http://localhost:5000`). Run the requests in order; the collection covers the successful flow and these error cases: empty text, text too long, invalid language, invalid voice and wrong content type.

Manual frontend checklist:

- [ ] Empty input shows an error
- [ ] Text over the limit turns the counter red and blocks generation
- [ ] Changing language reloads the voice list
- [ ] Loading state appears while generating
- [ ] Audio plays, pauses, seeks and changes volume
- [ ] Download saves an MP3 file
- [ ] Clear resets text, audio and errors
- [ ] Stopping the server shows a network error message
- [ ] A wrong `TTS_API_KEY` shows an authentication error(google provider only)

## Deployment

**Backend (Render / Railway):** root directory `server`, build command `npm install`, start command `npm start`. Set `NODE_ENV=production`, `TTS_PROVIDER=gtts`, `TTS_PROVIDER` and `CLIENT_ORIGIN` (the deployed frontend URL) as environment variables. Note that free hosts use temporary disk storage, which suits this app because audio is only kept briefly.

**Frontend (Vercel / Netlify):** root directory `client`, build command `npm run build`, output directory `dist`. Set `VITE_API_BASE_URL` to the deployed backend URL (no trailing slash).

## Database

The basic version does not need a database. If speech history is added later, a `history` table would hold `user_id`, `text`, `language`, `voice`, `audio_url` and `created_at`.

## Screenshots

https://1drv.ms/f/c/2b07c3d228f4020a/IgC-8BCHVQblSZkpLVrOG--4AcQegUjgYvg8egcPTRTSK_w?e=RlJkeD


## Limitations
- The default gtts provider uses an unofficial Google Translate endpoint and offers one voice per language.
- Male/female voice selection and API-key authentication are implemented in googleProvider.js and work by setting TTS_PROVIDER=google with a valid key.