from sqlalchemy import Computed
from sqlalchemy.dialects.postgresql import TSVECTOR
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    description: Mapped[str]
    price_cents: Mapped[int]
    # The real definition lives in db/init.sql. Computed() tells SQLAlchemy never to
    # write this column, and deferred=True not to load it with every product.
    search_vector: Mapped[str] = mapped_column(TSVECTOR, Computed(""), deferred=True)
