#!/usr/bin/env python3
"""Compile vector glyph outlines from fonts/MonomakhUnicode.otf into glyphs.js.

Uses libfreetype.so.6 via ctypes (zero third-party Python dependencies) to
decompose every Church Slavonic character used on the Great Schema cloth
into compact integer-quantized closed polygon contours (1000-unit em box,
baseline at y = 0, y upwards).
"""
import ctypes
import ctypes.util
import json
import math
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONT_PATH = ROOT / "fonts" / "MonomakhUnicode.otf"
OUT_PATH = ROOT / "glyphs.js"

WORDS = [
    "ІС", "ХС", "НИ", "КА", "ЦРЬ", "СЛВЫ", "МЛ", "РБ",
    "К", "Т", "Г", "Г А", "Ф", "Х", "П", "А", "Ѡ",
]

PRAYERS = [
    ["СВѦТЫЙ БОЖЕ", "СВѦТЫЙ КРѢПКІЙ", "СВѦТЫЙ БЕЗСМЕРТНЫЙ", "ПОМИЛУЙ НАСЪ"],
    ["ГОСПОДИ ІИСУСЕ ХРІСТЕ", "СЫНЕ БОЖІЙ", "ПОМИЛУЙ МѦ ГРѢШНАГО"],
    ["КРЕСТУ ТВОЕМУ", "ПОКЛАНѦЕМСѦ ВЛАДЫКО", "И СВѦТОЕ ВОСКРЕСЕНІЕ", "ТВОЕ СЛАВИМЪ"],
    ["ДА ВОСКРЕСНЕТЪ БОГЪ", "И РАСТОЧАТСѦ ВРАЗИ ЕГО"],
    ["СВѦТЪ СВѦТЪ СВѦТЪ", "ГОСПОДЬ САВАОѲЪ", "ИСПОЛНЬ НЕБО И ЗЕМЛѦ", "СЛАВЫ ТВОЕѦ"],
    ["РАДУЙСѦ ЧЕСТНЫЙ", "И ЖИВОТВОРѦЩІЙ КРЕСТЕ", "ПРОГОНѦЙ БѢСЫ", "СИЛОЮ ТВОЕЮ"],
    # Running Psalter — Psalm 90 (91), Great Schema psalm of protection
    [
        "ЖИВЫЙ ВЪ ПОМОЩИ ВЫШНѦГО",
        "ВЪ КРОВѢ БОГА НЕБЕСНАГО ВОДВОРИТСѦ",
        "РЕЧЕТЪ ГОСПОДЕВИ ЗАСТУПНИКЪ МОЙ ЕСИ",
        "И ПРИБѢЖИЩЕ МОЕ БОГЪ МОЙ",
        "И УПОВАЮ НА НЕГО",
    ],
    # Running Psalter — Psalm 50 (51), Miserere
    [
        "ПОМИЛУЙ МѦ БОЖЕ",
        "ПО ВЕЛИЦѢЙ МИЛОСТИ ТВОЕЙ",
        "И ПО МНОЖЕСТВУ ЩЕДРОТЪ ТВОИХЪ",
        "ОЧИСТИ БЕЗЗАКОНІЕ МОЕ",
        "СЕРДЦЕ ЧИСТО СОЗИЖДИ ВО МНѢ БОЖЕ",
    ],
    # Running Psalter — Psalm 26 (27), Light and Salvation
    [
        "ГОСПОДЬ ПРОСВѢЩЕНІЕ МОЕ",
        "И СПАСИТЕЛЬ МОЙ",
        "КОГО УБОЮСѦ",
        "ГОСПОДЬ ЗАЩИТИТЕЛЬ ЖИВОТА МОЕГО",
    ],
    # Running Psalter — Psalm 102 (103), Doxology
    [
        "БЛАГОСЛОВИ ДУШЕ МОѦ ГОСПОДА",
        "И ВСѦ ВНУТРЕННѦѦ МОѦ",
        "ИМѦ СВѦТОЕ ЕГО",
    ],
    # Cherubic Hymn
    [
        "ИЖЕ ХЕРУВИМЫ ТАЙНО ОБРАЗУЮЩЕ",
        "И ЖИВОТВОРѦЩЕЙ ТРОИЦѢ",
        "ТРИСВѦТУЮ ПѢСНЬ ПРИПѢВАЮЩЕ",
        "АЛЛИЛУІА АЛЛИЛУІА АЛЛИЛУІА",
    ],
    # Troparion of the Holy Cross
    [
        "СПАСИ ГОСПОДИ ЛЮДИ ТВОѦ",
        "И БЛАГОСЛОВИ ДОСТОѦНІЕ ТВОЕ",
        "ПОБѢДЫ ПРАВОСЛАВНЫМЪ ДАРУѦ",
        "И ТВОЕ СОХРАНѦѦ КРЕСТОМЪ ТВОИМЪ ЖИТЕЛЬСТВО",
    ],
    # Phos Hilaron (O Gladsome Light)
    [
        "СВѢТЕ ТИХІЙ СВѦТЫѦ СЛАВЫ",
        "БЕЗСМЕРТНАГО ОТЦА НЕБЕСНАГО",
        "СВѦТАГО БЛАЖЕННАГО ІИСУСЕ ХРІСТЕ",
        "ПОЕМЪ ОТЦА СЫНА И СВѦТАГО ДУХА БОГА",
    ],
    # Paschal Troparion
    [
        "ХРІСТОСЪ ВОСКРЕСЕ ИЗЪ МЕРТВЫХЪ",
        "СМЕРТІЮ СМЕРТЬ ПОПРАВЪ",
        "И СУЩЫМЪ ВО ГРОБѢХЪ",
        "ЖИВОТЪ ДАРОВАВЪ",
    ],
    # Psalm 22 (23)
    [
        "ГОСПОДЬ ПАСЕТЪ МѦ И НИЧТОЖЕ МѦ ЛИШИТЪ",
        "НА МѢСТѢ ЗЛАЧНѢ ТАМО ВСЕЛИ МѦ",
        "НА ВОДѢ ПОКОЙНѢЙ ВОСПИТА МѦ",
        "ДУШУ МОЮ ОБРАТИ",
    ],
    # Psalm 117 (118)
    [
        "СЕЙ ДЕНЬ ЕГОЖЕ СОТВОРИ ГОСПОДЬ",
        "ВОЗРАДУЕМСѦ И ВОЗВЕСЕЛИМСѦ ВОНЬ",
        "БЛАГОСЛОВЕНЪ ГРѦДЫЙ ВО ИМѦ ГОСПОДНЕ",
        "БОГЪ ГОСПОДЬ И ѦВИСѦ НАМЪ",
    ],
    # Psalm 148 (Laudate)
    [
        "ХВАЛИТЕ ГОСПОДА СЪ НЕБЕСЪ",
        "ХВАЛИТЕ ЕГО ВЪ ВЫШНИХЪ",
        "ХВАЛИТЕ ЕГО ВСИ АНГЕЛИ ЕГО",
        "ХВАЛИТЕ ЕГО СОЛНЦЕ И ЛУНА",
    ],
    # Beatitudes
    [
        "БЛАЖЕНИ НИЩІИ ДУХОМЪ",
        "ѦКО ТѢХЪ ЕСТЬ ЦАРСТВІЕ НЕБЕСНОЕ",
        "БЛАЖЕНИ ЧИСТІИ СЕРДЦЕМЪ",
        "ѦКО ТІИ БОГА УЗРѦТЪ",
    ],
    # Great Doxology
    [
        "СЛАВА ВЪ ВЫШНИХЪ БОГУ",
        "И НА ЗЕМЛИ МИРЪ",
        "ВЪ ЧЕЛОВѢЦѢХЪ БЛАГОВОЛЕНІЕ",
        "ХВАЛИМЪ ТѦ БЛАГОСЛОВИМЪ ТѦ",
    ],
    # Heavenly King
    [
        "ЦАРЮ НЕБЕСНЫЙ УТѢШИТЕЛЮ",
        "ДУШЕ ИСТИНЫ ИЖЕ ВЕЗДѢ СЫЙ",
        "И ВСѦ ИСПОЛНѦѦЙ",
        "ПРІИДИ И ВСЕЛИСѦ ВЪ НЫ",
    ],
]

