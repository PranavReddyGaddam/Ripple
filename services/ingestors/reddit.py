import asyncio, json, time
from .common import get_producer

TOPIC = "ripple.raw.events"

async def main():
    producer = await get_producer()
    try:
        i = 0
        while True:
            i += 1
            payload = {"id": f"reddit-{i}", "source": "reddit", "created_at": int(time.time()), "text": "Sample reddit post", "lang": "en"}
            await producer.send_and_wait(TOPIC, json.dumps(payload).encode())
            await asyncio.sleep(2)
    finally:
        await producer.stop()

if __name__ == "__main__":
    asyncio.run(main())
