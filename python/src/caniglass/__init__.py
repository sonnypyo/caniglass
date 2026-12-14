"""Read-only, offline queries against a versioned Can I Glass? snapshot."""
import json
from copy import deepcopy
from importlib.resources import files

_snapshot = json.loads(files(__package__).joinpath("devices.json").read_text(encoding="utf-8"))
if _snapshot["schema_version"] != 2:
    raise ValueError("Unsupported Can I Glass? schema")
_devices = {d["id"]: d for d in _snapshot["devices"]}
_questions = {q["id"]: q for q in _snapshot["questions"]}
_needs = {key for key, q in _questions.items() if q.get("need")}


def get_metadata() -> dict:
    return {
        "schema_version": _snapshot["schema_version"],
        "generated": _snapshot["generated"],
        "source_check": deepcopy(_snapshot["source_check"]),
        "attribution": "Data from Can I Glass? (https://github.com/sonnypyo/caniglass), CC BY 4.0.",
    }


def list_devices() -> list[dict]:
    return deepcopy([{k: v for k, v in d.items() if k not in ("questions", "gotchas")}
                     for d in _devices.values()])


def list_questions() -> list[dict]:
    return deepcopy(_snapshot["questions"])


def get_capability(device_id: str, question_id: str) -> dict:
    if not isinstance(device_id, str) or device_id not in _devices:
        raise ValueError("Unknown device ID")
    if not isinstance(question_id, str) or question_id not in _questions:
        raise ValueError("Unknown question ID")
    device = _devices[device_id]
    return {"device_id": device_id, "question_id": question_id, "checked": device["checked"],
            **deepcopy(device["questions"][question_id])}


def compare_devices(requirements: list[str]) -> list[dict]:
    if (not isinstance(requirements, list) or not requirements
            or any(not isinstance(q, str) or q not in _needs for q in requirements)
            or len(set(requirements)) != len(requirements)):
        raise ValueError("Expected a nonempty list of distinct requirement IDs")
    results = []
    for device in _devices.values():
        blocked, limited, unclear = [], [], []
        for key in requirements:
            answer = device["questions"][key]["answer"]
            if answer in ("unsupported", "no_hardware"):
                blocked.append(key)
            elif answer == "partial":
                limited.append(key)
            elif answer != "supported":
                unclear.append(key)
        verdict = "no" if blocked else "partly" if limited or unclear else "yes"
        results.append({"id": device["id"], "name": device["name"], "verdict": verdict,
                        "blocked": blocked, "limited": limited, "unclear": unclear})
    return results
