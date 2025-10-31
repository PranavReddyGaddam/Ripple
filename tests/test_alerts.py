from services.processors.topic_agent import classify_topic

def test_classify_ai_topic():
    assert 1 == (awaitable_classify("AI regulation discussion"))

# helper to call async function in sync test
import asyncio

def awaitable_classify(text: str) -> int:
    return asyncio.get_event_loop().run_until_complete(classify_topic(text))
