#!/usr/bin/env python3
"""Writes Mica's iOS tokens and icons from the design.

The design is the Vellum project Mica. Export it, then point this at the folder:

    /Applications/Vellum.app/Contents/MacOS/vellum export Mica /tmp/mica-design
    ios/tools/generate.py /tmp/mica-design

It writes ios/Sources/Mica/Generated/Tokens.swift (every colour token in each
theme, and the number tokens as the `ios` theme gives them) and
ios/Sources/Mica/Resources/Icons.xcassets with Generated/Icons.swift (the
project's symbols/ folder, one template image an icon).

Colours are resolved as Vellum resolves them, so a hex here is the hex the
design's boards are drawn in: oklch() clipped to sRGB, mix() in Oklab.
"""
import json, math, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "Sources", "Mica")

# The themes an app can pick, and the theme of the design each palette is.
PALETTES = ["light", "dark", "slate", "grove", "rose"]


def from_oklab(L, a, b):
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
           -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
           -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s]
    out = []
    for v in lin:
        c = min(1.0, max(0.0, v))
        out.append(c * 12.92 if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055)
    return out


def cbrt(x):
    return x ** (1 / 3)


def to_oklab(rgb):
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    l = cbrt(0.4122214708 * lin[0] + 0.5363325363 * lin[1] + 0.0514459929 * lin[2])
    m = cbrt(0.2119034982 * lin[0] + 0.6806995451 * lin[1] + 0.1073969566 * lin[2])
    s = cbrt(0.0883024619 * lin[0] + 0.2817188376 * lin[1] + 0.6299787005 * lin[2])
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s]


class Design:
    def __init__(self, folder):
        base = json.load(open(os.path.join(folder, "foundations.json")))
        ios = json.load(open(os.path.join(folder, "ios", "foundations.json")))
        self.tokens = {**base["tokens"], **ios["tokens"]}
        self.themes = {**base["themes"], **ios["themes"]}

    def written(self, name, theme):
        """A token's value as the theme, or what it extends, or the base writes it."""
        seen = set()
        while theme and theme not in seen:
            seen.add(theme)
            one = self.themes.get(theme, {})
            if name in one.get("values", {}):
                return one["values"][name]
            theme = one.get("extends")
        return self.tokens[name]

    def colour(self, text, theme):
        """[r, g, b, a], each 0 to 1."""
        text = text.strip()
        if text.startswith("mix(") and text.endswith(")"):
            a, b, share = text[4:-1].split()
            a, b, t = self.colour(a, theme), self.colour(b, theme), float(share.rstrip("%")) / 100
            la, lb = to_oklab(a[:3]), to_oklab(b[:3])
            return from_oklab(*[x + (y - x) * t for x, y in zip(la, lb)]) + [a[3] + (b[3] - a[3]) * t]
        alpha = 1.0
        m = re.fullmatch(r"(.+)/([\d.]+)", text)
        if m:
            text, alpha = m[1], float(m[2]) / 100
        if text.startswith("$"):
            c = self.colour(self.written(text[1:], theme), theme)
            return c[:3] + [c[3] * alpha]
        if text.startswith("#"):
            digits = text[1:]
            if len(digits) == 3:
                digits = "".join(d * 2 for d in digits)
            v = [int(digits[i:i + 2], 16) / 255 for i in range(0, len(digits), 2)]
            return v[:3] + [(v[3] if len(v) > 3 else 1.0) * alpha]
        m = re.fullmatch(r"oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)", text)
        if not m:
            sys.exit(f"{text!r} isn't a colour this reads")
        L, C, H = float(m[1]) / 100, float(m[2]), math.radians(float(m[3]))
        return from_oklab(L, C * math.cos(H), C * math.sin(H)) + [alpha]

    def number(self, name, theme="ios"):
        v = self.written(name, theme)
        while isinstance(v, str) and v.startswith("$"):
            v = self.written(v[1:], theme)
        return v

    def is_colour(self, name):
        v = self.tokens[name]
        while isinstance(v, str) and v.startswith("$"):
            v = self.tokens[v[1:]]
        return isinstance(v, str) and (v.startswith(("oklch(", "#", "mix(")))


def camel(name):
    parts = name.split("-")
    return parts[0] + "".join(p[:1].upper() + p[1:] for p in parts[1:])


def colour_case(name):
    """color-danger-text → dangerText; ios-cell → cell; neutral-9 → neutral9."""
    if name == "focus-ring-color":
        return "focusRing"
    for prefix in ("color-", "ios-"):
        if name.startswith(prefix):
            name = name[len(prefix):]
    return camel(name)


def hex8(c):
    r, g, b, a = [round(v * 255) for v in c]
    return f"0x{r:02X}{g:02X}{b:02X}{a:02X}"


