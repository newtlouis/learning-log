"""A fixed sample invoice, used by the command line and the tests."""
from datetime import date
from decimal import Decimal

from .invoice import Invoice, Line, Party

SELLER = Party("Atelier Roche SARL", "12 rue des Carriers", "67000", "Strasbourg", "FR", "FR12345678901")
BUYER = Party("Hotel Les Vosges", "3 place du Marche", "68000", "Colmar", "FR", "FR98765432109")


def sample_invoice() -> Invoice:
    return Invoice(
        number="F-2027-0001",
        issue_date=date(2027, 1, 2),
        seller=SELLER,
        buyer=BUYER,
        lines=(
            Line("Sculpted rock coffee table", Decimal("2"), Decimal("1450.00"), Decimal("20")),
            Line("Delivery and installation", Decimal("1"), Decimal("180.00"), Decimal("20")),
            Line("Care kit (book rate sample)", Decimal("3"), Decimal("12.33"), Decimal("5.5")),
        ),
    )
