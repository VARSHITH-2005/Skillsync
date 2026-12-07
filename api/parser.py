import io
import re
import logging
from typing import Tuple

logger = logging.getLogger("skillsync.parser")

def clean_extracted_text(text: str) -> str:
    """Normalize extracted text whitespace and linebreaks."""
    if not text:
        return ""
    # Normalize unicode spaces and clean up carriage returns
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    # Replace multiple spaces with a single space
    text = re.sub(r"[ \t]+", " ", text)
    # Replace more than 2 consecutive newlines with 2 newlines
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()

def extract_text_from_bytes(file_bytes: bytes, filename: str) -> Tuple[str, str]:
    """
    Extracts text strictly in-memory from PDF, DOCX, or plain text bytes.
    Returns (extracted_text, detected_format).
    """
    if not file_bytes:
        raise ValueError("Uploaded file is empty.")

    lower_name = filename.lower()
    stream = io.BytesIO(file_bytes)
    extracted_text = ""
    detected_format = "unknown"

    try:
        if lower_name.endswith(".pdf"):
            detected_format = "PDF"
            from pypdf import PdfReader
            reader = PdfReader(stream)
            pages_text = []
            for i, page in enumerate(reader.pages):
                page_content = page.extract_text()
                if page_content:
                    pages_text.append(page_content)
            extracted_text = "\n\n".join(pages_text)

        elif lower_name.endswith(".docx"):
            detected_format = "DOCX"
            import docx
            doc = docx.Document(stream)
            paras = [p.text for p in doc.paragraphs if p.text.strip()]
            
            # Also extract text from tables if any
            for table in doc.tables:
                for row in table.rows:
                    row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                    if row_text:
                        paras.append(" | ".join(row_text))
            extracted_text = "\n".join(paras)

        elif lower_name.endswith(".txt") or lower_name.endswith(".md"):
            detected_format = "Plain Text"
            # Try utf-8 first, fallback to latin-1
            try:
                extracted_text = file_bytes.decode("utf-8")
            except UnicodeDecodeError:
                extracted_text = file_bytes.decode("latin-1", errors="ignore")

        else:
            # Attempt plain text decoding as fallback
            try:
                extracted_text = file_bytes.decode("utf-8")
                detected_format = "Text Fallback"
            except UnicodeDecodeError:
                raise ValueError(
                    f"Unsupported file format '{filename}'. Please upload a PDF, DOCX, or TXT document."
                )

    except Exception as e:
        logger.error(f"Error parsing {filename}: {e}")
        raise ValueError(f"Could not parse document '{filename}': {str(e)}")

    cleaned = clean_extracted_text(extracted_text)
    if not cleaned:
        raise ValueError(
            f"No readable text could be extracted from '{filename}'. The file may be password-protected or image-only."
        )

    return cleaned, detected_format
