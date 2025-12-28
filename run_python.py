#!/usr/bin/env python
import os
import sys

os.environ["NODE_ENV"] = "development"

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from server_python.main import app
import uvicorn

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=5000)
