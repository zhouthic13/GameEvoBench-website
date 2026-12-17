"""Export Figures 1, 2 and 4 from a local manuscript (pypdf, pdftocairo, cwebp)."""

import argparse
import re
from hashlib import sha256
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

SITE = Path(__file__).resolve().parents[1] / "docs"
FIGURES = SITE / "assets/figures"


def export_form(pdf, page_number, size, path):
    """Keep the figure's own bounding box, fonts, images and vector annotations."""
    objects = pdf.pages[page_number - 1]["/Resources"]["/XObject"]
    matches = [v for v in objects.values()
               if tuple(v.get_object().get("/BBox", ())) == (0, 0, *size)]
    if len(matches) != 1:
        raise ValueError(f"Check the figure layout on page {page_number} of the manuscript")
    output = PdfWriter()
    page = output.add_blank_page(width=size[0], height=size[1])
    page[NameObject("/Resources")] = DictionaryObject({
        NameObject("/XObject"): DictionaryObject({NameObject("/Figure"): matches[0].clone(output)})
    })
    stream = DecodedStreamObject()
    stream.set_data(b"q /Figure Do Q")
    page.replace_contents(stream)
    output.write(path)


def render(source, name, *options):
    dest = source.parent / name
    run(["pdftocairo", "-png", "-singlefile", *map(str, options), source, dest], check=True)
    run(["cwebp", "-quiet", "-lossless", dest.with_suffix(".png"), "-o",
         FIGURES / (name + ".webp")], check=True)


def update_links():
    """Update cache keys for the exported figures."""
    index = SITE / "index.html"
    link = re.compile(r'((?:src|href)="(assets/figures/'
                      r'(?:evolving-requirements|goal-categories|benchmark-overview|maze-\w+)\.webp))'
                      r'(?:\?v=[\w-]+)?')
    versions = {}

    def versioned(match):
        path = SITE / match[2]
        if path not in versions:
            versions[path] = sha256(path.read_bytes()).hexdigest()[:10]
        return f"{match[1]}?v={versions[path]}"

    index.write_text(link.sub(versioned, index.read_text(encoding="utf-8")), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manuscript", type=Path, help="Path to the local manuscript PDF")
    pdf = PdfReader(parser.parse_args().manuscript)
    with TemporaryDirectory() as folder:
        tmp = Path(folder)
        maze, overview, goals = (tmp / name for name in ("maze.pdf", "overview.pdf", "goals.pdf"))
        export_form(pdf, 1, (495, 142), maze)
        export_form(pdf, 4, (496, 224.7875), overview)
        export_form(pdf, 6, (252, 194), goals)
        render(maze, "evolving-requirements", "-scale-to", 2475)
        render(overview, "benchmark-overview", "-scale-to", 2640)
        render(goals, "goal-categories", "-scale-to", 1512)

        # Figure 1's gameplay panels, in PDF points. The page supplies the labels
        # so the same comparison can wrap at narrow viewport widths.
        for name, left, width in [
            ("route", 0, 153), ("gpt", 160, 84), ("glm", 247, 84),
            ("clear", 338, 75), ("revoke", 420, 75)
        ]:
            render(maze, "maze-" + name, "-r", 432, "-x", left * 6, "-y", 177,
                   "-W", width * 6, "-H", 393)
    update_links()


if __name__ == "__main__":
    main()
