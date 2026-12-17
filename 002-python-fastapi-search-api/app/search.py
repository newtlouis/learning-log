from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Product
from app.schemas import Hit, ProductOut, SearchPage


async def search_products(
    session: AsyncSession, text: str, limit: int, offset: int
) -> SearchPage:
    # websearch_to_tsquery accepts what people type in a search box ("oak -chair",
    # quoted phrases) and never raises on bad syntax, unlike to_tsquery.
    query = func.websearch_to_tsquery("english", text)
    matches = Product.search_vector.bool_op("@@")(query)
    # ts_rank_cd, not ts_rank: with an excluded word ("walnut -chair"), ts_rank gives
    # every match the same tiny score and the relevance order is lost.
    rank = func.ts_rank_cd(Product.search_vector, query).label("rank")

    total = await session.scalar(select(func.count()).select_from(Product).where(matches))
    rows = await session.execute(
        select(Product, rank)
        .where(matches)
        # The id breaks ties, otherwise two pages could show the same product.
        .order_by(rank.desc(), Product.id)
        .limit(limit)
        .offset(offset)
    )
    items = [
        Hit(**ProductOut.model_validate(product).model_dump(), rank=score)
        for product, score in rows
    ]
    return SearchPage(total=total or 0, items=items)
