import json
from pathlib import Path

root = Path(__file__).resolve().parent / "plots"

def patch(name):
    path = root / name
    text = path.read_text(encoding="utf-8")
    start = text.find("[", text.find("Plotly.newPlot("))
    dec = json.JSONDecoder()
    data, end = dec.raw_decode(text, start)
    j = end
    while text[j] in " \n\r\t,":
        j += 1
    layout, end2 = dec.raw_decode(text, j)
    for button in layout["updatemenus"][0]["buttons"]:
        visible = button["args"][0]["visible"]
        xmax = 0
        for flag, trace in zip(visible, data):
            xs = trace.get("x") or []
            if flag and xs:
                xmax = max(xmax, xs[-1])
        axis = button["args"][1]["xaxis"]
        axis["range"] = [0, xmax]
        axis["autorange"] = False
        axis["rangeslider"] = {"visible": True, "range": [0, xmax]}
    path.write_text(
        text[:j] + json.dumps(layout, ensure_ascii=False, separators=(",", ":")) + text[end2:],
        encoding="utf-8",
    )
    print(name, "patched", path.stat().st_size)

for name in ("power_incident.html", "co2_emissions.html"):
    patch(name)
