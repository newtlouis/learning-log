from io import BytesIO

from lxml import etree
from pypdf import PdfReader

from facturx_demo.cii import FILENAME, NS, build_cii
from facturx_demo.pdf import build_facturx
from facturx_demo.sample import sample_invoice


def reader():
    return PdfReader(BytesIO(build_facturx(sample_invoice())))


def test_it_is_still_a_readable_one_page_pdf_with_the_invoice_text():
    pdf = reader()
    assert len(pdf.pages) == 1
    page_text = pdf.pages[0].extract_text()
    assert "Invoice F-2027-0001" in page_text
    assert "3735.02 EUR" in page_text


def test_the_xml_comes_back_byte_for_byte():
    pdf = reader()
    assert list(pdf.attachments) == [FILENAME]
    assert pdf.attachments[FILENAME][0] == build_cii(sample_invoice())


def test_the_attachment_is_declared_as_an_associated_file():
    root = reader().trailer["/Root"]
    filespec = root["/AF"][0].get_object()
    assert filespec["/AFRelationship"] == "/Alternative"
    assert filespec["/F"] == FILENAME
    assert filespec["/EF"]["/F"].get_object()["/Subtype"] == "/text#2Fxml"


def test_xmp_metadata_names_the_profile():
    xmp = reader().trailer["/Root"]["/Metadata"].get_object().get_data().decode("utf-8")
    assert "<fx:ConformanceLevel>BASIC</fx:ConformanceLevel>" in xmp
    assert f"<fx:DocumentFileName>{FILENAME}</fx:DocumentFileName>" in xmp
    etree.fromstring(xmp.split("?>", 1)[1].rsplit("<?xpacket", 1)[0].encode("utf-8"))  # well-formed XML


def test_the_figures_in_the_pdf_match_the_figures_in_the_xml():
    pdf = reader()
    xml = etree.fromstring(pdf.attachments[FILENAME][0])
    due = xml.xpath("//ram:DuePayableAmount/text()", namespaces=NS)[0]
    assert f"{due} EUR" in pdf.pages[0].extract_text()
