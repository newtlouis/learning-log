from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class ProductIn(BaseModel):
    """What a client may send. Unknown fields are rejected."""

    model_config = ConfigDict(extra="forbid")

    name: Annotated[Text, Field(max_length=120)]
    description: Annotated[Text, Field(max_length=2000)]
    price_cents: int = Field(gt=0, le=10_000_000, strict=True)


class ProductOut(BaseModel):
    """What the API returns, built straight from the ORM object."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str
    price_cents: int


class Hit(ProductOut):
    rank: float


class SearchPage(BaseModel):
    total: int
    items: list[Hit]
