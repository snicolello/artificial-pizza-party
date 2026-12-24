"""Keep the campus test entry point. Playwright runs in Node alongside the MCP fixture."""
from pathlib import Path
import subprocess
import sys

raise SystemExit(subprocess.call(["node", "bartest.cjs", *sys.argv[1:]], cwd=Path(__file__).parent))
