import base64
import json
import os
import socket
import struct
import subprocess
import time
import urllib.request

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PORT = 9334
USER = os.path.join(os.environ["TEMP"], "chrome-hts-plots")
OUT = os.environ["TEMP"]
URL = "http://127.0.0.1:8765/?lang=el"

os.makedirs(USER, exist_ok=True)
proc = subprocess.Popen(
    [
        CHROME,
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        f"--remote-debugging-port={PORT}",
        f"--user-data-dir={USER}",
        "--window-size=1280,900",
        "about:blank",
    ],
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)

def http_json(path):
    with urllib.request.urlopen(f"http://127.0.0.1:{PORT}{path}", timeout=5) as resp:
        return json.loads(resp.read().decode())

for _ in range(40):
    try:
        tabs = http_json("/json")
        break
    except Exception:
        time.sleep(0.25)
else:
    raise SystemExit("chrome debug port did not open")

ws_url = tabs[0]["webSocketDebuggerUrl"]
host, rest = ws_url.split("://", 1)[1].split("/", 1)
hostname, port = host.split(":")
path = "/" + rest
sock = socket.create_connection((hostname, int(port)))
key = base64.b64encode(os.urandom(16)).decode()
sock.sendall(
    (
        f"GET {path} HTTP/1.1\r\nHost: {hostname}:{port}\r\nUpgrade: websocket\r\n"
        "Connection: Upgrade\r\n"
        f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
    ).encode()
)
buf = b""
while b"\r\n\r\n" not in buf:
    buf += sock.recv(4096)

msg_id = 0

def send(method, params=None):
    global msg_id
    msg_id += 1
    data = json.dumps({"id": msg_id, "method": method, "params": params or {}}).encode()
    mask = os.urandom(4)
    header = bytearray([0x81])
    n = len(data)
    if n < 126:
        header.append(0x80 | n)
    elif n < 65536:
        header.append(0x80 | 126)
        header += struct.pack(">H", n)
    else:
        header.append(0x80 | 127)
        header += struct.pack(">Q", n)
    header += mask
    sock.sendall(bytes(header) + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))
    return msg_id

def recv_frame():
    def exact(n):
        got = b""
        while len(got) < n:
            chunk = sock.recv(n - len(got))
            if not chunk:
                raise EOFError
            got += chunk
        return got

    b0, b1 = exact(2)
    opcode = b0 & 0x0F
    length = b1 & 0x7F
    if length == 126:
        length = struct.unpack(">H", exact(2))[0]
    elif length == 127:
        length = struct.unpack(">Q", exact(8))[0]
    if b1 & 0x80:
        mask = exact(4)
        payload = bytes(b ^ mask[i % 4] for i, b in enumerate(exact(length)))
    else:
        payload = exact(length)
    if opcode == 8:
        raise EOFError("closed")
    if opcode == 9:
        return recv_frame()
    return payload

def call(method, params=None, timeout=40):
    wanted = send(method, params)
    deadline = time.time() + timeout
    while time.time() < deadline:
        msg = json.loads(recv_frame().decode())
        if msg.get("id") == wanted:
            if "error" in msg:
                raise RuntimeError(msg["error"])
            return msg.get("result", {})
    raise TimeoutError(method)

def evaluate(expression, await_promise=False):
    result = call(
        "Runtime.evaluate",
        {"expression": expression, "awaitPromise": await_promise, "returnByValue": True},
        timeout=45,
    )
    if result.get("exceptionDetails"):
        raise RuntimeError(json.dumps(result["exceptionDetails"])[:900])
    return result.get("result", {}).get("value")

def shoot(name):
    data = call("Page.captureScreenshot", {"format": "png"})["data"]
    path = os.path.join(OUT, name)
    with open(path, "wb") as handle:
        handle.write(base64.b64decode(data))
    print("WROTE", path, os.path.getsize(path))

WAIT = r"""
(async () => {
  document.documentElement.style.scrollBehavior = 'auto';
  const frames = [...document.querySelectorAll('iframe.plot-frame')];
  const nav = document.querySelector('.nav').getBoundingClientRect().height;
  const first = frames[0];
  const y = first.getBoundingClientRect().top + window.scrollY - nav - 12;
  window.scrollTo(0, y);
  const status = [];
  for (const frame of frames) {
    let state = 'missing';
    for (let i = 0; i < 50; i++) {
      const doc = frame.contentDocument;
      const plot = doc && doc.querySelector('.js-plotly-plot');
      if (plot && (plot.querySelector('canvas') || plot.querySelector('.nsewdrag'))) {
        const canvas = plot.querySelector('canvas');
        const svg = plot.querySelector('svg.main-svg');
        const slider = plot.querySelector('.rangeslider-container') || plot.querySelector('g.rangeslider');
        const x = (plot._fullLayout && plot._fullLayout.xaxis) || {};
        const cr = canvas ? canvas.getBoundingClientRect() : null;
        const sr = slider ? slider.getBoundingClientRect() : null;
        const day = [...doc.querySelectorAll('.updatemenu-button, .updatemenu-item')].find(b => (b.textContent || '').trim() === 'Day');
        if (day && doc.defaultView) {
          const target = day.querySelector('rect') || day;
          target.dispatchEvent(new doc.defaultView.MouseEvent('click', {bubbles: true, cancelable: true, view: doc.defaultView}));
        }
        await new Promise(r => setTimeout(r, 500));
        state = JSON.stringify({
          gd: [Math.round(plot.getBoundingClientRect().width), Math.round(plot.getBoundingClientRect().height)],
          canvas: cr && [Math.round(cr.width), Math.round(cr.height), canvas.width, canvas.height],
          svg: svg && [Math.round(svg.getBoundingClientRect().width), Number(svg.getAttribute('width'))],
          scroll: [doc.documentElement.scrollWidth, doc.documentElement.clientWidth],
          xrange: x.range && x.range.map(n => Math.round(n)),
          slider: sr && [Math.round(sr.width), Math.round(sr.height)],
          visible: (plot.data || []).map(t => t.visible === true),
          dayTag: day && (day.tagName + '.' + day.getAttribute('class'))
        });
        break;
      }
      await new Promise(r => setTimeout(r, 200));
    }
    status.push(state);
  }
  return {y: Math.round(window.scrollY), status};
})()
"""

