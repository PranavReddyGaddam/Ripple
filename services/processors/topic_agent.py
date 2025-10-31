import asyncio, json, os
from aiokafka import AIOKafkaConsumer, AIOKafkaProducer
import asyncpg

ENRICHED = "ripple.enriched.events"
BROKERS = "redpanda:9092"
DB_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@postgres:5432/ripple")

KEYWORDS = {
    1: ["ai", "openai", "regulation"],
    2: ["crypto", "bitcoin", "eth"],
}

async def classify_topic(text: str) -> int:
    lower = text.lower()
    for topic_id, words in KEYWORDS.items():
        if any(w in lower for w in words):
            return topic_id
    return 999

async def main():
    consumer = AIOKafkaConsumer(ENRICHED, bootstrap_servers=BROKERS, group_id="topic")
    producer = AIOKafkaProducer(bootstrap_servers=BROKERS)
    conn = await asyncpg.connect(DB_URL.replace("+asyncpg", ""))
    await consumer.start(); await producer.start()
    try:
        async for msg in consumer:
            data = json.loads(msg.value)
            topic_id = await classify_topic(data.get("text", ""))
            label = "AI Regulation" if topic_id == 1 else ("Crypto" if topic_id == 2 else "Other")
            await conn.execute(
                """
                INSERT INTO trends (topic_id, label, volume, sentiment)
                VALUES ($1, $2, 1, COALESCE($3,0))
                ON CONFLICT (topic_id)
                DO UPDATE SET volume = trends.volume + 1, sentiment = $3
                """,
                topic_id, label, data.get("sentiment", 0.0)
            )
            # Ripple Update: also publish a compact trend update to Kafka for SSE bridge
            update = [{"topic_id": topic_id, "label": label, "volume": 1, "sentiment": data.get("sentiment", 0.0)}]
            await producer.send_and_wait("ripple.trends", json.dumps(update).encode())
    finally:
        await consumer.stop(); await producer.stop(); await conn.close()

if __name__ == "__main__":
    asyncio.run(main())
