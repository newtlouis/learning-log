import asyncio
from collections.abc import Callable, Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

from app.db import database_url
from app.main import app


async def empty_tables() -> None:
    engine = create_async_engine(database_url())
    async with engine.begin() as connection:
        await connection.execute(text("TRUNCATE products RESTART IDENTITY"))
    await engine.dispose()


@pytest.fixture
def client() -> Iterator[TestClient]:
    """The real application on a real Postgres, emptied before each test."""
    asyncio.run(empty_tables())
    # Entering the context manager runs the lifespan, so the pool is created.
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def add(client: TestClient) -> Callable[..., int]:
    def add_product(name: str, description: str = "Solid wood") -> int:
        response = client.post(
            "/products",
            json={"name": name, "description": description, "price_cents": 1000},
        )
        assert response.status_code == 201
        return response.json()["id"]

    return add_product
