import os
import time
import logging
import random
from pathlib import Path
import google.generativeai as genai
import yaml
from google.api_core import exceptions

# --- CONFIGURATION ---
# Get API Key from environment
API_KEY = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
if not API_KEY:
    raise ValueError("Please set GOOGLE_API_KEY environment variable.")

genai.configure(api_key=API_KEY)

# Rate Limit Config (Gemini Flash Free Tier is ~15 RPM)
REQUEST_DELAY_SECONDS = 4.5  # 60s / 15 reqs = 4s. We use 4.5s to be safe.
MAX_RETRIES = 3
INITIAL_BACKOFF = 10  # Seconds to wait after first 429 error

# Alien Sigils for new files
SIGILS = ["𓈗", "𓋹", "𓋴", "𓆄", "☾", "☉", "𓉐", "𓁿", "𓍝", "𓐍"]

# Setup Logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger("Khepri")

# --- THE MODEL ---
model = genai.GenerativeModel('gemini-2.0-flash')

def retry_with_backoff(func):
    """Decorator to handle 429 Too Many Requests with exponential backoff."""
    def wrapper(*args, **kwargs):
        retries = 0
        backoff = INITIAL_BACKOFF
        while retries < MAX_RETRIES:
            try:
                return func(*args, **kwargs)
            except exceptions.ResourceExhausted:
                logger.warning(f"⚠️  Rate Limit Hit (429). Sleeping for {backoff}s...")
                time.sleep(backoff)
                retries += 1
                backoff *= 2  # Double the wait time
            except Exception as e:
                logger.error(f"❌  Error: {e}")
                return None
        logger.error("💀  Max retries exceeded. Skipping file.")
        return None
    return wrapper

@retry_with_backoff
def analyze_code(source_code):
    """Sends code to LLM to extract Ma'at Laws."""
    prompt = f"""
    You are Khepri, the Keeper of the Codex. 
    Analyze this source code. 
    Extract 3 immutable 'Ma'at Laws' (Constraints/Invariants) that describe the safety guarantees of this module.
    
    Rules:
    1. Be terse, cryptic, and high-level (Alien style).
    2. Output ONLY a raw YAML list. No markdown blocks. No headers.
    3. Example Output:
       - "Input must be read-only."
       - "Memory usage < 50MB."
    
    Code:
    {source_code[:10000]} 
    """
    # Use the Flash model
    response = model.generate_content(prompt)
    return response.text.strip().replace("```yaml", "").replace("```", "")

def process_directory(directory):
    """Scans a directory for code and updates/creates _HOLOGRAM.md."""
    path = Path(directory)
    
    # 1. Gather Source Files
    source_files = list(path.glob("*.py")) + list(path.glob("*.ts")) + list(path.glob("*.cpp"))
    if not source_files:
        return

    # 2. Read Source Code (Concatenate all found files to get full context)
    full_source = ""
    for file in source_files:
        # Skip the script itself and tests
        if "khepri.py" in file.name or "test" in file.name:
            continue
        try:
            full_source += f"\n# File: {file.name}\n" + file.read_text(encoding='utf-8')
        except Exception:
            pass

    if not full_source.strip():
        return

    hologram_path = path / "_HOLOGRAM.md"
    
    # 3. Load or Init _HOLOGRAM.md
    data = {}
    if hologram_path.exists():
        try:
            with open(hologram_path, "r", encoding='utf-8') as f:
                # Load existing frontmatter (everything before the first '---' if split, or just load all)
                # For simplicity, we assume valid YAML
                raw_content = f.read()
                # Extract YAML block
                if raw_content.startswith("---"):
                    yaml_part = raw_content.split("---")[1]
                    data = yaml.safe_load(yaml_part) or {}
        except Exception as e:
            logger.warning(f"Could not parse existing hologram at {path}: {e}")

    # Ensure defaults
    if "sigil" not in data:
        data["sigil"] = random.choice(SIGILS)
    if "vector" not in data:
        data["vector"] = [round(random.uniform(-20, 20), 1) for _ in range(3)]
    if "braids" not in data:
        data["braids"] = []

    # 4. The Intelligence Step (Rate Limited)
    logger.info(f"👁️  Analyzing {path}...")
    
    # --- THE HEARTBEAT (Throttle) ---
    time.sleep(REQUEST_DELAY_SECONDS) 
    # --------------------------------
    
    new_constraints_yaml = analyze_code(full_source)
    
    if new_constraints_yaml:
        try:
            new_constraints = yaml.safe_load(new_constraints_yaml)
            if isinstance(new_constraints, list):
                data["constraints"] = new_constraints
                logger.info(f"✨  Updated constraints for {path}")
            else:
                logger.warning(f"LLM returned invalid format for {path}")
        except yaml.YAMLError:
            logger.warning(f"Failed to parse LLM output for {path}")

    # 5. Write Back
    with open(hologram_path, "w", encoding='utf-8') as f:
        f.write("---\n")
        yaml.dump(data, f, sort_keys=False, allow_unicode=True)
        f.write("---\n\n")
        f.write(f"# {data['sigil']} {path.name.replace('_', ' ').title()}\n\n")
        f.write("**Autogenerated by Khepri.**\n")

def walk_the_garden(root_dir):
    logger.info(" scarab is waking up... 🪲")
    for root, dirs, files in os.walk(root_dir):
        # Ignore hidden/system dirs
        if ".git" in root or "node_modules" in root or "__pycache__" in root:
            continue
        
        process_directory(root)
    logger.info("Cycle complete. The sun has rolled across the sky.")

if __name__ == "__main__":
    root = os.getcwd()
    walk_the_garden(root)