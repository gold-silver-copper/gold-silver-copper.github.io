//! Static content for the pages that are not about Grift: the home page,
//! the works list and the Ruthenian orthography.

/// The analav of the great schema, drawn for a terminal grid: the
/// three-barred cross on Golgotha, the spear and the reed beside it, and the
/// abbreviations embroidered around it.
pub const ANALAV: &[&str] = &[
    "     ЦРЬ           СЛВЫ    ",
    "           ━━╋━━           ",
    "   ІС        ┃        ХС   ",
    "       ━━━━━━╋━━━━━━       ",
    "    К        ┃        Т    ",
    "     ╲       ┃       ╱     ",
    "      ╲    ▔▔╋▁▁    ╱      ",
    "   НИ  ╲     ┃     ╱  КА   ",
    "        ╲    ┃    ╱        ",
    "    МЛ   ╲   ┃   ╱   РБ    ",
    "        ┏━━━━┻━━━━┓        ",
    "      ┏━┛  Г   Г  ┗━┓      ",
    "    ┏━┛             ┗━┓    ",
    "    ┗━━━━━  Г А  ━━━━━┛    ",
];

/// For grids too narrow for [`ANALAV`].
pub const ANALAV_SMALL: &[&str] = &[
    "  ━╋━  ",
    "ІС ┃ ХС",
    "━━━╋━━━",
    "НИ ┃ КА",
    "  ▔╋▁  ",
    "   ┃   ",
];

/// What the letters on the analav abbreviate.
pub const ANALAV_LEGEND: &[(&str, &str)] = &[
    ("ЦРЬ СЛВЫ", "King of Glory"),
    ("ІС ХС", "Jesus Christ"),
    ("НИ КА", "conquers"),
    ("К · Т", "the spear and the reed"),
    ("МЛ РБ", "the place of the skull became paradise"),
    ("ГГ", "Mount Golgotha"),
    ("ГА", "the head of Adam"),
];

pub const GREETING: &str = "\
I am glad you have found my website. Here you can find information about my current and past projects, as well as links to things I find interesting. Use the tabs at the top of the screen to explore the site. Thank you and have a nice day.";

pub const HOME_ROOMS: &[(&str, &str)] = &[
    ("Works", "the software I write: terminals, languages, games, Slavic linguistics"),
    ("Ruthenian", "a Latin alphabet without diacritics for the East Slavic languages"),
    ("Grift REPL", "my Kernel-style Lisp, running here in your browser"),
    ("Grift Docs", "the language reference"),
    ("Blog", "notes on Grift, Rust and terminal interfaces"),
    ("About", "who I am, links, and how this site is made"),
    ("Effects", "a gallery of TachyonFX effects"),
];

pub const HOME_SITE: &str = "\
Everything you see is a Rust terminal UI compiled to WebAssembly and drawn as a grid of characters. There is no JavaScript framework. The cloth behind the text is an XOR texture, the oldest trick of the demoscene, which happens to draw the same lozenges as East Slavic cross-stitch. It is coloured like the great schema: red and bone-white thread on black.";

/// The line that scrolls along the bottom of the screen.
pub const SCROLLER: &str = "\
grift.rs  ╬  gold · silver · copper  ╬  Господи Іисусе Христе, Сыне Божій, помилуй мя грѣшнаго  ╬  rust · lisp · terminals · slavic tongues  ╬  greets to ratatui · ratzilla · tachyonfx · john shutt  ╬  ";

