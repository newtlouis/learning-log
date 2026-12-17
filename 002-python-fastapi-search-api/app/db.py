import os
from collections.abc import AsyncIterator

from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession


def database_url() -> str:
    return os.environ["DATABASE_URL"]


async def get_session(request: Request) -> AsyncIterator[AsyncSession]:
    """One session per request, closed when the response is sent."""
    async with request.app.state.sessions() as session:
        yield session
