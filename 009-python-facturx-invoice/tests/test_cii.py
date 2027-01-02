from lxml import etree

from facturx_demo.cii import GUIDELINE_BASIC, NS, build_cii
from facturx_demo.sample import sample_invoice


def parse():
    return etree.fromstring(build_cii(sample_invoice()))


def text(root, path):
    return root.xpath(path, namespaces=NS)[0].text


def test_declares_the_basic_profile():
    root = parse()
    assert text(root, "//ram:GuidelineSpecifiedDocumentContextParameter/ram:ID") == GUIDELINE_BASIC


def test_header_fields():
    root = parse()
    assert text(root, "//rsm:ExchangedDocument/ram:ID") == "F-2027-0001"
    assert text(root, "//rsm:ExchangedDocument/ram:TypeCode") == "380"
    date = root.xpath("//ram:IssueDateTime/udt:DateTimeString", namespaces=NS)[0]
    assert date.text == "20270102" and date.get("format") == "102"


def test_one_line_item_per_invoice_line_with_numbers():
    root = parse()
    ids = root.xpath("//ram:IncludedSupplyChainTradeLineItem/ram:AssociatedDocumentLineDocument/ram:LineID/text()", namespaces=NS)
    assert ids == ["1", "2", "3"]


def test_one_vat_block_per_rate():
    root = parse()
    blocks = root.xpath("//ram:ApplicableHeaderTradeSettlement/ram:ApplicableTradeTax", namespaces=NS)
    assert [b.findtext("ram:RateApplicablePercent", namespaces=NS) for b in blocks] == ["5.50", "20.00"]
    assert [b.findtext("ram:CalculatedAmount", namespaces=NS) for b in blocks] == ["2.03", "616.00"]


def test_monetary_summation_matches_the_model():
    root = parse()
    assert text(root, "//ram:TaxBasisTotalAmount") == "3116.99"
    assert text(root, "//ram:TaxTotalAmount") == "618.03"
    assert text(root, "//ram:GrandTotalAmount") == "3735.02"
    assert text(root, "//ram:DuePayableAmount") == "3735.02"
    assert root.xpath("//ram:TaxTotalAmount", namespaces=NS)[0].get("currencyID") == "EUR"


def test_totals_sum_the_line_totals():
    root = parse()
    lines = root.xpath("//ram:SpecifiedTradeSettlementLineMonetarySummation/ram:LineTotalAmount/text()", namespaces=NS)
    assert sum(float(v) for v in lines) == float(text(root, "//ram:SpecifiedTradeSettlementHeaderMonetarySummation/ram:LineTotalAmount"))


def test_special_characters_are_escaped():
    from dataclasses import replace
    from decimal import Decimal
    from facturx_demo.invoice import Line

    invoice = replace(sample_invoice(), lines=(Line("Table <A> & B", Decimal("1"), Decimal("10"), Decimal("20")),))
    root = etree.fromstring(build_cii(invoice))
    assert text(root, "//ram:SpecifiedTradeProduct/ram:Name") == "Table <A> & B"
