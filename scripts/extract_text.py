import sys
import os
import json

# Reconfigure stdout to use UTF-8 to prevent UnicodeEncodeError on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

def install_and_import(package):
    import importlib
    try:
        importlib.import_module(package)
    except ImportError:
        import subprocess
        # Print to stderr so we don't pollute stdout JSON
        print(f"Installing {package}...", file=sys.stderr)
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        except Exception as e:
            print(f"Failed to install {package}: {str(e)}", file=sys.stderr)
            sys.exit(1)

# Check and install pdfplumber (or PyMuPDF as fallback)
try:
    import pdfplumber
except ImportError:
    try:
        import fitz  # PyMuPDF
    except ImportError:
        # Default to pdfplumber
        install_and_import("pdfplumber")
        import pdfplumber

def extract_pdf_text(pdf_path):
    if not os.path.exists(pdf_path):
        print(f"Error: File not found at {pdf_path}", file=sys.stderr)
        sys.exit(1)

    text_content = []
    
    # Try using pdfplumber first
    if "pdfplumber" in sys.modules:
        try:
            with pdfplumber.open(pdf_path) as pdf:
                for i, page in enumerate(pdf.pages):
                    text = page.extract_text()
                    if text:
                        text_content.append(text)
            return "\n\n".join(text_content)
        except Exception as e:
            print(f"pdfplumber extraction failed: {str(e)}. Trying PyMuPDF...", file=sys.stderr)

    # Fallback to PyMuPDF if installed
    try:
        import fitz
        doc = fitz.open(pdf_path)
        for page in doc:
            text = page.get_text()
            if text:
                text_content.append(text)
        return "\n\n".join(text_content)
    except Exception as e:
        print(f"PyMuPDF extraction failed: {str(e)}", file=sys.stderr)
        
    # Final fallback: standard pypdf if they somehow have it
    try:
        import pypdf
    except ImportError:
        install_and_import("pypdf")
        import pypdf
        
    try:
        reader = pypdf.PdfReader(pdf_path)
        for page in reader.pages:
            text = page.extract_text()
            if text:
                text_content.append(text)
        return "\n\n".join(text_content)
    except Exception as e:
        print(f"All extraction methods failed: {str(e)}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python extract_text.py <path_to_pdf>", file=sys.stderr)
        sys.exit(1)
        
    pdf_path = sys.argv[1]
    
    try:
        extracted_text = extract_pdf_text(pdf_path)
        
        # Package output into JSON structure
        output_data = {
            "success": True,
            "text": extracted_text
        }
    except Exception as e:
        output_data = {
            "success": False,
            "error": str(e),
            "text": ""
        }
        
    # Write JSON directly to stdout using UTF-8
    sys.stdout.write(json.dumps(output_data, ensure_ascii=False))