# Extra liturgical characters & full Church Slavonic + Ruthenian Cyrillic uppercase set.
EXTRA_CHARS = "☦✝·АБВГДЕЁЖЅЗИІЇЙКЛМНОПРСТУФХѠЦЧШЩЪЫЬѢЭЄЮЯѦѨѬѮѰѲѴҐ"


class FT_Vector(ctypes.Structure):
    _fields_ = [("x", ctypes.c_long), ("y", ctypes.c_long)]


class FT_Outline(ctypes.Structure):
    _fields_ = [
        ("n_contours", ctypes.c_short),
        ("n_points", ctypes.c_short),
        ("points", ctypes.POINTER(FT_Vector)),
        ("tags", ctypes.c_char_p),
        ("contours", ctypes.POINTER(ctypes.c_short)),
        ("flags", ctypes.c_int),
    ]


MoveToFunc = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(FT_Vector), ctypes.c_void_p)
LineToFunc = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(FT_Vector), ctypes.c_void_p)
ConicToFunc = ctypes.CFUNCTYPE(
    ctypes.c_int, ctypes.POINTER(FT_Vector), ctypes.POINTER(FT_Vector), ctypes.c_void_p
)
CubicToFunc = ctypes.CFUNCTYPE(
    ctypes.c_int,
    ctypes.POINTER(FT_Vector),
    ctypes.POINTER(FT_Vector),
    ctypes.POINTER(FT_Vector),
    ctypes.c_void_p,
)


