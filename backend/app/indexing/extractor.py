import pdfplumber
import traceback

def extract_text(file_path: str, file_type: str) -> str:
    """
    Extract searchable text from a file.
    Returns empty string if extraction fails — we never crash the
    upload flow because of an extraction error.
    """

    try:
        if file_type == "application/pdf":
            return _extract_pdf(file_path)

        if file_type.startswith("text/"):
            return _extract_text_file(file_path)

        # Unsupported type — index by filename only (handled in indexer.py)
        return ""

    except Exception:
        print(f"[Extractor] Failed to extract {file_path}:")
        traceback.print_exc()
        return ""


def _extract_pdf(file_path: str) -> str:
    """
    pdfplumber is the most reliable pure-Python PDF text extractor.
    It handles multi-column layouts better than PyPDF2.
    """
    pages = []
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                pages.append(text)
    return "\n".join(pages)


def _extract_text_file(file_path: str) -> str:
    # Try UTF-8 first, fall back to latin-1 for older files
    for encoding in ("utf-8", "latin-1"):
        try:
            with open(file_path, "r", encoding=encoding) as f:
                return f.read()
        except UnicodeDecodeError:
            continue
    return ""