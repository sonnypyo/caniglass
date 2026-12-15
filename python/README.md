# Can I Glass? for Python

Install the wheel from [GitHub Releases](https://github.com/sonnypyo/caniglass/releases).
Requires Python 3.10 or newer. All queries use the packaged snapshot locally.

```python
from caniglass import compare_devices, get_capability, recommend_devices

print(recommend_devices(["microphone", "display_draw"], limit=3)["matches"])

for row in compare_devices(["camera_frames", "display_draw"]):
    print(row["id"], row["verdict"], row["unclear"])
print(get_capability("mentra-live", "camera_photo")["facts"])
```

Use `list_devices()` and `list_questions()` to discover valid IDs. Only rows with a
`need` are selectable. Use `get_metadata()` for the snapshot date and attribution.
A partial verdict can indicate a limitation or a gap in the documentation.
Check the target hardware before shipping.

From a repository checkout, run `npm ci && npm run build` at the root to
generate the snapshot and license files before `python -m build python`.

Data from [Can I Glass?](https://github.com/sonnypyo/caniglass), CC BY 4.0. Code under MIT.
