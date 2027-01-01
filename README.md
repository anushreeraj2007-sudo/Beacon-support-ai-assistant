# 🦇 Beacon Support – AI Customer Support Assistant

Beacon Support is an AI-powered customer support application that enables customers to interact with an intelligent assistant through text and voice. Powered by Google Gemini, it provides context-aware, multilingual responses, including English and Tamil.

The application uses FastAPI for its backend, PostgreSQL for storing customer interactions, and a modern interactive frontend designed with an animated Midnight Aurora theme.

Meet **Zynova**, the application's tiny magical vampire bat mascot, who brings personality to the customer support experience through interactive animations and reactions.

**No login required.**

## ✨ Features

- **AI-powered responses:** Uses Google Gemini API to generate context-aware customer support answers.
- **Multilingual support:** Responds in the language of the customer's message, including Tamil and English.
- **Text-based chat:** Allows customers to submit questions through an interactive chat interface.
- **Voice input:** Uses the browser's Web Speech API to recognize spoken messages.
- **Text-to-speech:** Reads AI responses aloud using the browser's SpeechSynthesis API.
- **Automatic voice selection:** Selects an available speech voice based on the response language.
- **Conversation history:** Stores customer queries and AI responses in PostgreSQL.
- **Session management:** Maintains conversation context using session IDs.
- **Request tracking:** Uses request IDs to prevent duplicate processing and responses.
- **Zynova interactive mascot:** Features animated wings, eye tracking, idle movements and interactive reactions.
- **Midnight Aurora interface:** Includes a dark-themed animated background and subtle visual effects.
- **Cursor effects:** Includes interactive cursor-following particles.
- **Magical shine animation:** Displays subtle diagonal shine effects when messages are sent and AI responses are received.
- **Responsive interface:** Designed for different screen sizes.
- **Clear chat:** Allows customers to start a fresh conversation.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, FastAPI |
| ASGI Server | Uvicorn |
| AI Integration | Google Gemini API |
| Database | PostgreSQL |
| Database Connector | Psycopg 3 |
| HTML Templates | Jinja2 |
| Voice Recognition | Browser Web Speech API |
| Speech Output | SpeechSynthesis API |
| Interactive Mascot | HTML, CSS and JavaScript |
| Development Environment | Visual Studio Code |
| Version Control | Git and GitHub |

## 📁 Project Structure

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
│   ├── js/
│   │   ├── chat.js
│   │   ├── voice.js
│   │   ├── cursor-effects.js
│   │   └── zynova.js
│   │
│   ├── images/
│   │   └── zynova.png
│   │
│   └── favicon.svg
│
└── tests/
    └── test_app.py
```

## 🚀 Installation and Setup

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

Activate the environment.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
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

Configure your Gemini API and PostgreSQL credentials according to your application configuration.

```env
GEMINI_API_KEY=your_gemini_api_key
AI_MODEL=your_configured_gemini_model

