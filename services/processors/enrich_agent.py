import asyncio, json
from aiokafka import AIOKafkaConsumer, AIOKafkaProducer
import langid
from transformers import pipeline

RAW = "ripple.raw.events"
ENRICHED = "ripple.enriched.events"
BROKERS = "redpanda:9092"

async def main():
    consumer = AIOKafkaConsumer(RAW, bootstrap_servers=BROKERS, group_id="enrich")
    producer = AIOKafkaProducer(bootstrap_servers=BROKERS)
    await consumer.start(); await producer.start()
    try:
        # Ripple Update: initialize sentiment model (fallback to neutral if fails)
        try:
            sentiment_pipe = pipeline("sentiment-analysis", model="cardiffnlp/twitter-roberta-base-sentiment-latest")
        except Exception:
            sentiment_pipe = None
        async for msg in consumer:
            data = json.loads(msg.value)
            lang, _ = langid.classify(data.get("text", ""))
            data["lang"] = lang
            if lang != "en":
                continue  # pass only English for now
            score = 0.0
            if sentiment_pipe is not None:
                try:
                    pred = sentiment_pipe(data.get("text", ""), truncation=True)[0]
                    # map labels to [-1, 1]
                    label = pred.get("label", "neutral").lower()
                    conf = float(pred.get("score", 0))
                    score = conf if "positive" in label else (-conf if "negative" in label else 0.0)
                except Exception:
                    score = 0.0
            data["sentiment"] = score
            await producer.send_and_wait(ENRICHED, json.dumps(data).encode())
    finally:
        await consumer.stop(); await producer.stop()

if __name__ == "__main__":
    asyncio.run(main())
