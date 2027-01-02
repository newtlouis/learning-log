from decimal import Decimal

import pytest

from facturx_demo.invoice import Invoice, Line
from facturx_demo.sample import BUYER, SELLER, sample_invoice


def test_line_net_is_rounded_half_up_to_the_cent():
    assert Line("x", Decimal("3"), Decimal("12.335"), Decimal("20")).net == Decimal("37.01")


def test_vat_is_computed_per_rate_on_the_summed_base():
    invoice = sample_invoice()
    breakdown = invoice.vat_breakdown()
    assert breakdown[Decimal("20")] == (Decimal("3080.00"), Decimal("616.00"))
    assert breakdown[Decimal("5.5")] == (Decimal("36.99"), Decimal("2.03"))


def test_totals_add_up():
    invoice = sample_invoice()
    assert invoice.total_net == Decimal("3116.99")
    assert invoice.total_vat == Decimal("618.03")
    assert invoice.total_gross == invoice.total_net + invoice.total_vat == Decimal("3735.02")


def test_vat_per_rate_differs_from_vat_per_line_when_cents_round():
    # Three lines of 0.12 at 20 %: VAT per line is 0.024, rounded to 0.02, so 0.06 in total.
    # VAT on the summed base is 0.36 x 20 % = 0.072, rounded to 0.07. We follow the rate-level rule.
    lines = tuple(Line("x", Decimal("1"), Decimal("0.12"), Decimal("20")) for _ in range(3))
    invoice = Invoice("F-1", sample_invoice().issue_date, SELLER, BUYER, lines)
    assert invoice.total_vat == Decimal("0.07")


def test_an_invoice_needs_lines_and_positive_quantities():
    with pytest.raises(ValueError):
        Invoice("F-1", sample_invoice().issue_date, SELLER, BUYER, ())
    with pytest.raises(ValueError):
        Invoice("F-1", sample_invoice().issue_date, SELLER, BUYER, (Line("x", Decimal("0"), Decimal("1"), Decimal("20")),))
