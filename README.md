# Q-Search Dashboard + Quantum Backend

- React/Tailwind frontend dashboard
- FastAPI + Qiskit backend (Grover-style search demo)

## 1) Frontend

```bash
npm install
```

In project root `.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

```bash
npm run dev
```

## 2) Backend (Python 3.12)

```bash
py -3.12 -m venv .venv
.venv\Scripts\activate
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Health: `GET http://127.0.0.1:8000/api/health`

## 3) IBM Quantum / IBM Cloud credentials

Use **one** `.env` at the project root (backend loads it via `backend/main.py`).

### IBM Cloud Quantum (e.g. quantum.cloud.ibm.com) — typical in 2025+

1. Create an **API key** on the Cloud Quantum dashboard (**Create +** in the API key section).
2. Create a **Runtime instance** (**Create an instance +**), e.g. name `quantum_instance`.
3. In `.env`:

```env
IBM_QUANTUM_TOKEN=<paste API key (often ~44 characters)>
IBM_QUANTUM_INSTANCE=quantum_instance
```

Use the **exact instance name** you chose (not the long `crn:v1:...` string unless you prefer CRN).

### Classic IBM Quantum Platform (hub / group / project)

If your account still uses `hub/group/project`:

```env
IBM_QUANTUM_TOKEN=<IBM Quantum API token from quantum.ibm.com>
IBM_QUANTUM_INSTANCE=my-hub/my-group/my-project
```

Restart the backend after editing `.env`.

## 4) GUI

- **Simulator**: local Qiskit Aer (no IBM account).
- **IBM Quantum**: uses credentials above; on failure the API falls back to a local simulator and returns a warning in the JSON (`warnings`).

If IBM jobs time out, wait for queue or try again; real hardware can take minutes.
