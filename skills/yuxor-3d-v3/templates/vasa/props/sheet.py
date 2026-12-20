"""Six-angle sheet of a prop that is built in code: a JavaScript module whose export returns a three.js Group.

usage: python sheet.py <module> [--export NAME] [--look x,y,z] [--half-width M] [--out FILE] [--browser PATH]
example: python sheet.py props/ship.js --export buildShip --look 0,17,0 --half-width 36

Run it from the project root. The module is bundled with the project's esbuild, drawn in a browser with playwright
and saved as a 1440 x 840 image: six views of 480 x 420. Needs an installed project (node_modules) and playwright
(pip install playwright).
"""
import argparse
import subprocess
import sys
from pathlib import Path

ap = argparse.ArgumentParser(
    description="Render six views of a prop built in code into one image.",
    epilog="example: python sheet.py props/ship.js --export buildShip --look 0,17,0 --half-width 36")
ap.add_argument("module", help="JavaScript module, for example props/ship.js")
ap.add_argument("--export", default="default",
                help="name the module exports; it must be a function that returns a three.js Group (default: %(default)s)")
ap.add_argument("--look", default="0,0,0", help="point the views look at, in metres, x,y,z (default: %(default)s)")
ap.add_argument("--half-width", type=float, default=20, help="half-width of one view in metres (default: %(default)s)")
ap.add_argument("--out", default="props/sheet.png", help="output image (default: %(default)s)")
ap.add_argument("--browser", help="Chromium or Chrome to draw with; default: the headless browser Remotion downloaded")
args = ap.parse_args()

from playwright.sync_api import sync_playwright  # optional package: imported after --help has worked

module = Path(args.module)
if not module.is_file():
    sys.exit(f"module not found: {module}")
esbuild = Path("node_modules/.bin/esbuild")
if not esbuild.is_file():
    sys.exit("esbuild not found under node_modules/.bin: run npm install first")
browser = args.browser
if not browser:
    found = [p for p in Path("node_modules/.remotion").rglob("chrome-headless-shell*") if p.is_file()]
    if not found:
        sys.exit("Remotion's browser not found under node_modules/.remotion; pass --browser <path to Chrome>")
    browser = str(found[0].resolve())
try:
    look = [float(v) for v in args.look.split(",")]
    assert len(look) == 3
except (ValueError, AssertionError):
    sys.exit("--look takes three numbers: x,y,z")
half = args.half_width

# the six directions are the ones the film's ship sheet used: front-right, front-left, front, right, back-left, top
js = f"""import * as T from 'three';import * as M from './{module.as_posix()}';const PROP=M.{args.export};
const r=new T.WebGLRenderer({{antialias:true,preserveDrawingBuffer:true}});r.setSize(1440,840);document.body.appendChild(r.domElement);r.setClearColor(0x9ecfe3);
const s=new T.Scene(),c=new T.OrthographicCamera(-{half},{half},{half}*0.875,-{half}*0.875,.1,500),L=new T.Vector3({look[0]},{look[1]},{look[2]});
s.add(PROP(),new T.HemisphereLight(0xfff0cc,0xffe6ee,1.8));const l=new T.DirectionalLight(0xffefcf,2.1);l.position.set(1,2,1);s.add(l);
[[1,.2,1],[-1,.35,1],[0,.1,1],[1,.1,.1],[-1,.05,-.2],[0,1,.2]].forEach(([x,y,z],i)=>{{c.position.copy(L).add(new T.Vector3(x,y,z).multiplyScalar(100));c.lookAt(L);
r.setScissorTest(true);r.setScissor(i%3*480,i<3?420:0,480,420);r.setViewport(i%3*480,i<3?420:0,480,420);r.render(s,c)}})"""
code = subprocess.run([str(esbuild), "--bundle", "--loader=js"], input=js, capture_output=True, text=True,
                      encoding="utf-8", check=True)
Path(args.out).parent.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=browser, args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = b.new_page(viewport={"width": 1440, "height": 840})
    page.set_content('<body style="margin:0">')
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e).splitlines()[0]))
    page.add_script_tag(content=code.stdout)
    page.screenshot(path=args.out)
    b.close()
if errors:
    sys.exit(f"the module failed in the browser (is --export the right name?): {errors[0]}")
print(f"sheet written to {args.out}")
