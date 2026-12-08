#!/usr/bin/env python3
"""Validate exported Football-AI results without running inference.

The validated GPU pipeline remains in notebooks/football_ai_.ipynb.
"""

from src.asset_validation import main


if __name__ == "__main__":
    raise SystemExit(main())
