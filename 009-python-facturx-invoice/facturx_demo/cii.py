"""Build the Cross Industry Invoice (CII) XML that Factur-X embeds. Profile: BASIC.

The order of the elements matters: the CII schema is a strict sequence.
"""
from __future__ import annotations

from decimal import Decimal

from lxml import etree

from .invoice import Invoice, Party

NS = {
    "rsm": "urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100",
    "ram": "urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100",
    "udt": "urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100",
}
GUIDELINE_BASIC = "urn:factur-x.eu:1p0:basic"
PROFILE_NAME = "BASIC"
FILENAME = "factur-x.xml"


def _q(prefix: str, tag: str) -> str:
    return f"{{{NS[prefix]}}}{tag}"


def _add(parent: etree._Element, path: str, text: str | None = None, **attrs: str) -> etree._Element:
    """Create nested elements from 'ram:A/ram:B' and return the last one."""
    node = parent
    for step in path.split("/"):
        prefix, tag = step.split(":")
        node = etree.SubElement(node, _q(prefix, tag))
    if text is not None:
        node.text = text
    for key, value in attrs.items():
        node.set(key, value)
    return node


def _amount(value: Decimal) -> str:
    return f"{value:.2f}"


def _party(parent: etree._Element, tag: str, party: Party) -> None:
    node = _add(parent, f"ram:{tag}")
    _add(node, "ram:Name", party.name)
    address = _add(node, "ram:PostalTradeAddress")
    _add(address, "ram:PostcodeCode", party.postcode)
    _add(address, "ram:LineOne", party.street)
    _add(address, "ram:CityName", party.city)
    _add(address, "ram:CountryID", party.country)
    if party.vat_id:
        _add(node, "ram:SpecifiedTaxRegistration/ram:ID", party.vat_id, schemeID="VA")


def build_cii(invoice: Invoice) -> bytes:
    root = etree.Element(_q("rsm", "CrossIndustryInvoice"), nsmap=NS)

    _add(root, "rsm:ExchangedDocumentContext/ram:GuidelineSpecifiedDocumentContextParameter/ram:ID", GUIDELINE_BASIC)

    document = _add(root, "rsm:ExchangedDocument")
    _add(document, "ram:ID", invoice.number)
    _add(document, "ram:TypeCode", "380")  # 380 = commercial invoice
    _add(document, "ram:IssueDateTime/udt:DateTimeString", invoice.issue_date.strftime("%Y%m%d"), format="102")

    trade = _add(root, "rsm:SupplyChainTradeTransaction")

    for number, line in enumerate(invoice.lines, start=1):
        item = _add(trade, "ram:IncludedSupplyChainTradeLineItem")
        _add(item, "ram:AssociatedDocumentLineDocument/ram:LineID", str(number))
        _add(item, "ram:SpecifiedTradeProduct/ram:Name", line.label)
        _add(item, "ram:SpecifiedLineTradeAgreement/ram:NetPriceProductTradePrice/ram:ChargeAmount", _amount(line.unit_price))
        _add(item, "ram:SpecifiedLineTradeDelivery/ram:BilledQuantity", f"{line.quantity:f}", unitCode="C62")
        settlement = _add(item, "ram:SpecifiedLineTradeSettlement")
        tax = _add(settlement, "ram:ApplicableTradeTax")
        _add(tax, "ram:TypeCode", "VAT")
        _add(tax, "ram:CategoryCode", "S")  # S = standard rate
        _add(tax, "ram:RateApplicablePercent", _amount(line.vat_rate))
        _add(settlement, "ram:SpecifiedTradeSettlementLineMonetarySummation/ram:LineTotalAmount", _amount(line.net))

    agreement = _add(trade, "ram:ApplicableHeaderTradeAgreement")
    _party(agreement, "SellerTradeParty", invoice.seller)
    _party(agreement, "BuyerTradeParty", invoice.buyer)

    _add(trade, "ram:ApplicableHeaderTradeDelivery")

    settlement = _add(trade, "ram:ApplicableHeaderTradeSettlement")
    _add(settlement, "ram:InvoiceCurrencyCode", invoice.currency)
    for rate, (base, vat) in invoice.vat_breakdown().items():
        tax = _add(settlement, "ram:ApplicableTradeTax")
        _add(tax, "ram:CalculatedAmount", _amount(vat))
        _add(tax, "ram:TypeCode", "VAT")
        _add(tax, "ram:BasisAmount", _amount(base))
        _add(tax, "ram:CategoryCode", "S")
        _add(tax, "ram:RateApplicablePercent", _amount(rate))

    totals = _add(settlement, "ram:SpecifiedTradeSettlementHeaderMonetarySummation")
    _add(totals, "ram:LineTotalAmount", _amount(invoice.total_net))
    _add(totals, "ram:TaxBasisTotalAmount", _amount(invoice.total_net))
    _add(totals, "ram:TaxTotalAmount", _amount(invoice.total_vat), currencyID=invoice.currency)
    _add(totals, "ram:GrandTotalAmount", _amount(invoice.total_gross))
    _add(totals, "ram:DuePayableAmount", _amount(invoice.total_gross))

    return etree.tostring(root, xml_declaration=True, encoding="UTF-8", pretty_print=True)
