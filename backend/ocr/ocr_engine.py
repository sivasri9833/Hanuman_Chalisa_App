import logging
import numpy as np

logger = logging.getLogger(__name__)

_reader = None

def get_ocr_reader():
    global _reader
    if _reader is None:
        try:
            import easyocr
            logger.info("Initializing EasyOCR reader...")
            _reader = easyocr.Reader(['en'], gpu=False) # run on CPU by default to ensure compatibility
            logger.info("EasyOCR reader initialized successfully.")
        except Exception as e:
            logger.error(f"Failed to initialize EasyOCR reader: {str(e)}")
            raise e
    return _reader

def perform_ocr(image_bytes: bytes) -> str:
    """
    Performs OCR on the given image bytes and returns the text.
    """
    try:
        reader = get_ocr_reader()
        # Convert image bytes to numpy array
        import io
        from PIL import Image
        img = Image.open(io.BytesIO(image_bytes))
        img_np = np.array(img)
        
        # EasyOCR text extraction
        results = reader.readtext(img_np)
        
        # Combine text segments
        extracted_text = " ".join([res[1] for res in results])
        return extracted_text
    except Exception as e:
        logger.error(f"OCR execution failed: {str(e)}")
        return ""
