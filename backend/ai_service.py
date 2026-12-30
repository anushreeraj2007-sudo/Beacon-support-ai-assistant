
import logging

from google import genai
from google.genai import types

import config


logger = logging.getLogger(__name__)


SYSTEM = (
    "You are a helpful, friendly customer support assistant. "
    "Answer customer questions clearly, politely, and concisely. "
    "Use simple language. "
    "You have no access to orders or customer accounts, so never invent "
    "company policies, order statuses, or account details. "
    "If a customer asks for information you cannot access, explain "
    "your limitation politely."
)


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
        # Log technical details without exposing secrets to customers
        logger.exception(
            "Gemini API request failed. Error type: %s",
            type(exc).__name__
        )

        raise AIError(
            "The AI service is unavailable. "
            "Please try again shortly."
        ) from exc
