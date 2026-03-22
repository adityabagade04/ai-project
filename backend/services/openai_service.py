import os
import json
import anthropic
from dotenv import load_dotenv
from agent.prompts import SYSTEM_PROMPT

load_dotenv()

client = anthropic.AsyncAnthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))


async def get_next_agent_response(
    messages: list,
    medical_context: dict | None = None,
    user_profile: dict | None = None,
) -> dict:
    """Use the triage system prompt."""
    return await get_agent_response_with_prompt(
        SYSTEM_PROMPT, messages, medical_context=medical_context, user_profile=user_profile
    )


def _convert_to_anthropic_messages(messages: list) -> list:
    """Convert internal message format to Anthropic format. Anthropic requires at least one user message."""
    if not messages:
        return [{"role": "user", "content": "Begin the medical triage. Ask your first question."}]
    out = []
    for m in messages:
        role = m["role"]
        content = m["content"]
        # Anthropic alternates user/assistant; skip consecutive same-role
        if out and out[-1]["role"] == role:
            continue
        if role == "user":
            out.append({"role": "user", "content": content})
        elif role == "assistant":
            out.append({"role": "assistant", "content": content})
    return out if out else [{"role": "user", "content": "Continue the triage. Ask your next question."}]


def _build_system_prompt(
    base: str,
    medical_context: dict | None = None,
    user_profile: dict | None = None,
) -> str:
    """Prepend patient info and medical context to system prompt if present."""
    parts = [base]

    if user_profile:
        lines = ["REGISTERED PATIENT PROFILE (already provided at registration — do NOT ask for these):"]
        if user_profile.get("name"):
            lines.append(f"- Name: {user_profile['name']}")
        if user_profile.get("date_of_birth"):
            lines.append(f"- Date of birth: {user_profile['date_of_birth']}")
        if user_profile.get("height"):
            lines.append(f"- Height: {user_profile['height']}")
        if user_profile.get("weight"):
            lines.append(f"- Weight: {user_profile['weight']}")
        if user_profile.get("gender"):
            lines.append(f"- Gender: {user_profile['gender']}")
        if user_profile.get("blood_type"):
            lines.append(f"- Blood type: {user_profile['blood_type']}")
        if user_profile.get("allergies"):
            lines.append(f"- Allergies: {user_profile['allergies']}")
        lines.append("Skip ALL questions about name, age, DOB, height, weight, gender, blood type, allergies. Start with main symptom.")
        parts.append("\n\n---\n\n" + "\n".join(lines))

    if medical_context:
        ctx_parts = []
        if medical_context.get("text"):
            ctx_parts.append(medical_context["text"])
        if medical_context.get("extracted_from_files"):
            ctx_parts.append(f"Extracted from uploaded documents:\n{medical_context['extracted_from_files']}")
        if ctx_parts:
            context_block = "\n\n".join(ctx_parts)
            parts.append(
                f"\n\n---\n\nPATIENT-PROVIDED MEDICAL CONTEXT (use to inform your questions and assessment):\n{context_block}"
            )

    return "\n".join(parts) if len(parts) > 1 else base


async def get_agent_response_with_prompt(
    system_prompt: str,
    messages: list,
    medical_context: dict | None = None,
    user_profile: dict | None = None,
) -> dict:
    """Send conversation history to Claude and return a parsed JSON dict."""
    full_prompt = _build_system_prompt(system_prompt, medical_context=medical_context, user_profile=user_profile)
    anthropic_messages = _convert_to_anthropic_messages(messages)
    response = await client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=1024,
        system=full_prompt,
        messages=anthropic_messages,
        temperature=0.4,
    )

    # Get text from content blocks (may include thinking blocks for some models)
    text_blocks = [b for b in response.content if hasattr(b, "text")]
    content = (text_blocks[0].text if text_blocks else "").strip()
    # Strip markdown code fences if present (safety net)
    if content.startswith("```"):
        content = content.split("```")[1]
        if content.startswith("json"):
            content = content[4:]
    return json.loads(content)
