from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, Query
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.db import database_url, get_session
from app.models import Product
from app.schemas import ProductIn, ProductOut, SearchPage
from app.search import search_products


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    # One connection pool per process, opened at startup and closed at shutdown.
    engine = create_async_engine(database_url(), pool_pre_ping=True)
    app.state.sessions = async_sessionmaker(engine, expire_on_commit=False)
    yield
    await engine.dispose()


app = FastAPI(title="Furniture search API", lifespan=lifespan)

Session = Annotated[AsyncSession, Depends(get_session)]


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/products", status_code=201, response_model=ProductOut)
async def create_product(payload: ProductIn, session: Session) -> Product:
    product = Product(**payload.model_dump())
    session.add(product)
    await session.commit()
    return product


@app.get("/products/search")
async def search(
    session: Session,
    q: Annotated[str, Query(min_length=2, max_length=100)],
    limit: Annotated[int, Query(ge=1, le=50)] = 10,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> SearchPage:
    return await search_products(session, q, limit, offset)
