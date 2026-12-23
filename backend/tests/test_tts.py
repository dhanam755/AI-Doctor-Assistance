from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from backend.main import app
from backend.tts import TTSResult, TTSUnavailableError, chunk_text_for_tts, normalize_tts_text


def test_normalize_and_chunk_tamil_tts_text():
    cleaned = normalize_tts_text("**வணக்கம்!**   உங்களுக்கு   _சளி_  எத்தனை நாளா இருக்கு?")
    assert "**" not in cleaned
    assert "_" not in cleaned
    assert "வணக்கம்!" in cleaned

    long_text = " ".join(["வணக்கம் நண்பரே."] * 30)
    chunks = chunk_text_for_tts(long_text, max_chunk_chars=120)
    assert len(chunks) > 1
    assert all(len(c) <= 120 for c in chunks)


def test_tts_speak_endpoint_returns_audio_and_headers():
    fake_result = TTSResult(
        audio_bytes=b"\xff\xf3\x64\xc4" + b"\x00" * 64,
        content_type="audio/mpeg",
        provider="edge-neural-tts",
        voice="ta-IN-PallaviNeural",
        language="ta",
    )
    client = TestClient(app)
    with patch("backend.main.synthesize_speech", new=AsyncMock(return_value=fake_result)):
        res = client.post(
            "/tts/speak",
            json={"text": "வணக்கம்! இந்த சளி எத்தனை நாளா இருக்கு?", "language": "ta"},
        )
    assert res.status_code == 200
    assert res.headers["content-type"].startswith("audio/mpeg")
    assert res.headers["x-tts-provider"] == "edge-neural-tts"
    assert res.headers["x-tts-voice"] == "ta-IN-PallaviNeural"
    assert res.headers["x-tts-language"] == "ta"
    assert len(res.content) == len(fake_result.audio_bytes)


def test_tts_speak_endpoint_returns_503_only_when_all_providers_fail():
    client = TestClient(app)
    with patch(
        "backend.main.synthesize_speech",
        new=AsyncMock(side_effect=TTSUnavailableError("all providers failed")),
    ):
        res = client.post("/tts/speak", json={"text": "வணக்கம்", "language": "ta"})
    assert res.status_code == 503
