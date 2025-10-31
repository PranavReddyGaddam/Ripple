import asyncio, json, os
from aiokafka import AIOKafkaConsumer
import asyncpg
from collections import deque, defaultdict

ENRICHED = "ripple.enriched.events"
BROKERS = "redpanda:9092"
DB_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@postgres:5432/ripple")

async def main():
    consumer = AIOKafkaConsumer(ENRICHED, bootstrap_servers=BROKERS, group_id="alerts")
    conn = await asyncpg.connect(DB_URL.replace("+asyncpg", ""))
    await consumer.start()
    try:
        window = defaultdict(lambda: deque(maxlen=60))
        async for msg in consumer:
            data = json.loads(msg.value)
            topic_id = data.get("topic_id", 1)
            window[topic_id].append(1)
            series = list(window[topic_id])
            mean = sum(series) / max(len(series), 1)
            var = sum((x - mean) ** 2 for x in series) / max(len(series), 1)
            std = var ** 0.5
            z = (1 - mean) / (std if std > 0 else 1)
            if z > 3:
                await conn.execute(
                    "INSERT INTO alerts (topic_id, level, message) VALUES ($1, $2, $3)",
                    topic_id, "warn", "Spike detected"
                )
    finally:
        await consumer.stop(); await conn.close()

if __name__ == "__main__":
    asyncio.run(main())
