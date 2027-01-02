# 009 Factur-X invoice in Python

Builds an electronic invoice in the Factur-X format: a normal PDF that a person can read, with the
same invoice as structured XML (Cross Industry Invoice, profile BASIC) attached inside it. A program
reads the XML, a person reads the PDF, and both come from the same `Invoice` object.

## Run it

Python 3.9 or newer.

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/pytest                        # 17 tests
.venv/bin/python -m facturx_demo        # writes out/invoice.pdf
```

To check the result yourself, open `out/invoice.pdf` in a viewer that lists attachments, or run
`python -c "from pypdf import PdfReader; print(PdfReader('out/invoice.pdf').attachments.keys())"`.

## What is in it

| File | Role |
|---|---|
| `facturx_demo/invoice.py` | Immutable model. `Decimal` money, VAT computed per rate on the summed base |
| `facturx_demo/cii.py` | Builds the CII XML with lxml, in the order the schema requires |
| `facturx_demo/pdf.py` | Draws the PDF with reportlab, then attaches the XML and the XMP metadata with pypdf |
| `tests/` | Totals and rounding, XML content, and a round trip: build the PDF, read it back, compare |

## Choices and trade-offs

- **Decimal, never float.** `0.1 + 0.2` is not `0.3` with floats. Every amount is a `Decimal`,
  quantized to the cent with `ROUND_HALF_UP`.
- **VAT per rate, not per line.** The VAT of each rate is computed once on the sum of the line nets.
  Rounding per line gives a total that can differ by a cent. A test shows a case where it does.
- **One source of truth.** The PDF text and the XML are both built from the same object, and a test
  checks that the amount due is the same in both. If the two ever disagree, the receiver does not know which one to trust.
- **BASIC profile.** It carries the lines, the parties and the VAT breakdown. MINIMUM is too poor to
  book an invoice, and EN 16931 needs many more fields (payment terms, bank details, references).
- **The XML is attached as an associated file.** The PDF catalog lists it in `/AF` with
  `/AFRelationship /Alternative`, it is also in the embedded files name tree, and the XMP metadata
  names the profile. These three places are what readers look at.

## What this does not do

- **It is not certified PDF/A-3.** A real Factur-X file must pass a PDF/A-3 validator such as veraPDF.
  That needs embedded fonts (reportlab's Helvetica is not embedded), an ICC output intent and a
  complete XMP extension schema. The XMP here declares PDF/A-3B but nothing checks it. I did not run
  a validator, and I did not validate the XML against the official schema or Schematron rules.
- One page, no payment details, no credit notes, no foreign VAT cases.
- For production use a maintained library (for example the `factur-x` package) and an official validator.

## What I learned

- Factur-X is a PDF with a passenger: the hard part is the PDF plumbing (catalog entries, metadata),
  not the invoice itself.
- The CII schema is a strict sequence. The same elements in another order are invalid.
- Money rules (rounding, where to round) decide whether the XML and the PDF agree to the cent.
- Tests that read the generated file back catch more than tests on the builders alone.
- reportlab 5 dropped Python 3.9, so the requirements pin `reportlab<5`.
