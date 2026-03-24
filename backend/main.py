import os
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.quantum_service import run_grover_search

ROOT_ENV_FILE = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(dotenv_path=ROOT_ENV_FILE, override=True)

app = FastAPI(title="Q-Search Quantum API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=128)
    data_size: int = Field(256, ge=8, le=4096)
    mode: str = Field("simulator", pattern="^(simulator|ibm)$")
    backend_name: Optional[str] = None


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


@app.post("/api/quantum/search")
def quantum_search(payload: SearchRequest):
    try:
        result = run_grover_search(
            query=payload.query,
            data_size=payload.data_size,
            mode=payload.mode,
            backend_name=payload.backend_name,
            ibm_token=os.getenv("IBM_QUANTUM_TOKEN"),
            ibm_instance=os.getenv("IBM_QUANTUM_INSTANCE"),
        )
        return result
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Quantum execution failed: {exc}") from exc