/// Groups of (name, url, description).
pub const WORKS: &[(&str, &[(&str, &str, &str)])] = &[
    (
        "Terminals",
        &[
            (
                "egui_ratatui",
                "https://github.com/gold-silver-copper/egui_ratatui",
                "A ratatui backend that is also an egui widget. Deploy on the web with WASM or ship natively with bevy, macroquad or eframe.",
            ),
            (
                "soft_ratatui",
                "https://github.com/gold-silver-copper/soft_ratatui",
                "A software renderer for ratatui.",
            ),
            (
                "koh",
                "https://github.com/gold-silver-copper/koh",
                "A peer-to-peer remote shell, inspired by mosh.",
            ),
            (
                "CuTTY",
                "https://github.com/gold-silver-copper/CuTTY",
                "A wgpu powered terminal emulator, pronounced \"cutie\".",
            ),
            (
                "fux",
                "https://github.com/gold-silver-copper/fux",
                "An agent native multiplexer with a mosh-grade peer-to-peer attach path.",
            ),
            (
                "ghtui",
                "https://github.com/gold-silver-copper/ghtui",
                "A keyboard-driven terminal client for GitHub.",
            ),
            (
                "ck",
                "https://github.com/gold-silver-copper/ck",
                "A read-only terminal imageboard browser.",
            ),
            (
                "bevy_terminal",
                "https://github.com/gold-silver-copper/bevy_terminal",
                "A ratatui backend rendered entirely with Bevy UI and Bevy text.",
            ),
        ],
    ),
    (
        "Languages",
        &[
            (
                "grift",
                "https://github.com/gold-silver-copper/grift",
                "A no_std, no_alloc, no_unsafe Lisp for bare-metal devices. It runs the REPL on this site.",
            ),
            (
                "scam",
                "https://github.com/gold-silver-copper/scam",
                "A static Lisp for Rust with programmable S-expression rewriting.",
            ),
        ],
    ),
    (
        "Slavic and other tongues",
        &[
            (
                "ruthenian",
                "https://github.com/gold-silver-copper/ruthenian",
                "Code for the Ruthenian orthography described on the Ruthenian tab.",
            ),
            (
                "church-slavonic",
                "https://github.com/gold-silver-copper/church-slavonic",
                "Fast, offline Old Church Slavonic inflection for Rust.",
            ),
            (
                "interslavic",
                "https://github.com/gold-silver-copper/interslavic",
                "Interslavic utilities in Rust.",
            ),
            (
                "Slovowiki",
                "https://github.com/gold-silver-copper/Slovowiki",
                "An evidence-based Interslavic candidate-generation engine with a Proto-Slavic rule engine.",
            ),
            (
                "sound-law",
                "https://github.com/gold-silver-copper/sound-law",
                "A declarative, capture-aware sound-change engine for Rust.",
            ),
            (
                "flexion",
                "https://github.com/gold-silver-copper/flexion",
                "Learn an inflection crate for any language from a grammar description and Wiktionary.",
            ),
            (
                "english",
                "https://github.com/gold-silver-copper/english",
                "A procedural English conjugation library.",
            ),
        ],
    ),
    (
        "Games and demos",
        &[
            (
                "pustynnik",
                "https://github.com/gold-silver-copper/pustynnik",
                "An Old Church Slavonic reimagining of Rogue 5.4.5.",
            ),
            (
                "mrzavec",
                "https://github.com/gold-silver-copper/mrzavec",
                "A Rust/Bevy rewrite of Rogue 5.4.5.",
            ),
            (
                "tcdemo",
                "https://github.com/gold-silver-copper/tcdemo",
                "TERMINAL COLLECTIVE: a demo of classic terminals in a lab at night, raymarched in Rust and WGSL, to a chip-and-dubstep score.",
            ),
            (
                "gameta-open",
                "https://github.com/gold-silver-copper/gameta-open",
                "A pure-Rust engine with games, procedural audio, demoscene demos and scripted real-time films.",
            ),
            (
                "bevy_noodle",
                "https://github.com/gold-silver-copper/bevy_noodle",
                "A generic, typed node graph editor for Bevy UI.",
            ),
        ],
    ),
];

pub const RUTHENIAN_INTRO: &[&str] = &[
    "The word 'Ruthenia' comes from Latin, and historically referred to all Eastern Slavs. In the modern day this would encompass Russians, Ukrainians, Belarusians, and Rusyns, and we can refer to them collectively as 'Ruthenians'. Ruthenians have languages which are all very similar to each other, and mutual intelligibility is very high. Traditionally the Ruthenians use variations of the Cyrillic alphabet to write their languages, but there have been times during which a Ruthenian language was written in a Latin derived alphabet, typically Polish.",
    "In the modern day, usage of the Latin alphabet is very important for the success of a language. The Latin alphabet is the most fundamental script for computers, with the ASCII standard encompassing only the Latin script. The prevalence of English in science and as the global language means that many new words which are introduced into Ruthenian languages are introduced from English, a language using the Latin script. Words can be loaned more easily and in a cleaner fashion if languages use the same script. Using the Latin script would help Ruthenia progress technologically and integrate better into the West.",
    "Other Slavic languages already use the Latin script but with diacritics. Diacritics are not good for computers because they require using language encodings other than ASCII. Within Unicode, glyphs which are visually the same can have different code points, meaning that during text processing they can be confused. This is important when training AI or doing other NLP work, as it can significantly worsen results if not properly accounted for. In my personal experience, when texting on a phone or writing on a keyboard, having to add diacritics can significantly slow down my typing speed. And programming languages rarely allow characters with diacritics to be used in code. These various examples demonstrate that even when using a Latin script, adding diacritics can hamper technological adoption.",
    "Thus I propose a Latin script for the Ruthenian languages which has no diacritics. It is inspired by the Polish alphabet, the Serbo-Croatian Latin script, and my observations of how Ruthenian netizens type.",
];

/// Genesis 1:1-4 in the proposed orthography.
pub const RUTHENIAN_SAMPLE: &str = "\
V naczalje sotvoril Bog njebo i zjemlju. Zjemlje zze byla bjezvidna i pusta, i tjma nad bjezdnoju, i Duh bozzij nosilsja nad vodoju. I skazal Bog: da budjet svjet. I stal svjet. I uvidjel Bog svjet, czto on horosz, i otdjelil Bog svjet ot tjmy.";

