from openai import OpenAI
from app.config import get_settings

settings = get_settings()
_client = OpenAI(api_key=settings.openai_api_key, base_url=settings.openai_base_url)


def generate_reply(messages: list[dict]) -> str:
    """messages: [{"role": "user"/"system"/"assistant", "content": "..."}]"""
    response = _client.chat.completions.create(
        model=settings.llm_model,
        messages=messages,
    )
    return response.choices[0].message.content
