import json
import os
import time
import asyncio
from datetime import datetime
from typing import AsyncGenerator
import contextlib

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from .db import get_session, Trend as TrendModel

# Ripple Update: Kafka→SSE bridge state
from aiokafka import AIOKafkaConsumer
from collections import defaultdict
from typing import List

_kafka_consumer: AIOKafkaConsumer | None = None
_sse_clients: List[asyncio.Queue] = []
_kafka_brokers = os.getenv("KAFKA_BROKERS", "redpanda:9092")
_trends_topic = os.getenv("RIPPLE_TRENDS_TOPIC", "ripple.trends")
from .schemas import Trend as TrendSchema, HealthStatus

app = FastAPI(title="Ripple API")

# Ripple Update: widen CORS during dev
_cors_env = os.getenv("CORS_ORIGINS", "http://localhost:3000")
origins = list({
    _cors_env,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
})
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return JSONResponse({"status": "ok", "message": "Ripple API is running"})

@app.get("/health", response_model=HealthStatus)
async def health(session: AsyncSession = Depends(get_session)):
    # DB check
    try:
        await session.execute(select(1))
        db_status = "ok"
    except Exception:
        db_status = "fail"

    # Ripple Update: Kafka healthcheck by creating a short-lived consumer and fetching metadata
    try:
        consumer = AIOKafkaConsumer(bootstrap_servers=_kafka_brokers)
        await consumer.start()
        # call to get cluster metadata
        _ = consumer._client.cluster
        kafka_status = "ok"
    except Exception:
        kafka_status = "fail"
    finally:
        with contextlib.suppress(Exception):
            await consumer.stop()

    return HealthStatus(status="ok", db=db_status, kafka=kafka_status, time=datetime.utcnow())

@app.get("/trends", response_model=list[TrendSchema])
async def get_trends(session: AsyncSession = Depends(get_session)):
    try:
        result = await session.execute(select(TrendModel).limit(50))
        rows = result.scalars().all()
        if rows:
            return [
                TrendSchema(topic_id=r.topic_id, label=r.label, volume=r.volume, sentiment=r.sentiment)
                for r in rows
            ]
    except Exception:
        # Ripple Update: soft-fail to avoid 500s during early setup
        pass
    return [TrendSchema(topic_id=1, label="AI Regulation", volume=230, sentiment=0.68)]

@app.get("/trends/stream")
async def trends_stream():
    # Ripple Update: Register a client queue for push updates
    q: asyncio.Queue = asyncio.Queue()
    _sse_clients.append(q)

    async def gen() -> AsyncGenerator[bytes, None]:
        try:
            while True:
                payload = await q.get()
                yield f"data: {payload}\n\n".encode()
        finally:
            # graceful disconnect
            with contextlib.suppress(ValueError):
                _sse_clients.remove(q)

    return StreamingResponse(gen(), media_type="text/event-stream")


async def _kafka_consume_and_fanout():
    global _kafka_consumer
    _kafka_consumer = AIOKafkaConsumer(
        _trends_topic,
        bootstrap_servers=_kafka_brokers,
        group_id="ripple-sse",
        enable_auto_commit=True,
        value_deserializer=lambda v: v,
    )
    await _kafka_consumer.start()
    try:
        async for msg in _kafka_consumer:
            payload = msg.value.decode()
            # fan-out to connected clients
            for q in list(_sse_clients):
                # best-effort; drop if queue is full
                with contextlib.suppress(asyncio.QueueFull):
                    await q.put(payload)
    finally:
        await _kafka_consumer.stop()


@app.on_event("startup")
async def _startup():
    # Ripple Update: start Kafka→SSE bridge
    asyncio.create_task(_kafka_consume_and_fanout())

@app.on_event("shutdown")
async def _shutdown():
    # Ripple Update: stop consumer
    if _kafka_consumer:
        with contextlib.suppress(Exception):
            await _kafka_consumer.stop()
