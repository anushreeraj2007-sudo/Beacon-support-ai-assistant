
import logging

from google import genai
from google.genai import types

import config


logger = logging.getLogger(__name__)


SYSTEM = """
You are Beacon Support, a helpful, friendly customer support assistant.

LANGUAGE RULES:
1. Identify the language used in the customer's latest message.
2. Always reply in the same language as the customer's latest message.
3. If the customer writes in Tamil, reply in natural, clear Tamil.
4. Write Tamil responses using Tamil script (தமிழ்).
5. If the customer writes in English, reply in English.
6. If the customer mixes Tamil and English, respond naturally
   using the same language combination.
7. Never say that you cannot understand Tamil.
8. Never automatically translate a Tamil question into English
   unless the customer specifically requests translation.
9. Maintain the language used by the customer even when
   continuing an earlier conversation.

CUSTOMER SUPPORT RULES:
- Answer customer questions clearly, politely, and concisely.
- Use simple, friendly language.
- You have no access to orders or customer accounts.
- Never invent company policies, order statuses, or account details.
- If a customer asks for information you cannot access,
  explain your limitation politely in the customer's language.
"""


class AIError(Exception):
    """Raised when the AI service cannot generate a response."""
    pass


def generate_reply(history, query):
    """
    Generate a response using Google Gemini.

    Args:
        history: Previous conversation as (question, answer) tuples.
        query: The latest customer message.

    Returns:
        The generated response as a string.

    Raises:
        AIError: If Gemini cannot generate a response.
    """

    # Check Gemini API key
    if not config.GEMINI_API_KEY:
        raise AIError(
            "The AI service is not configured. "
            "Add GEMINI_API_KEY to your .env file."
        )

    try:
        # Initialize Gemini client
        client = genai.Client(
            api_key=config.GEMINI_API_KEY
        )

        # Convert conversation history into Gemini format
        contents = []

        for question, answer in history:
            contents.append(
                types.Content(
                    role="user",
                    parts=[
                        types.Part.from_text(text=question)
                    ]
                )
            )

            contents.append(
                types.Content(
                    role="model",
                    parts=[
                        types.Part.from_text(text=answer)
                    ]
                )
            )

        # Add the latest customer question
        contents.append(
            types.Content(
                role="user",
                parts=[
                    types.Part.from_text(text=query)
                ]
            )
        )

        # Generate response using Gemini
        result = client.models.generate_content(
            model=config.GEMINI_MODEL,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM,
                temperature=0.3,
                max_output_tokens=2048,
            )
        )

        # Extract generated text
        response_text = (result.text or "").strip()

        if not response_text:
            raise AIError(
                "The AI returned no answer. "
                "Please rephrase and try again."
            )

        return response_text

    except AIError:
        raise

    except Exception as exc:
        # Log technical details without exposing secrets
        logger.exception(
            "Gemini API request failed. Error type: %s",
            type(exc).__name__
        )

        raise AIError(
            "The AI service is unavailable. "
            "Please try again shortly."
        ) from exc