CHECK = r"""
(async () => {
  document.documentElement.style.scrollBehavior = 'auto';
  const frame = document.querySelector('iframe.plot-frame');
  const nav = document.querySelector('.nav').getBoundingClientRect().height;
  window.scrollTo(0, frame.getBoundingClientRect().top + window.scrollY - nav - 12);
  let doc, plot;
  for (let i = 0; i < 50; i++) {
    doc = frame.contentDocument;
    plot = doc && doc.querySelector('.js-plotly-plot');
    if (plot && plot._fullLayout && plot.querySelector('canvas')) break;
    await new Promise(r => setTimeout(r, 200));
    plot = null;
  }
  if (!plot) return {error: 'no plot'};
  const snap = () => {
    const x = plot._fullLayout.xaxis;
    return {
      range: (x.range || []).map(n => Math.round(n)),
      ticks: (x.ticktext || []).slice(0, 4)
    };
  };
  const click = async (label) => {
    const button = [...doc.querySelectorAll('g.updatemenu-button')].find(b => (b.textContent || '').trim() === label);
    const target = (button && button.querySelector('rect')) || button;
    target.dispatchEvent(new doc.defaultView.MouseEvent('click', {bubbles: true, cancelable: true, view: doc.defaultView}));
    await new Promise(r => setTimeout(r, 400));
    return snap();
  };
  const out = {initial: snap()};
  out.Hour = await click('Hour');
  out.Day = await click('Day');
  out.Month = await click('Month');
  out.back = await click('15 min');
  await click('Day');
  return out;
})()
"""

try:
    call("Page.enable")
    call("Network.enable")
    call("Network.setCacheDisabled", {"cacheDisabled": True})
    call("Runtime.enable")
    call("Emulation.setDeviceMetricsOverride", {
        "width": 1280, "height": 900, "deviceScaleFactor": 1, "mobile": False
    })
    call("Page.navigate", {"url": URL})
    evaluate("document.fonts.ready", True)
    print("OPEN", evaluate(
        """
        (() => {
          document.documentElement.style.scrollBehavior = 'auto';
          const el = document.querySelector('#compare');
          const nav = document.querySelector('.nav').getBoundingClientRect().height;
          window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - nav - 8);
          const panes = [...document.querySelectorAll('.compare-pane')];
          return {
            buttons: panes.map(p => p.querySelectorAll('button').length),
            pressed: panes.map(p => p.querySelector('[aria-pressed="true"]').textContent),
            overflow: panes.map(p => p.scrollWidth > p.clientWidth + 1)
          };
        })()
        """
    ))
    shoot("hts-compare.png")
    print("CLICK", evaluate(
        """
        (() => {
          const pane = document.querySelector('.compare-pane');
          const btn = [...pane.querySelectorAll('button')].find(b => b.textContent === 'Opt1 · 100 m');
          btn.click();
          const table = pane.querySelector('table').innerText.replace(/\\s+/g, ' ');
          const right = document.querySelectorAll('.compare-pane')[1].querySelector('table').innerText.replace(/\\s+/g, ' ');
          return { left: table, right: right.slice(0, 180), pressed: pane.querySelector('[aria-pressed="true"]').textContent };
        })()
        """
    ))
    evaluate(
        """
        (() => {
          const table = document.querySelector('.compare-pane table');
          const nav = document.querySelector('.nav').getBoundingClientRect().height;
          window.scrollTo(0, table.getBoundingClientRect().top + window.scrollY - nav - 16);
          return 1;
        })()
        """
    )
    shoot("hts-compare-table.png")
    print("EN", evaluate(
        """
        (() => {
          document.querySelector('[data-set-lang="en"]').click();
          const pane = document.querySelector('.compare-pane');
          return pane.innerText.replace(/\\s+/g, ' ').slice(0, 360);
        })()
        """
    ))
    call("Emulation.setDeviceMetricsOverride", {
        "width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True
    })
    call("Page.navigate", {"url": URL})
    evaluate("document.fonts.ready", True)
    evaluate(
        """
        (() => {
          document.documentElement.style.scrollBehavior = 'auto';
          const el = document.querySelector('#compare');
          const nav = document.querySelector('.nav').getBoundingClientRect().height;
          window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - nav - 8);
          const pane = document.querySelector('.compare-pane');
          return { buttons: pane.querySelectorAll('button').length, overflow: pane.scrollWidth > pane.clientWidth + 1 };
        })()
        """
    )
    shoot("hts-compare-mobile.png")
finally:
    proc.terminate()
    try:
        proc.wait(timeout=5)
    except Exception:
        proc.kill()
