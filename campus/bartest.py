"""Run the Chromium checks with Node 24 built-ins and the existing MCP fixture."""
from pathlib import Path
import subprocess
import sys

# Keep a developer's globally installed modules from masking missing dependencies.
raise SystemExit(subprocess.call(
    ["node", "--no-global-search-paths", "bartest.cjs", *sys.argv[1:]],
    cwd=Path(__file__).parent,
))
