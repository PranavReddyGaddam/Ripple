import asyncio, json, time
from .common import get_producer

TOPIC = "ripple.raw.events"

async def main():
    producer = await get_producer()
    try:
        i = 0
        while True:
            i += 1
            payload = {"id": f"tweet-{i}", "source": "twitter", "created_at": int(time.time()), "text": "Tweet text here", "lang": "en"}
            await producer.send_and_wait(TOPIC, json.dumps(payload).encode())
            await asyncio.sleep(1)
    finally:
        await producer.stop()

if __name__ == "__main__":
    asyncio.run(main())
