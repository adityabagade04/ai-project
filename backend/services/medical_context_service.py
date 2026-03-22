"""Handle medical context attachment: save files, extract text, build context."""
import os
import uuid
from services.document_service import extract_text_from_pdf

UPLOADS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
MAX_FILES = 3
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB
ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}


def _ensure_uploads_dir():
    os.makedirs(UPLOADS_DIR, exist_ok=True)


def _get_ext(filename: str) -> str:
    return os.path.splitext(filename.lower())[1]


async def process_attached_files(files: list, session_id: str) -> str:
    """
    Save uploaded files and extract text from PDFs.
    Returns combined extracted text. Images are stored but not OCR'd.
    """
    if not files:
        return ""
    _ensure_uploads_dir()
    extracted_parts = []
    for i, f in enumerate(files[:MAX_FILES]):
        if not f.filename:
            continue
        ext = _get_ext(f.filename)
        if ext not in ALLOWED_EXTENSIONS:
            continue
        content = await f.read()
        if len(content) > MAX_FILE_SIZE:
            continue
        safe_name = f"{session_id}_doc_{i}{ext}"
        path = os.path.join(UPLOADS_DIR, safe_name)
        with open(path, "wb") as out:
            out.write(content)
        if ext == ".pdf":
            text = extract_text_from_pdf(path)
            if text:
                extracted_parts.append(f"[From {f.filename}]\n{text}")
    return "\n\n---\n\n".join(extracted_parts) if extracted_parts else ""
