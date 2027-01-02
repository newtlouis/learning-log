"""Render the human-readable PDF, then attach the XML to it the Factur-X way."""
from __future__ import annotations

from io import BytesIO

from pypdf import PdfReader, PdfWriter
from pypdf.generic import (
    ArrayObject,
    DecodedStreamObject,
    DictionaryObject,
    NameObject,
    TextStringObject,
)
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

from .cii import FILENAME, PROFILE_NAME, build_cii
from .invoice import Invoice


def render_pdf(invoice: Invoice) -> bytes:
    """The visual part. A person reads this; a program reads the XML."""
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    y = height - 60

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(50, y, f"Invoice {invoice.number}")
    pdf.setFont("Helvetica", 10)
    y -= 20
    pdf.drawString(50, y, f"Date: {invoice.issue_date.isoformat()}")

    y -= 40
    pdf.drawString(50, y, f"From: {invoice.seller.name}, {invoice.seller.city}")
    y -= 15
    pdf.drawString(50, y, f"To: {invoice.buyer.name}, {invoice.buyer.city}")

    y -= 40
    pdf.setFont("Helvetica-Bold", 10)
    for x, title in ((50, "Description"), (300, "Qty"), (350, "Unit price"), (440, "VAT %"), (490, "Net")):
        pdf.drawString(x, y, title)
    pdf.setFont("Helvetica", 10)
    for line in invoice.lines:
        y -= 16
        pdf.drawString(50, y, line.label)
        pdf.drawString(300, y, f"{line.quantity:f}")
        pdf.drawString(350, y, f"{line.unit_price:.2f}")
        pdf.drawString(440, y, f"{line.vat_rate:f}")
        pdf.drawString(490, y, f"{line.net:.2f}")

    y -= 30
    for label, value in (
        ("Total net", invoice.total_net),
        ("VAT", invoice.total_vat),
        ("Total to pay", invoice.total_gross),
    ):
        pdf.drawString(350, y, label)
        pdf.drawString(490, y, f"{value:.2f} {invoice.currency}")
        y -= 16

    pdf.save()
    return buffer.getvalue()


def _xmp(invoice: Invoice) -> bytes:
    """XMP metadata: tells a reader that this PDF carries a Factur-X invoice."""
    return f"""<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/">
   <pdfaid:part>3</pdfaid:part>
   <pdfaid:conformance>B</pdfaid:conformance>
  </rdf:Description>
  <rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">
   <dc:title><rdf:Alt><rdf:li xml:lang="x-default">Invoice {invoice.number}</rdf:li></rdf:Alt></dc:title>
  </rdf:Description>
  <rdf:Description rdf:about="" xmlns:fx="urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#">
   <fx:DocumentType>INVOICE</fx:DocumentType>
   <fx:DocumentFileName>{FILENAME}</fx:DocumentFileName>
   <fx:Version>1.0</fx:Version>
   <fx:ConformanceLevel>{PROFILE_NAME}</fx:ConformanceLevel>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>""".encode("utf-8")


def attach_xml(pdf_bytes: bytes, xml: bytes, invoice: Invoice) -> bytes:
    writer = PdfWriter(clone_from=PdfReader(BytesIO(pdf_bytes)))

    stream = DecodedStreamObject()
    stream.set_data(xml)
    stream.update({
        NameObject("/Type"): NameObject("/EmbeddedFile"),
        NameObject("/Subtype"): NameObject("/text#2Fxml"),
    })
    stream_ref = writer._add_object(stream)

    filespec = DictionaryObject({
        NameObject("/Type"): NameObject("/Filespec"),
        NameObject("/F"): TextStringObject(FILENAME),
        NameObject("/UF"): TextStringObject(FILENAME),
        NameObject("/Desc"): TextStringObject("Factur-X invoice"),
        # Alternative: the XML is another representation of what the PDF shows.
        NameObject("/AFRelationship"): NameObject("/Alternative"),
        NameObject("/EF"): DictionaryObject({NameObject("/F"): stream_ref, NameObject("/UF"): stream_ref}),
    })
    filespec_ref = writer._add_object(filespec)

    root = writer._root_object
    root[NameObject("/AF")] = ArrayObject([filespec_ref])
    root[NameObject("/Names")] = DictionaryObject({
        NameObject("/EmbeddedFiles"): DictionaryObject({
            NameObject("/Names"): ArrayObject([TextStringObject(FILENAME), filespec_ref]),
        })
    })

    metadata = DecodedStreamObject()
    metadata.set_data(_xmp(invoice))
    metadata.update({
        NameObject("/Type"): NameObject("/Metadata"),
        NameObject("/Subtype"): NameObject("/XML"),
    })
    root[NameObject("/Metadata")] = writer._add_object(metadata)

    out = BytesIO()
    writer.write(out)
    return out.getvalue()


def build_facturx(invoice: Invoice) -> bytes:
    return attach_xml(render_pdf(invoice), build_cii(invoice), invoice)