pub const RUTHENIAN_RULES: &[&str] = &[
    "[1] At the beginning of a word, JE is JE, and E is E. But in the middle of a word, JE can be written as E. This is because E in the middle of a word is relatively rare. You could even write E in the middle of a word as 'E, that is Apostrophe E. This does not apply after a vowel. Examples: Denj, Beloje.",
    "[2] When independent Cyrillic letters would combine, once transliterated, into a Latin digraph, they are separated by the apostrophe. Examples: ЦЗ = C'Z, СЗ = S'Z, ЗЗ = Z'Z, ЙА = J'A.",
];

pub const RUTHENIAN_GRAMMAR: &str = "\
Ruthenian languages have 7 noun cases, 3 genders and 2 numbers. Verbs are perfect or imperfect and can be made past or future using prefixes.";

/// One letter of the Ruthenian alphabet and what it stands for.
pub struct Letter {
    pub latin: &'static str,
    /// The letter's name or a word that shows it.
    pub name: &'static str,
    pub russian: &'static str,
    pub russian_word: &'static str,
    pub ukrainian: &'static str,
    pub ukrainian_word: &'static str,
    pub belarusian: &'static str,
}

const fn letter(
    latin: &'static str,
    name: &'static str,
    russian: &'static str,
    russian_word: &'static str,
    ukrainian: &'static str,
    ukrainian_word: &'static str,
    belarusian: &'static str,
) -> Letter {
    Letter {
        latin,
        name,
        russian,
        russian_word,
        ukrainian,
        ukrainian_word,
        belarusian,
    }
}

pub const ALPHABET: &[Letter] = &[
    letter("A", "azj", "А", "apjeljsin", "А", "abetka", "А"),
    letter("B", "buki", "Б", "baboczka", "Б", "baraban", "Б"),
    letter("C", "cy", "Ц", "cvjetok", "Ц", "cerkva", "Ц"),
    letter("CZ", "czelovjek", "Ч", "czasy", "Ч", "czaj", "Ч"),
    letter("D", "dobro", "Д", "dom", "Д", "desj", "Д"),
    letter("E", "etimologija", "Э", "eto", "Е", "energija", "Э"),
    letter("F", "filosofija", "Ф", "fioljetovyj", "Ф", "fotoaparat", "Ф"),
    letter("G", "glagolj", "Г", "gorod", "Г", "govoryty", "Г"),
    letter("G'", "g'reczka", "-", "", "Ґ", "g'ulja", "-"),
    letter("H", "hjer'", "Х", "hitryj", "Х", "hlib", "Х"),
    letter("I", "industrija", "И", "igra", "І", "igraszka", "І"),
    letter("J", "jerusalem", "Й/Ь", "daj bytj", "Й/Ь", "joga denj", "Й/Ь"),
    letter("K", "kalendari", "К", "kot", "К", "knyzzka", "К"),
    letter("L", "lupus", "Л", "lisa", "Л", "lev", "Л"),
    letter("M", "mjod", "М", "maslo", "М", "moloko", "М"),
    letter("N", "", "Н", "nos", "Н", "nozznyci", "Н"),
    letter("O", "odin", "О", "oczjenj", "О", "ogirok", "О"),
    letter("P", "pjatj", "П", "pastj", "П", "prapor", "П"),
    letter("Q", "", "-", "", "-", "", "-"),
    letter("R", "rusalija", "Р", "rusalka", "Р", "rycar", "Р"),
    letter("S", "", "С", "sutj", "С", "sumka", "С"),
    letter("SZ", "szestj", "Ш", "szustryj", "Ш", "szapka", "Ш"),
    letter("SZCZ", "", "Щ", "szczjenok", "Щ", "szczitka", "ШЧ"),
    letter("T", "tri", "Т", "tvaritj", "Т", "telefon", "Т"),
    letter("U", "", "У", "utro", "У", "ukrajina", "У"),
    letter("V", "vjedi", "В", "vozduh", "В", "vil", "В"),
    letter("W", "werewolf", "-", "", "-", "", "Ў"),
    letter("X", "", "-", "", "-", "", "-"),
    letter("Y", "", "Ы", "myszka", "И", "dytyna", "Ы"),
    letter("Z", "", "З", "zuby", "З", "zabavka", "З"),
    letter("ZZ", "", "Ж", "zzoltyj", "Ж", "zzaba", "Ж"),
    letter("'", "apostrof", "Ъ", "s'jel", "'", "m'jaso", "—"),
    letter("JA", "", "Я", "ja", "Я", "jabluko", "Я"),
    letter("JE", "", "Е", "jenot", "Є", "jevropa", "Е"),
    letter("JO", "", "Ё", "jolka", "-", "", "Ё"),
    letter("JU", "", "Ю", "jubka", "Ю", "jupiter", "Ю"),
    letter("JI", "", "-", "", "Ї", "krajina", "-"),
];
