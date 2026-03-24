import math
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeoutError
from typing import Any, Dict, Optional

from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister, transpile
from qiskit_aer import AerSimulator


def _ibm_runtime_channel_order(instance: Optional[str]) -> list[str]:
    """Pick Qiskit Runtime channel order for IBM Cloud Quantum vs classic IBM Quantum."""
    inst = (instance or "").strip()
    if not inst:
        return ["ibm_cloud", "ibm_quantum"]
    if inst.startswith("crn:"):
        return ["ibm_cloud"]
    # hub/group/project has two slashes (e.g. ibm-q/open/main)
    if inst.count("/") >= 2:
        return ["ibm_quantum", "ibm_cloud"]
    # Short instance name from Cloud dashboard (e.g. quantum_instance)
    return ["ibm_cloud", "ibm_quantum"]


def _nearest_power_of_two(value: int) -> int:
    exponent = max(3, round(math.log2(value)))
    return 2**exponent


def _oracle_for_index(circuit: QuantumCircuit, qubits: QuantumRegister, target_idx: int):
    bitstring = format(target_idx, f"0{len(qubits)}b")[::-1]
    for i, bit in enumerate(bitstring):
        if bit == "0":
            circuit.x(qubits[i])
    circuit.h(qubits[-1])
    circuit.mcx(qubits[:-1], qubits[-1])
    circuit.h(qubits[-1])
    for i, bit in enumerate(bitstring):
        if bit == "0":
            circuit.x(qubits[i])


def _diffuser(circuit: QuantumCircuit, qubits: QuantumRegister):
    circuit.h(qubits)
    circuit.x(qubits)
    circuit.h(qubits[-1])
    circuit.mcx(qubits[:-1], qubits[-1])
    circuit.h(qubits[-1])
    circuit.x(qubits)
    circuit.h(qubits)


def run_grover_search(
    query: str,
    data_size: int,
    mode: str,
    backend_name: Optional[str],
    ibm_token: Optional[str],
    ibm_instance: Optional[str],
) -> Dict[str, Any]:
    if not query.strip():
        raise ValueError("Query is required.")

    normalized_size = _nearest_power_of_two(data_size)
    n_qubits = int(math.log2(normalized_size))

    # Deterministically map a query to a target index in the search domain.
    target_idx = sum(ord(ch) for ch in query) % normalized_size

    qreg = QuantumRegister(n_qubits, "q")
    creg = ClassicalRegister(n_qubits, "c")
    circuit = QuantumCircuit(qreg, creg)

    circuit.h(qreg)

    iterations = max(1, int((math.pi / 4) * math.sqrt(normalized_size)))
    for _ in range(iterations):
        _oracle_for_index(circuit, qreg, target_idx)
        _diffuser(circuit, qreg)

    circuit.measure(qreg, creg)

    shots = 512 if mode == "simulator" else 256

    warnings = []
    if mode == "ibm":
        if not ibm_token:
            raise ValueError("IBM mode selected but IBM_QUANTUM_TOKEN is missing.")
        if not (ibm_instance or "").strip():
            raise ValueError(
                "IBM mode requires IBM_QUANTUM_INSTANCE (Cloud: instance name or CRN; "
                "Classic: hub/group/project)."
            )
        from qiskit_ibm_runtime import QiskitRuntimeService, SamplerV2 as Sampler

        ibm_error_messages: list[str] = []
        channels_to_try = _ibm_runtime_channel_order(ibm_instance)
        counts = None
        backend_used = None

        # Real devices can queue longer than a quick local test; allow generous timeout.
        ibm_call_timeout_sec = 180

        def _run_on_ibm(channel_name: str):
            service = QiskitRuntimeService(
                channel=channel_name,
                token=ibm_token,
                instance=ibm_instance,
            )
            backend = service.backend(backend_name) if backend_name else service.least_busy(
                simulator=False, operational=True
            )
            transpiled = transpile(circuit, backend)
            sampler = Sampler(mode=backend)
            pub = (transpiled, None, shots)
            result = sampler.run([pub]).result()[0]
            return result.data.c.get_counts(), backend.name

        for channel in channels_to_try:
            try:
                with ThreadPoolExecutor(max_workers=1) as executor:
                    future = executor.submit(_run_on_ibm, channel)
                    ibm_counts, ibm_backend_name = future.result(timeout=ibm_call_timeout_sec)
                    counts = ibm_counts
                    backend_used = ibm_backend_name
                    break
            except FuturesTimeoutError:
                ibm_error_messages.append(
                    f"{channel}: timed out after {ibm_call_timeout_sec}s (queue or network)"
                )
            except Exception as exc:
                ibm_error_messages.append(f"{channel}: {exc}")

        # Keep the dashboard operational even if IBM credentials or instance shape is invalid.
        if counts is None:
            if "ibm_error_messages" in locals() and ibm_error_messages:
                warnings.append(
                    "IBM backend unavailable; using local simulator fallback. "
                    + " | ".join(ibm_error_messages)
                )
            backend = AerSimulator()
            transpiled = transpile(circuit, backend)
            execution = backend.run(transpiled, shots=shots)
            counts = execution.result().get_counts()
            backend_used = "aer_simulator_fallback"
    else:
        backend = AerSimulator()
        transpiled = transpile(circuit, backend)
        execution = backend.run(transpiled, shots=shots)
        counts = execution.result().get_counts()
        backend_used = "aer_simulator"

    top_state = max(counts, key=counts.get)
    top_probability = counts[top_state] / shots
    decoded_index = int(top_state[::-1], 2)

    return {
        "query": query,
        "mode": mode,
        "backend": backend_used,
        "data_size": normalized_size,
        "qubits": n_qubits,
        "shots": shots,
        "iterations": iterations,
        "target_index": target_idx,
        "measured_index": decoded_index,
        "top_state": top_state,
        "confidence": round(top_probability, 4),
        "counts": counts,
        "warnings": warnings,
    }