class FT_Outline_Funcs(ctypes.Structure):
    _fields_ = [
        ("move_to", MoveToFunc),
        ("line_to", LineToFunc),
        ("conic_to", ConicToFunc),
        ("cubic_to", CubicToFunc),
        ("shift", ctypes.c_int),
        ("delta", ctypes.c_long),
    ]


# FreeType struct offsets (64-bit Linux): query face->units_per_EM, face->glyph,
# glyph->advance.x and glyph->outline safely by reading via FT_Get_Glyph!
# Even cleaner: use FT_Load_Glyph with FT_LOAD_NO_SCALE (1 << 0) + FT_Get_Glyph
# + FT_Glyph_To_Bitmap? No, FT_OutlineGlyphRec has outline right after FT_GlyphRec!
# Let's verify struct sizes directly with FreeType API calls so we never guess offsets.
class FT_Generic(ctypes.Structure):
    _fields_ = [("data", ctypes.c_void_p), ("finalizer", ctypes.c_void_p)]


class FT_BBox(ctypes.Structure):
    _fields_ = [
        ("xMin", ctypes.c_long),
        ("yMin", ctypes.c_long),
        ("xMax", ctypes.c_long),
        ("yMax", ctypes.c_long),
    ]


class FT_GlyphRec(ctypes.Structure):
    _fields_ = [
        ("library", ctypes.c_void_p),
        ("clazz", ctypes.c_void_p),
        ("format", ctypes.c_uint),
        ("advance", FT_Vector),
    ]


class FT_OutlineGlyphRec(ctypes.Structure):
    _fields_ = [
        ("root", FT_GlyphRec),
        ("outline", FT_Outline),
    ]


# Partial FT_FaceRec up to glyph slot (standard FreeType 2 ABI, stable since 2.0)
class FT_FaceRec(ctypes.Structure):
    _fields_ = [
        ("num_faces", ctypes.c_long),
        ("face_index", ctypes.c_long),
        ("face_flags", ctypes.c_long),
        ("style_flags", ctypes.c_long),
        ("num_glyphs", ctypes.c_long),
        ("family_name", ctypes.c_char_p),
        ("style_name", ctypes.c_char_p),
        ("num_fixed_sizes", ctypes.c_int),
        ("available_sizes", ctypes.c_void_p),
        ("num_charmaps", ctypes.c_int),
        ("charmaps", ctypes.c_void_p),
        ("generic", FT_Generic),
        ("bbox", FT_BBox),
        ("units_per_EM", ctypes.c_ushort),
        ("ascender", ctypes.c_short),
        ("descender", ctypes.c_short),
        ("height", ctypes.c_short),
        ("max_advance_width", ctypes.c_short),
        ("max_advance_height", ctypes.c_short),
        ("underline_position", ctypes.c_short),
        ("underline_thickness", ctypes.c_short),
        ("glyph", ctypes.c_void_p),
    ]