DB_HOST=localhost
DB_PORT=5432
DB_NAME=beacon_support
DB_USER=your_database_user
DB_PASSWORD=your_database_password
```

**Important:** Never upload your `.env` file or expose API keys and database credentials on GitHub.

### 5. Configure PostgreSQL

Create a PostgreSQL database and configure its credentials in your `.env` file.

The application initializes the required interaction table through its database module during application startup.

### 6. Start the Application

```bash
python app.py
```

Alternatively, start the application using Uvicorn:

```bash
uvicorn app:app --reload
```

Open your browser:

```text
http://127.0.0.1:5000
```

## 🔄 Application Workflow

1. The customer opens Beacon Support without requiring an account.
2. The customer enters a message or uses the voice input feature.
3. The FastAPI backend receives the request through the REST API.
4. The backend validates the message and retrieves relevant conversation history from PostgreSQL.
5. The AI service sends the conversation context and customer query to Google Gemini.
6. Gemini generates a context-aware response in the customer's language.
7. The response is returned to the frontend and displayed in the chat interface.
8. The interaction is stored in PostgreSQL for service review.
9. Zynova reacts to the interaction through its animation system.
10. Customers can listen to AI responses using text-to-speech.

## 🎙️ Voice Support

Beacon Support provides browser-based voice interaction.

### Voice Input

- Press the Speak button.
- Allow microphone access when requested.
- Speak your question.
- The browser's Web Speech API recognizes the spoken message.
- Review the recognized text and press Send.

### Voice Output

- AI responses can be played using the browser's SpeechSynthesis API.
- English responses use an available English voice.
- Tamil responses use an available Tamil voice when supported.
- Play and Stop controls manage speech playback.

**Note:** Voice functionality depends on browser support, microphone permissions and installed speech voices. Microphone access generally requires localhost or HTTPS. Browser speech recognition may rely on external browser services.

## 🦇 Meet Zynova

Zynova is Beacon Support's interactive magical baby vampire bat mascot.

The mascot adds a playful and engaging experience to the customer support interface.

### Zynova Features

- Animated baby vampire bat appearance.
- Slim body and detailed wing design.
- Expressive purple eyes.
- Interactive eye movements and cursor tracking.
- Natural idle animations.
- Wrapped-wing resting animation.
- Double-tap wing expansion.
- Animated wing movements.
- Small magical sparkles and visual reactions.
- Interactive responses to chat activity.

Zynova is designed to make the customer support experience more expressive and enjoyable.

## 🌌 User Interface and Visual Experience

Beacon Support uses a Midnight Aurora dark interface.

### Interface Features

- Animated Aurora-inspired background.
- Dark navy and purple visual theme.
- Interactive cursor-following particles.
- Smooth chat message animations.
- Subtle diagonal shine when sending messages.
- Separate visual shine effect when receiving AI responses.
- Interactive buttons and hover effects.
- Responsive chat layout.
- Custom application favicon.

The visual effects are designed to complement the interface without significantly changing its background colours.

## 🗄️ Database

Beacon Support uses PostgreSQL to store customer interactions.

The interaction records include:

- `id`
- `session_id`
- `customer_query`
- `ai_response`
- `timestamp`
- `input_type`

The database supports conversation history, request tracking and service review.

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Displays the chat application |
| POST | `/api/chat` | Processes customer messages and returns AI responses |
| GET | `/api/logs` | Retrieves local interaction logs |

FastAPI also provides interactive API documentation when the application is running:

```text
http://127.0.0.1:5000/docs
```

## 🧪 Testing

Run the automated tests:

```bash
python -m pytest
```

The test suite checks application functionality using test configurations and mocked AI responses.

### Manual Testing Checklist

- [ ] Text-based conversations
- [ ] English responses
- [ ] Tamil responses
- [ ] Follow-up questions using conversation context
- [ ] Voice input
- [ ] Speech playback
- [ ] Microphone permission handling
- [ ] Clear chat functionality
- [ ] Zynova animations
- [ ] Zynova interactive reactions
- [ ] Cursor-following particle effects
- [ ] Send and receive shine animations
- [ ] PostgreSQL interaction logging
- [ ] Responsive mobile layout

## 🛡️ Security and Deployment Considerations

Before deploying publicly:

- Use a production-grade ASGI server.
- Enable HTTPS.
- Configure API rate limiting.
- Protect sensitive endpoints.
- Secure API keys and database credentials.
- Apply appropriate access controls to interaction logs.
- Validate and limit incoming requests.
- Review data retention and privacy requirements.
- Configure PostgreSQL securely.

## 🐛 Troubleshooting

**AI response errors**

- Check the Gemini API key.
- Verify the configured Gemini model.
- Check internet connectivity and API availability.

**Database connection errors**

- Ensure PostgreSQL is running.
- Verify database name, username, password and port.
- Check database initialization.

**Microphone not working**

- Check browser microphone permissions.
- Use a supported browser such as Chrome or Edge.
- Ensure the application runs on localhost or HTTPS.

**Tamil speech not working**

- Check whether a Tamil speech voice is available.
- Verify browser speech synthesis support.
- Check installed Windows speech voices.

**Zynova not appearing**

- Check that the mascot JavaScript file is loaded.
- Verify the image and static asset paths.
- Check the browser console for JavaScript errors.

---

## 🔗 Repository

[Beacon Support – GitHub Repository](https://github.com/anushreeraj2007-sudo/Beacon-support-ai-assistant)

**Project Name:** Beacon Support – AI Customer Support Assistant

**Mascot:** Zynova 🦇💜

**Project Category:** Artificial Intelligence / Customer Support Automation