def write_tokens(design):
    colours = [n for n in design.tokens if design.is_colour(n)]
    lines = ["// Written by ios/tools/generate.py from the Vellum project Mica. Don't edit it: change the",
             "// design, export it, and run the script again.",
             "",
             "/// A colour of the design, by its token. `MicaTheme` gives each a value.",
             "public enum MicaColor: Int, CaseIterable, Sendable {"]
    for n in colours:
        lines.append(f"    /// `${n}`")
        lines.append(f"    case {colour_case(n)}")
    lines += ["}", "", "extension MicaPalette {"]
    for theme in PALETTES:
        lines.append(f"    /// The design's `{theme}` theme, as sRGB `0xRRGGBBAA`, in the order of `MicaColor`.")
        lines.append(f"    static let {theme} = MicaPalette([")
        for n in colours:
            lines.append(f"        {hex8(design.colour(design.written(n, theme), theme))},  // {n}")
        lines.append("    ])")
    lines += ["}", ""]

    groups = {
        "MicaSpace": ("space-", "Distances: padding, gaps and margins."),
        "MicaRadius": ("radius-", "Corner radii."),
        "MicaControlHeight": ("control-height", "The height of a control at each size."),
        "MicaTextSize": ("text-", "Text sizes at the default Dynamic Type size. `MicaText` is these as fonts that scale."),
    }
    for type_name, (prefix, doc) in groups.items():
        lines += [f"/// {doc}", f"public enum {type_name} {{"]
        for n in design.tokens:
            if not n.startswith(prefix) and not n.startswith("ios-" + prefix):
                continue
            if design.is_colour(n) or not isinstance(design.number(n), (int, float)):
                continue
            short = n.removeprefix("ios-").removeprefix(prefix).lstrip("-") or "regular"
            short = {"2xs": "xxs", "2xl": "xxl"}.get(short, short)
            lines.append(f"    /// `${n}`")
            lines.append(f"    public static let {camel(short)}: CGFloat = {design.number(n)}")
        lines += ["}", ""]
    lines += ["/// Sizes that belong to one component.", "public enum MicaMetric {"]
    for n in ("ios-row-height", "ios-sheet-radius"):
        lines.append(f"    /// `${n}`")
        lines.append(f"    public static let {colour_case(n)}: CGFloat = {design.number(n)}")
    lines += ["}", ""]
    path = os.path.join(OUT, "Generated", "Tokens.swift")
    open(path, "w").write("import CoreGraphics\n\n" + "\n".join(lines))
    return len(colours)


def write_icons(folder):
    source = os.path.join(folder, "symbols")
    catalog = os.path.join(OUT, "Resources", "Icons.xcassets")
    shutil.rmtree(catalog, ignore_errors=True)
    os.makedirs(catalog)
    json.dump({"info": {"author": "xcode", "version": 1}}, open(os.path.join(catalog, "Contents.json"), "w"), indent=2)
    names = sorted(f[:-4] for f in os.listdir(source) if f.endswith(".svg"))
    for name in names:
        imageset = os.path.join(catalog, name + ".imageset")
        os.makedirs(imageset)
        # The asset's size in points is the SVG's own: 20, the size of a bar item's glyph, so
        # a toolbar, which draws an image as it is, draws it right. Everything else sizes it
        # itself; a tab, which the design has at 24, takes `MicaIcon.tabImage`.
        svg = open(os.path.join(source, name + ".svg")).read()
        if 'width="' not in svg.split(">", 1)[0]:
            svg = svg.replace("<svg ", '<svg width="20" height="20" ', 1)
        open(os.path.join(imageset, name + ".svg"), "w").write(svg)
        json.dump({
            "images": [{"filename": name + ".svg", "idiom": "universal"}],
            "info": {"author": "xcode", "version": 1},
            "properties": {"preserves-vector-representation": True, "template-rendering-intent": "template"},
        }, open(os.path.join(imageset, "Contents.json"), "w"), indent=2)
    lines = ["// Written by ios/tools/generate.py from the Vellum project Mica's symbols. Don't edit it.",
             "",
             "extension MicaIcon {"]
    for name in names:
        ident = camel(name.replace(".", "-"))
        if ident in ("return", "switch", "case", "default", "repeat"):
            ident = f"`{ident}`"
        lines.append(f'    public static let {ident} = MicaIcon("{name}")')
    lines += ["", "    /// Every icon, in name order.", "    public static let all: [MicaIcon] = ["]
    for name in names:
        lines.append(f'        MicaIcon("{name}"),')
    lines += ["    ]", "}", ""]
    open(os.path.join(OUT, "Generated", "Icons.swift"), "w").write("\n".join(lines))
    return len(names)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    design = Design(sys.argv[1])
    os.makedirs(os.path.join(OUT, "Generated"), exist_ok=True)
    print(f"{write_tokens(design)} colours in {len(PALETTES)} themes, {write_icons(sys.argv[1])} icons")