def flatten_quad(p0, p1, p2, tol=7.0):
    """Adaptive subdivision of quadratic Bezier."""
    mx = (p0[0] + 2 * p1[0] + p2[0]) * 0.25
    my = (p0[1] + 2 * p1[1] + p2[1]) * 0.25
    lx = (p0[0] + p2[0]) * 0.5
    ly = (p0[1] + p2[1]) * 0.5
    if math.hypot(mx - lx, my - ly) <= tol:
        return [p2]
    q0 = ((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5)
    q1 = ((p1[0] + p2[0]) * 0.5, (p1[1] + p2[1]) * 0.5)
    mid = ((q0[0] + q1[0]) * 0.5, (q0[1] + q1[1]) * 0.5)
    return flatten_quad(p0, q0, mid, tol) + flatten_quad(mid, q1, p2, tol)


def flatten_cubic(p0, p1, p2, p3, tol=7.0):
    """Adaptive subdivision of cubic Bezier."""
    dx = p3[0] - p0[0]
    dy = p3[1] - p0[1]
    d2 = abs((p1[0] - p3[0]) * dy - (p1[1] - p3[1]) * dx)
    d3 = abs((p2[0] - p3[0]) * dy - (p2[1] - p3[1]) * dx)
    if (d2 + d3) ** 2 <= tol * tol * (dx * dx + dy * dy + 1e-6):
        return [p3]
    p01 = ((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5)
    p12 = ((p1[0] + p2[0]) * 0.5, (p1[1] + p2[1]) * 0.5)
    p23 = ((p2[0] + p3[0]) * 0.5, (p2[1] + p3[1]) * 0.5)
    p012 = ((p01[0] + p12[0]) * 0.5, (p01[1] + p12[1]) * 0.5)
    p123 = ((p12[0] + p23[0]) * 0.5, (p12[1] + p23[1]) * 0.5)
    mid = ((p012[0] + p123[0]) * 0.5, (p012[1] + p123[1]) * 0.5)
    return flatten_cubic(p0, p01, p012, mid, tol) + flatten_cubic(mid, p123, p23, p3, tol)


def main():
    ft = ctypes.CDLL(ctypes.util.find_library("freetype"))
    ft.FT_Init_FreeType.argtypes = [ctypes.POINTER(ctypes.c_void_p)]
    ft.FT_Done_FreeType.argtypes = [ctypes.c_void_p]
    ft.FT_New_Face.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_long, ctypes.POINTER(ctypes.c_void_p)]
    ft.FT_Done_Face.argtypes = [ctypes.c_void_p]
    ft.FT_Get_Char_Index.argtypes = [ctypes.c_void_p, ctypes.c_ulong]
    ft.FT_Get_Char_Index.restype = ctypes.c_uint
    ft.FT_Load_Glyph.argtypes = [ctypes.c_void_p, ctypes.c_uint, ctypes.c_int32]
    ft.FT_Get_Advance.argtypes = [ctypes.c_void_p, ctypes.c_uint, ctypes.c_int32, ctypes.POINTER(ctypes.c_long)]
    ft.FT_Get_Glyph.argtypes = [ctypes.c_void_p, ctypes.POINTER(ctypes.c_void_p)]
    ft.FT_Done_Glyph.argtypes = [ctypes.c_void_p]
    ft.FT_Outline_Decompose.argtypes = [ctypes.POINTER(FT_Outline), ctypes.POINTER(FT_Outline_Funcs), ctypes.c_void_p]

    lib = ctypes.c_void_p()
    face_ptr = ctypes.c_void_p()
    assert ft.FT_Init_FreeType(ctypes.byref(lib)) == 0
    assert ft.FT_New_Face(lib, str(FONT_PATH).encode("utf-8"), 0, ctypes.byref(face_ptr)) == 0

    face = ctypes.cast(face_ptr, ctypes.POINTER(FT_FaceRec)).contents
    upm = face.units_per_EM
    assert 500 <= upm <= 4096, f"Unexpected units_per_EM={upm}"
    scale = 1000.0 / upm

    FT_LOAD_NO_SCALE = 1 << 0
    FT_LOAD_NO_HINTING = 1 << 1
    FT_LOAD_NO_BITMAP = 1 << 3

    chars = sorted(
        set(
            "".join(WORDS)
            + "".join(p for pr in PRAYERS for p in pr)
            + EXTRA_CHARS
        )
    )

    glyphs = {}
    cap_top = 0

    for ch in chars:
        gid = ft.FT_Get_Char_Index(face_ptr, ord(ch))
        if gid == 0:
            if ch in EXTRA_CHARS:
                continue
            raise SystemExit(f"Missing glyph in MonomakhUnicode.otf: {ch!r} U+{ord(ch):04X}")

        err = ft.FT_Load_Glyph(face_ptr, gid, FT_LOAD_NO_SCALE | FT_LOAD_NO_HINTING | FT_LOAD_NO_BITMAP)
        assert err == 0, f"FT_Load_Glyph failed for {ch!r}: {err}"

        # Advance width in font units via FT_Get_Advance
        adv_val = ctypes.c_long(0)
        assert ft.FT_Get_Advance(face_ptr, gid, FT_LOAD_NO_SCALE, ctypes.byref(adv_val)) == 0
        adv = int(round(adv_val.value * scale))

        # Extract outline via FT_Get_Glyph -> FT_OutlineGlyphRec
        gptr = ctypes.c_void_p()
        assert ft.FT_Get_Glyph(face.glyph, ctypes.byref(gptr)) == 0
        og = ctypes.cast(gptr, ctypes.POINTER(FT_OutlineGlyphRec)).contents

        contours = []
        cur = []

        def on_move(to, _user):
            nonlocal cur
            if len(cur) >= 3:
                contours.append(cur)
            cur = [(to.contents.x * scale, to.contents.y * scale)]
            return 0

        def on_line(to, _user):
            pt = (to.contents.x * scale, to.contents.y * scale)
            if not cur or math.hypot(pt[0] - cur[-1][0], pt[1] - cur[-1][1]) > 1.0:
                cur.append(pt)
            return 0

        def on_conic(ctrl, to, _user):
            p0 = cur[-1]
            p1 = (ctrl.contents.x * scale, ctrl.contents.y * scale)
            p2 = (to.contents.x * scale, to.contents.y * scale)
            cur.extend(flatten_quad(p0, p1, p2, tol=8.0))
            return 0

        def on_cubic(c1, c2, to, _user):
            p0 = cur[-1]
            p1 = (c1.contents.x * scale, c1.contents.y * scale)
            p2 = (c2.contents.x * scale, c2.contents.y * scale)
            p3 = (to.contents.x * scale, to.contents.y * scale)
            cur.extend(flatten_cubic(p0, p1, p2, p3, tol=8.0))
            return 0

        funcs = FT_Outline_Funcs(
            MoveToFunc(on_move),
            LineToFunc(on_line),
            ConicToFunc(on_conic),
            CubicToFunc(on_cubic),
            0,
            0,
        )
        assert ft.FT_Outline_Decompose(ctypes.byref(og.outline), ctypes.byref(funcs), None) == 0
        if len(cur) >= 3:
            contours.append(cur)
        ft.FT_Done_Glyph(gptr)

        # Quantize contours to integers and drop duplicate consecutive / closing vertices.
        packed = []
        for poly in contours:
            q = []
            for x, y in poly:
                ix, iy = int(round(x)), int(round(y))
                if not q or q[-2] != ix or q[-1] != iy:
                    q.extend([ix, iy])
            if len(q) >= 6 and q[0] == q[-2] and q[1] == q[-1]:
                q = q[:-2]
            if len(q) >= 6:
                packed.append(q)
                if ch == "І":
                    cap_top = max(cap_top, max(q[1::2]))

        glyphs[ch] = [adv, packed]

    if cap_top <= 0:
        cap_top = 720

    ft.FT_Done_Face(face_ptr)
    ft.FT_Done_FreeType(lib)

    payload = {
        "cap": cap_top,
        "g": glyphs,
    }
    js = (
        "// Generated by scripts/build-glyphs.py from fonts/MonomakhUnicode.otf (SIL OFL).\n"
        "// Each entry is [advance, [[x0,y0,x1,y1,...], ...]] in a 1000-unit em box (y upwards).\n"
        f"export const GLYPHS = {json.dumps(payload, ensure_ascii=False, separators=(',', ':'))};\n"
    )
    OUT_PATH.write_text(js, encoding="utf-8")
    total_pts = sum(sum(len(c) // 2 for c in v[1]) for v in glyphs.values())
    print(
        f"Wrote {OUT_PATH.name}: {len(glyphs)} glyphs, {total_pts} vertices, "
        f"cap={cap_top}, {len(js.encode('utf-8')) / 1024:.1f} KB"
    )


if __name__ == "__main__":
    main()
