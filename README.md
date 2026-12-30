# Beacon Support – AI Customer Support Assistant

Beacon Support is an AI-powered customer support chat application that allows users to interact with an AI assistant through text and voice. It provides multilingual responses, including English and Tamil, and stores conversation interactions in a PostgreSQL database for service review.

The application features a modern chat interface with animated Aurora backgrounds and interactive cursor-following particle effects.

**No login required.**

## Features

- **AI-powered responses:** Uses Google Gemini to generate context-aware answers.
- **Multilingual support:** Automatically responds in the language of the customer's message, including Tamil and English.
- **Text-based chat:** Users can ask questions through a simple chat interface.
- **Voice input:** Uses the browser's Web Speech API to recognize spoken messages.
- **Text-to-speech:** Reads AI responses aloud using the browser's SpeechSynthesis API, with automatic voice selection based on the response language.
- **Conversation history:** Stores customer queries and AI responses in PostgreSQL.
- **Session management:** Maintains conversation context using session IDs.
- **Modern interface:** Includes an animated Aurora background, cursor-following particles, interactive effects and responsive styling.
- **Clear chat:** Allows users to start a fresh conversation.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, Flask (REST API) |
| AI Integration | Google Gemini API |
| Database | PostgreSQL |
| Database Connector | Psycopg 3 |
| Voice Recognition | Web Speech API |
| Speech Output | SpeechSynthesis API |
| Development Environment | Visual Studio Code |

## Project Structure

```text
ai-support-assistant/
│
├── app.py
├── config.py
├── requirements.txt
├── .env.example
│
├── backend/
│   ├── __init__.py
│   ├── ai_service.py
│   └── database.py
│
├── templates/
│   └── index.html
│
├── static/
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       ├── chat.js
│       ├── voice.js
│       └── cursor-effects.js
│
└── tests/
    └── test_app.py
```

## Installation and Setup

### Prerequisites

- Python 3.10 or later
- PostgreSQL
- Visual Studio Code
- Google Gemini API key
- Google Chrome or Microsoft Edge

### 1. Clone the Repository

```bash
git clone https://github.com/anushreeraj2007-sudo/Beacon-support-ai-assistant.git

cd Beacon-support-ai-assistant
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

Activate it:

**Windows PowerShell:**

```powershell
..\.venv\Scripts\Activate.ps1
```

**Linux/macOS:**

```bash
source .venv/bin/activate
```

### 3. Install Dependencies

```bash
python -m pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Configure the following values according to your local setup:

```env
GEMINI_API_KEY=your_gemini_api_key
AI_MODEL=your_configured_gemini_model

DB_HOST=localhost
DB_PORT=5432
DB_NAME=beacon_support
DB_USER=your_database_user
DB_PASSWORD=your_database_password
```

Do not upload `.env` to GitHub. Keep API keys and database credentials private.

### 5. Configure PostgreSQL

Create the PostgreSQL database and user according to your configuration.

The application initializes the required interaction table through the database module.

Run:

```bash
python -m backend.database
```

### 6. Start the Application

```bash
python app.py
```

Open the application in your browser:

```text
http://localhost:5000
```

## Application Workflow

1. The customer enters a message or uses the Speak option.
2. The Flask backend receives the request through the REST API.
3. The backend validates the request and retrieves relevant conversation context.
4. The AI service sends the prompt to Google Gemini.
5. Gemini generates a response in the language of the customer's message.
6. The customer receives the response through the chat interface.
7. The interaction is stored in PostgreSQL for service review.
8. The customer can use speech playback to listen to the response.

## Voice Support

Beacon Support provides browser-based voice interaction.

**Voice Input**
- Press the Speak button.
- Speak your query.
- Review the recognized text.
- Press Send to submit it.

**Voice Output**
- AI responses can be played using the browser's speech synthesis.
- Tamil responses use an available Tamil voice when supported by the browser.
- English responses use an available English voice.
- Play and Stop controls manage speech playback.

Voice features depend on browser support and installed speech voices. Microphone access requires localhost or HTTPS. Browser speech services may process audio externally.

## Database

Beacon Support uses PostgreSQL to store customer interactions.

The interaction records include:

- `id`
- `session_id`
- `customer_query`
- `ai_response`
- `timestamp`
- `input_type`

The database maintains conversation information for service review and contextual responses.

## Testing

Run the automated tests using:

```bash
python -m pytest
```

The test suite checks application functionality using test configurations and mocked AI responses.

Manual testing should also cover:

- [ ] Text-based conversations
- [ ] Tamil and English responses
- [ ] Follow-up questions using conversation context
- [ ] Voice input
- [ ] Speech playback
- [ ] Microphone permission handling
- [ ] Clear chat functionality
- [ ] Responsive mobile layout
- [ ] PostgreSQL interaction logging

## Troubleshooting

**AI response errors**
- Check the Gemini API key.
- Verify the configured model name.
- Check internet connectivity and API availability.

**Database connection errors**
- Ensure PostgreSQL is running.
- Verify database name, username, password and port.
- Check that the database and required tables are initialized.

**Microphone not working**
- Check browser microphone permissions.
- Use Chrome or Edge.
- Ensure the application runs on localhost or HTTPS.

**Tamil speech not working**
- Check whether a Tamil speech voice is available in the browser.
- Microsoft Edge may provide additional installed Windows speech voices.

## Security and Deployment Considerations

Before deploying publicly:

- Use a production-grade WSGI server.
- Enable HTTPS.
- Add API rate limiting.
- Protect sensitive endpoints.
- Secure database credentials and API keys.
- Apply appropriate access controls to stored interaction logs.
- Review data retention and privacy requirements.

---

**Repository:** [Beacon Support – GitHub](https://github.com/anushreeraj2007-sudo/Beacon-support-ai-assistant)

**Project:** AI-Based Customer Support Assistant