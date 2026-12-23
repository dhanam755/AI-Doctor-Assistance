from __future__ import annotations

import base64
import logging
import os
import re
from dataclasses import dataclass
from typing import Literal
from urllib.parse import quote

import httpx

logger = logging.getLogger("ai_doctor.tts")

LanguageCode = Literal["ta", "en"]

DEFAULT_EDGE_VOICES: dict[LanguageCode, tuple[str, ...]] = {
    "ta": ("ta-IN-PallaviNeural", "ta-IN-ValluvarNeural"),
    "en": ("en-IN-NeerjaNeural", "en-IN-PrabhatNeural"),
}

DEFAULT_GOOGLE_CLOUD_VOICES: dict[LanguageCode, tuple[str, str]] = {
    "ta": ("ta-IN", "ta-IN-Wavenet-A"),
    "en": ("en-IN", "en-IN-Wavenet-A"),
}

_MARKDOWN_RE = re.compile(r"[*_`#~>|]+")
_WHITESPACE_RE = re.compile(r"\s+")
_SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?।])\s+")


class TTSUnavailableError(RuntimeError):
    """Raised only when all configured backend TTS providers fail."""


@dataclass(frozen=True)
class TTSResult:
    audio_bytes: bytes
    content_type: str
    provider: str
    voice: str
    language: LanguageCode


def normalize_tts_text(text: str, max_chars: int = 1200) -> str:
    cleaned = _MARKDOWN_RE.sub(" ", text or "")
    cleaned = _WHITESPACE_RE.sub(" ", cleaned).strip()
    if len(cleaned) > max_chars:
        cleaned = cleaned[:max_chars].rsplit(" ", 1)[0].strip() or cleaned[:max_chars]
    return cleaned


def chunk_text_for_tts(text: str, max_chunk_chars: int = 180) -> list[str]:
    cleaned = normalize_tts_text(text)
    if not cleaned:
        return []
    if len(cleaned) <= max_chunk_chars:
        return [cleaned]

    chunks: list[str] = []
    current = ""
    for sentence in _SENTENCE_SPLIT_RE.split(cleaned):
        part = sentence.strip()
        if not part:
            continue
        if len(part) > max_chunk_chars:
            words = part.split(" ")
            for word in words:
                candidate = f"{current} {word}".strip() if current else word
                if len(candidate) <= max_chunk_chars:
                    current = candidate
                else:
                    if current:
                        chunks.append(current)
                    current = word[:max_chunk_chars]
            continue

        candidate = f"{current} {part}".strip() if current else part
        if len(candidate) <= max_chunk_chars:
            current = candidate
        else:
            if current:
                chunks.append(current)
            current = part

    if current:
        chunks.append(current)
    return chunks


async def _synthesize_google_cloud_tts(text: str, language: LanguageCode) -> TTSResult | None:
    api_key = os.getenv("GOOGLE_CLOUD_TTS_API_KEY", "").strip()
    if not api_key:
        return None

    lang_code, voice_name = DEFAULT_GOOGLE_CLOUD_VOICES[language]
    url = f"https://texttospeech.googleapis.com/v1/text:synthesize?key={quote(api_key)}"
    payload = {
        "input": {"text": text},
        "voice": {"languageCode": lang_code, "name": voice_name},
        "audioConfig": {"audioEncoding": "MP3", "speakingRate": 0.96},
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.post(url, json=payload)
        response.raise_for_status()
        data = response.json()
        audio_b64 = data.get("audioContent")
        if not audio_b64:
            return None
        audio_bytes = base64.b64decode(audio_b64)
        if not audio_bytes:
            return None
        return TTSResult(
            audio_bytes=audio_bytes,
            content_type="audio/mpeg",
            provider="google-cloud-tts",
            voice=voice_name,
            language=language,
        )


async def _synthesize_edge_tts(text: str, language: LanguageCode) -> TTSResult | None:
    try:
        import edge_tts  # type: ignore[import-not-found]
    except ImportError:
        logger.warning("edge_tts package is not installed; skipping Edge Neural TTS provider.")
        return None

    last_error: Exception | None = None
    for voice_name in DEFAULT_EDGE_VOICES[language]:
        try:
            communicate = edge_tts.Communicate(text=text, voice=voice_name, rate="-4%")
            audio_chunks: list[bytes] = []
            async for chunk in communicate.stream():
                if chunk.get("type") == "audio" and chunk.get("data"):
                    audio_chunks.append(chunk["data"])
            audio_bytes = b"".join(audio_chunks)
            if audio_bytes:
                return TTSResult(
                    audio_bytes=audio_bytes,
                    content_type="audio/mpeg",
                    provider="edge-neural-tts",
                    voice=voice_name,
                    language=language,
                )
        except Exception as exc:  # pragma: no cover - network/provider fallback
            last_error = exc
            logger.warning("Edge TTS voice %s failed: %s", voice_name, type(exc).__name__)

    if last_error:
        logger.warning("All Edge Neural TTS voices failed for %s: %s", language, type(last_error).__name__)
    return None


async def _synthesize_google_translate_tts(text: str, language: LanguageCode) -> TTSResult | None:
    chunks = chunk_text_for_tts(text, max_chunk_chars=180)
    if not chunks:
        return None

    tl = "ta" if language == "ta" else "en"
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
        ),
        "Referer": "https://translate.google.com/",
    }

    audio_parts: list[bytes] = []
    async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
        for chunk in chunks:
            url = (
                "https://translate.google.com/translate_tts"
                f"?ie=UTF-8&client=tw-ob&tl={tl}&q={quote(chunk)}"
            )
            response = await client.get(url, headers=headers)
            response.raise_for_status()
            ctype = response.headers.get("content-type", "").lower()
            if "audio" not in ctype or not response.content:
                return None
            audio_parts.append(response.content)

    audio_bytes = b"".join(audio_parts)
    if not audio_bytes:
        return None
    return TTSResult(
        audio_bytes=audio_bytes,
        content_type="audio/mpeg",
        provider="google-translate-tts",
        voice=f"{tl}-standard",
        language=language,
    )


async def synthesize_speech(text: str, language: LanguageCode) -> TTSResult:
    cleaned = normalize_tts_text(text)
    if not cleaned:
        raise ValueError("Text for speech synthesis must not be empty.")

    providers = (
        ("google-cloud-tts", _synthesize_google_cloud_tts),
        ("edge-neural-tts", _synthesize_edge_tts),
        ("google-translate-tts", _synthesize_google_translate_tts),
    )

    errors: list[str] = []
    for name, fn in providers:
        try:
            result = await fn(cleaned, language)
            if result and len(result.audio_bytes) > 0:
                return result
        except Exception as exc:
            errors.append(f"{name}:{type(exc).__name__}")
            logger.warning("TTS provider %s failed for language=%s: %s", name, language, type(exc).__name__)

    raise TTSUnavailableError(
        f"All backend TTS providers failed for language={language} ({', '.join(errors) or 'no-audio'})."
    )
