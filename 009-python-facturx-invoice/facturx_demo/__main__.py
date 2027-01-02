"""python -m facturx_demo [output.pdf] writes the sample invoice as a Factur-X PDF."""
import sys
from pathlib import Path

from .pdf import build_facturx
from .sample import sample_invoice

target = Path(sys.argv[1] if len(sys.argv) > 1 else "out/invoice.pdf")
target.parent.mkdir(parents=True, exist_ok=True)
target.write_bytes(build_facturx(sample_invoice()))
print(f"wrote {target}")
