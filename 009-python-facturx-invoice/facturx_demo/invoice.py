"""The invoice model. Money is Decimal, never float, and rounded once per line."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from decimal import Decimal, ROUND_HALF_UP

CENT = Decimal("0.01")


def money(value: Decimal) -> Decimal:
    return value.quantize(CENT, rounding=ROUND_HALF_UP)


@dataclass(frozen=True)
class Party:
    name: str
    street: str
    postcode: str
    city: str
    country: str = "FR"
    vat_id: str | None = None


@dataclass(frozen=True)
class Line:
    label: str
    quantity: Decimal
    unit_price: Decimal
    vat_rate: Decimal  # 20 means 20 %

    @property
    def net(self) -> Decimal:
        return money(self.quantity * self.unit_price)


@dataclass(frozen=True)
class Invoice:
    number: str
    issue_date: date
    seller: Party
    buyer: Party
    lines: tuple[Line, ...]
    currency: str = "EUR"

    def __post_init__(self) -> None:
        if not self.lines:
            raise ValueError("an invoice needs at least one line")
        if any(line.quantity <= 0 for line in self.lines):
            raise ValueError("quantities must be positive")

    def vat_breakdown(self) -> dict[Decimal, tuple[Decimal, Decimal]]:
        """Per VAT rate: (taxable base, VAT amount). VAT is rounded per rate, not per line."""
        bases: dict[Decimal, Decimal] = {}
        for line in self.lines:
            bases[line.vat_rate] = bases.get(line.vat_rate, Decimal("0")) + line.net
        return {rate: (base, money(base * rate / 100)) for rate, base in sorted(bases.items())}

    @property
    def total_net(self) -> Decimal:
        return sum((line.net for line in self.lines), Decimal("0"))

    @property
    def total_vat(self) -> Decimal:
        return sum((vat for _, vat in self.vat_breakdown().values()), Decimal("0"))

    @property
    def total_gross(self) -> Decimal:
        return self.total_net + self.total_vat
