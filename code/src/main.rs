use std::cell::RefCell;
use std::rc::Rc;

use ratzilla::backend::canvas::CanvasBackendOptions;
use ratzilla::backend::dom::DomBackendOptions;
use ratzilla::backend::webgl2::{FontAtlasConfig, WebGl2BackendOptions};
use ratzilla::event::{KeyCode, KeyEvent, MouseButton, MouseEvent, MouseEventKind};
use ratzilla::ratatui::layout::{Alignment, Constraint, Layout, Position, Rect};
use ratzilla::ratatui::style::{Color, Modifier, Style, Stylize};
use ratzilla::ratatui::text::{Line, Span, Text};
use ratzilla::ratatui::widgets::{Block, BorderType, Paragraph, Wrap};
use ratzilla::ratatui::Frame;
use ratzilla::utils::call_js_function;
use ratzilla::WebRenderer;
use ratzilla::{CanvasBackend, DomBackend, WebGl2Backend};
use unicode_width::UnicodeWidthChar;
use web_sys::window;

use md_tui::nodes::root::Component;
use md_tui::nodes::textcomponent::TextNode;
use md_tui::nodes::word::WordType;

use tachyonfx::dsl::EffectDsl;
use tachyonfx::fx::{self};
use tachyonfx::{CellFilter, Duration, Effect, EffectRenderer, EffectTimer, Interpolation, Motion};

const TRAIL_INITIAL_INTENSITY: u8 = 200;
const MAX_TRAIL_LENGTH: usize = 30;
const TRAIL_FADE_RATE: u8 = 8;

// Unified layout: always use compact mobile-style sizing
const MARGIN_DIVISOR: u16 = 16;

const LINKS: &[(&str, &str, &str)] = &[
    (
        "GitHub (gold-silver-copper)",
        "https://github.com/gold-silver-copper",
        "My GitHub profile, where the projects on the Ratatui tab live.",
    ),
    (
        "Ratzilla – Terminal web apps with Rust + WASM",
        "https://github.com/ratatui/ratzilla",
        "The framework that renders this terminal UI in your browser — built on top of ratatui.",
    ),
    (
        "Ratatui – Terminal UI framework",
        "https://github.com/ratatui/ratatui",
        "The Rust TUI framework providing all the widgets, layout, and text rendering used in this terminal.",
    ),
    (
        "TachyonFX – Shader-like effects for TUIs",
        "https://github.com/ratatui/tachyonfx",
        "Provides the animated transitions and hover effects, and everything on the Effects tab.",
    ),
    (
        "WebAssembly",
        "https://webassembly.org",
        "The compilation target that makes this Rust application run in your browser.",
    ),
    (
        "Rust Programming Language",
        "https://www.rust-lang.org",
        "The language this terminal is written in.",
    ),
];

/// What the Ratatui page says before the list.
const RATATUI_INTRO: &str = "\
This tab is itself a ratatui application, compiled to WebAssembly and drawn in your browser by ratzilla. The rest of the site is not: it is plain HTML. Below are my terminal and ratatui projects; tap a name to open it on GitHub.";

/// Groups of (name, description). Each lives at
/// `https://github.com/gold-silver-copper/<name>`.
const PROJECTS: &[(&str, &[(&str, &str)])] = &[
    (
        "Ratatui backends and widgets",
        &[
            (
                "egui_ratatui",
                "A ratatui backend that is also an egui widget. Deploy on the web with WASM or ship natively with bevy, macroquad or eframe.",
            ),
            ("soft_ratatui", "A software renderer for ratatui."),
            (
                "bevy_terminal",
                "A ratatui backend rendered entirely with Bevy UI and Bevy text.",
            ),
            ("parley_ratatui", "A ratatui backend using parley for text."),
            (
                "ratatui-widgettable",
                "A ratatui table widget whose cells can contain any widget.",
            ),
            (
                "ratatui-showcase",
                "A fullscreen ratatui showcase for big monitors and projectors.",
            ),
            (
                "badger-ratatui",
                "Ratatui firmware for the GitHub Badger 2350 badge.",
            ),
            (
                "rotating_terminal",
                "A 3D vintage terminal in Bevy whose screen is a ratatui UI.",
            ),
        ],
    ),
    (
        "Terminal programs",
        &[
            ("koh", "A peer-to-peer remote shell, inspired by mosh."),
            (
                "CuTTY",
                "A wgpu powered terminal emulator, pronounced \"cutie\".",
            ),
            (
                "fux",
                "An agent native multiplexer with a mosh-grade peer-to-peer attach path.",
            ),
            ("ghtui", "A keyboard-driven terminal client for GitHub."),
            ("ck", "A read-only terminal imageboard browser."),
            (
                "tcdemo",
                "TERMINAL COLLECTIVE: a demo of classic terminals in a lab at night, raymarched in Rust and WGSL.",
            ),
        ],
    ),
];

// ---------------------------------------------------------------------------
// Expanded Effects DSL Showcase
// ---------------------------------------------------------------------------
// Each entry: (category, title, DSL expression string).
// The DSL expressions are compiled at runtime by tachyonfx::dsl::EffectDsl.
// Effects are wrapped with repeating(sequence(ping_pong(...), sleep(1500)))
// so they loop forever with a readable pause between repetitions.
// ---------------------------------------------------------------------------

struct DslShowcaseEntry {
    category: &'static str,
    title: &'static str,
    dsl: &'static str,
}

#[derive(Clone, Copy)]
struct SectionStyle {
    heading: Color,
    body: Color,
}

impl SectionStyle {
    const fn new(heading: Color, body: Color) -> Self {
        Self { heading, body }
    }
}

const BODY_TEXT_COLOR: Color = Color::Rgb(184, 176, 160);
const SUBTLE_TEXT_COLOR: Color = Color::Rgb(120, 110, 98);
const MUTED_TEXT_COLOR: Color = Color::Rgb(84, 74, 66);
const LINK_TEXT_COLOR: Color = Color::Rgb(212, 178, 96);
const GOLD: Color = Color::Rgb(207, 181, 59);
const COPPER: Color = Color::Rgb(184, 115, 51);
const SILVER: Color = Color::Rgb(214, 208, 196);
/// The red thread of the cross-stitch.
const CINNABAR: Color = Color::Rgb(196, 48, 40);
const BONE: Color = Color::Rgb(232, 226, 210);
const OXBLOOD: Color = Color::Rgb(88, 28, 24);

fn push_blank_line(lines: &mut Vec<Line<'static>>) {
    lines.push(Line::from(""));
}

fn push_styled_multiline(lines: &mut Vec<Line<'static>>, text: &str, style: Style) {
    for line in text.lines() {
        lines.push(Line::styled(line.to_owned(), style));
    }
}

fn push_section(lines: &mut Vec<Line<'static>>, title: &str, body: &str, style: SectionStyle) {
    lines.push(Line::styled(
        title.to_owned(),
        Style::default().fg(style.heading).bold(),
    ));
    push_blank_line(lines);
    push_styled_multiline(lines, body, Style::default().fg(style.body));
    push_blank_line(lines);
}

/// A divider in the shape of a prayer rope.
fn prayer_rope() -> Line<'static> {
    Line::from(vec![
        Span::styled("─•─•─•─•─", Style::default().fg(OXBLOOD)),
        Span::styled("╬", Style::default().fg(CINNABAR).bold()),
        Span::styled("─•─•─•─•─", Style::default().fg(OXBLOOD)),
    ])
    .centered()
}

fn push_bullet_list(lines: &mut Vec<Line<'static>>, items: &[&str], color: Color) {
    for item in items {
        lines.push(Line::styled((*item).to_owned(), Style::default().fg(color)));
    }
}

const DSL_SHOWCASE: &[DslShowcaseEntry] = &[
    // ── Dissolve / Coalesce ──────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Dissolve & Coalesce",
        title: "dissolve",
        dsl: "fx::dissolve(2000)",
    },
    DslShowcaseEntry {
        category: "Dissolve & Coalesce",
        title: "coalesce",
        dsl: "fx::coalesce(2000)",
    },
    DslShowcaseEntry {
        category: "Dissolve & Coalesce",
        title: "dissolve (QuadOut)",
        dsl: "fx::dissolve((2500, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Dissolve & Coalesce",
        title: "coalesce (SineOut)",
        dsl: "fx::coalesce((2500, SineOut))",
    },
    DslShowcaseEntry {
        category: "Dissolve & Coalesce",
        title: "dissolve (BounceOut)",
        dsl: "fx::dissolve((3000, BounceOut))",
    },
    DslShowcaseEntry {
        category: "Dissolve & Coalesce",
        title: "dissolve (CubicInOut)",
        dsl: "fx::dissolve((2500, CubicInOut))",
    },
    DslShowcaseEntry {
        category: "Dissolve & Coalesce",
        title: "dissolve_to amber → coalesce",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve_to(Style::default().fg(Color::Rgb(207, 181, 59)), (2000, QuadOut)),
                fx::coalesce((2000, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Dissolve & Coalesce",
        title: "dissolve → coalesce_from teal",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve((2000, QuadOut)),
                fx::coalesce_from(Style::default().fg(Color::Rgb(0, 180, 180)), (2000, CubicOut))
            ])
        "#,
    },
    // ── Slide / Sweep ────────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Slide & Sweep",
        title: "sweep_in L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (3000, QuadOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide & Sweep",
        title: "sweep_in R→L",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::RightToLeft, 10, 3, bg, (3000, QuadOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide & Sweep",
        title: "sweep_in U→D",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::UpToDown, 8, 2, bg, (3000, CubicOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide & Sweep",
        title: "sweep_in D→U",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::DownToUp, 8, 2, bg, (3000, CubicOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide & Sweep",
        title: "sweep_out L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_out(Motion::LeftToRight, 10, 3, bg, (3000, QuadOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide & Sweep",
        title: "slide_in L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_in(Motion::LeftToRight, 8, 3, bg, (3000, CubicOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide & Sweep",
        title: "slide_in U→D",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_in(Motion::UpToDown, 8, 3, bg, (3000, CubicOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide & Sweep",
        title: "slide_out R→L",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_out(Motion::RightToLeft, 8, 3, bg, (3000, QuadOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide & Sweep",
        title: "sweep_in wide L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::LeftToRight, 20, 6, bg, (4000, SineOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide & Sweep",
        title: "slide_in narrow D→U",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_in(Motion::DownToUp, 4, 1, bg, (2500, QuadOut))
        "#,
    },
    // ── Color Fading ─────────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Color Fading",
        title: "fade_from black",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::fade_from(bg, bg, (3000, CubicOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Color Fading",
        title: "fade_to_fg red",
        dsl: "fx::fade_to_fg(Color::Red, (2500, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Color Fading",
        title: "fade_to_fg blue",
        dsl: "fx::fade_to_fg(Color::Blue, (2500, SineOut))",
    },
    DslShowcaseEntry {
        category: "Color Fading",
        title: "fade_to_fg green",
        dsl: "fx::fade_to_fg(Color::Green, (2500, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Color Fading",
        title: "fade_to_fg amber",
        dsl: "fx::fade_to_fg(Color::Rgb(207, 181, 59), (2500, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Color Fading",
        title: "fade_from_fg cyan",
        dsl: "fx::fade_from_fg(Color::Cyan, (2500, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Color Fading",
        title: "fade_from_fg magenta",
        dsl: "fx::fade_from_fg(Color::Magenta, (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "Color Fading",
        title: "fade_to pink→amber",
        dsl: r#"fx::fade_to(Color::Rgb(255, 105, 180), Color::Rgb(207, 181, 59), (3000, CubicOut))"#,
    },
    DslShowcaseEntry {
        category: "Color Fading",
        title: "fade_from deep blue",
        dsl: r#"fx::fade_from(Color::Rgb(0, 30, 90), Color::Rgb(0, 30, 90), (3500, SineOut))"#,
    },
    DslShowcaseEntry {
        category: "Color Fading",
        title: "fade_to_fg orange (BounceOut)",
        dsl: "fx::fade_to_fg(Color::Rgb(255, 140, 0), (3000, BounceOut))",
    },
    // ── HSL Manipulation ─────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "HSL Manipulation",
        title: "hsl_shift_fg warm",
        dsl: "fx::hsl_shift_fg([30.0, 20.0, 25.0], (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "HSL Manipulation",
        title: "hsl_shift_fg cool",
        dsl: "fx::hsl_shift_fg([-40.0, 15.0, -10.0], (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "HSL Manipulation",
        title: "hsl_shift_fg vibrant",
        dsl: "fx::hsl_shift_fg([60.0, 40.0, 30.0], (3500, CubicOut))",
    },
    DslShowcaseEntry {
        category: "HSL Manipulation",
        title: "hsl_shift_fg pastel",
        dsl: "fx::hsl_shift_fg([20.0, -30.0, 40.0], (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "HSL Manipulation",
        title: "hsl_shift_fg neon",
        dsl: "fx::hsl_shift_fg([90.0, 50.0, 20.0], (4000, QuadInOut))",
    },
    DslShowcaseEntry {
        category: "HSL Manipulation",
        title: "hsl_shift full spectrum",
        dsl: "fx::hsl_shift_fg([180.0, 0.0, 0.0], (5000, Linear))",
    },
    DslShowcaseEntry {
        category: "HSL Manipulation",
        title: "saturate_fg",
        dsl: "fx::saturate_fg(50.0, (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "HSL Manipulation",
        title: "lighten_fg",
        dsl: "fx::lighten_fg(40.0, (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "HSL Manipulation",
        title: "darken_fg",
        dsl: "fx::darken_fg(40.0, (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "HSL Manipulation",
        title: "hsl_shift_fg muted sunset",
        dsl: "fx::hsl_shift_fg([45.0, -20.0, 15.0], (3500, CubicOut))",
    },
    // ── Paint Effects ────────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Paint Effects",
        title: "paint_fg gold",
        dsl: "fx::paint_fg(Color::Rgb(207, 181, 59), (2500, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Paint Effects",
        title: "paint_fg copper",
        dsl: "fx::paint_fg(Color::Rgb(184, 115, 51), (2500, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Paint Effects",
        title: "paint_fg silver",
        dsl: "fx::paint_fg(Color::Rgb(192, 192, 192), (2500, SineOut))",
    },
    DslShowcaseEntry {
        category: "Paint Effects",
        title: "paint_fg cyan",
        dsl: "fx::paint_fg(Color::Cyan, (2500, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Paint Effects",
        title: "paint_fg hot pink",
        dsl: "fx::paint_fg(Color::Rgb(255, 105, 180), (2500, CubicOut))",
    },
    // ── Explosion & Stretch ──────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Explosion & Motion",
        title: "explode",
        dsl: "fx::explode(1.0, 0.5, (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Explosion & Motion",
        title: "stretch L→R",
        dsl: "fx::stretch(Motion::LeftToRight, Style::default(), (3000, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Explosion & Motion",
        title: "stretch U→D",
        dsl: "fx::stretch(Motion::UpToDown, Style::default(), (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Explosion & Motion",
        title: "expand Horizontal",
        dsl: "fx::expand(ExpandDirection::Horizontal, Style::default(), (3000, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Explosion & Motion",
        title: "expand Vertical",
        dsl: "fx::expand(ExpandDirection::Vertical, Style::default(), (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Explosion & Motion",
        title: "translate",
        dsl: "fx::translate(fx::consume_tick(), Offset { x: 3, y: 1 }, (2500, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Explosion & Motion",
        title: "translate reverse",
        dsl: "fx::translate(fx::consume_tick(), Offset { x: -3, y: -1 }, (2500, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Explosion & Motion",
        title: "explode (BounceOut)",
        dsl: "fx::explode(1.0, 0.5, (3500, BounceOut))",
    },
    // ── Sequences & Compositions ─────────────────────────────────────────
    DslShowcaseEntry {
        category: "Compositions",
        title: "sequence: dissolve → coalesce",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve(1500),
                fx::coalesce(1500)
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Compositions",
        title: "sequence: fade colors",
        dsl: r#"
            fx::sequence(&[
                fx::fade_to_fg(Color::Red, 1000),
                fx::fade_to_fg(Color::Blue, 1000),
                fx::fade_to_fg(Color::Green, 1000)
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Compositions",
        title: "parallel: dissolve + hsl",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((3000, QuadOut)),
                fx::hsl_shift_fg([60.0, 30.0, 20.0], (3000, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Compositions",
        title: "sequence: triple sweep",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sequence(&[
                fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (1200, QuadOut)),
                fx::sweep_in(Motion::RightToLeft, 10, 3, bg, (1200, QuadOut)),
                fx::sweep_in(Motion::UpToDown, 8, 2, bg, (1200, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Compositions",
        title: "parallel: fade + sweep",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::parallel(&[
                fx::fade_to_fg(Color::Rgb(207, 181, 59), (3000, QuadOut)),
                fx::sweep_in(Motion::LeftToRight, 15, 5, bg, (3000, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Compositions",
        title: "sequence: paint chain",
        dsl: r#"
            fx::sequence(&[
                fx::paint_fg(Color::Red, 800),
                fx::paint_fg(Color::Rgb(255, 165, 0), 800),
                fx::paint_fg(Color::Yellow, 800),
                fx::paint_fg(Color::Green, 800)
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Compositions",
        title: "parallel: triple shift",
        dsl: r#"
            fx::parallel(&[
                fx::hsl_shift_fg([120.0, 0.0, 0.0], (4000, Linear)),
                fx::lighten_fg(20.0, (4000, SineOut)),
                fx::saturate_fg(30.0, (4000, QuadOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Compositions",
        title: "sequence: slide bounce",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sequence(&[
                fx::slide_in(Motion::LeftToRight, 8, 3, bg, (1500, BounceOut)),
                fx::slide_in(Motion::RightToLeft, 8, 3, bg, (1500, BounceOut))
            ])
        "#,
    },
    // ── With Patterns ────────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Patterns",
        title: "dissolve + radial center",
        dsl: r#"
            fx::dissolve((3000, QuadOut))
                .with_pattern(RadialPattern::center())
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "coalesce + radial center",
        dsl: r#"
            fx::coalesce((3000, CubicOut))
                .with_pattern(RadialPattern::center())
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "dissolve + diamond",
        dsl: r#"
            fx::dissolve((3000, QuadOut))
                .with_pattern(DiamondPattern::center())
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "coalesce + diamond",
        dsl: r#"
            fx::coalesce((3000, SineOut))
                .with_pattern(DiamondPattern::center())
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "dissolve + spiral 4 arms",
        dsl: r#"
            fx::dissolve((4000, Linear))
                .with_pattern(SpiralPattern::center().with_arms(4))
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "coalesce + spiral 6 arms",
        dsl: r#"
            fx::coalesce((4000, Linear))
                .with_pattern(SpiralPattern::center().with_arms(6))
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "dissolve + diagonal TL→BR",
        dsl: r#"
            fx::dissolve((3000, QuadOut))
                .with_pattern(DiagonalPattern::top_left_to_bottom_right())
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "dissolve + checkerboard",
        dsl: r#"
            fx::dissolve((3000, CubicOut))
                .with_pattern(CheckerboardPattern::default())
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "dissolve + sweep pattern L→R",
        dsl: r#"
            fx::dissolve((3000, QuadOut))
                .with_pattern(SweepPattern::left_to_right(5))
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "coalesce + inverted radial",
        dsl: r#"
            fx::coalesce((3000, SineOut))
                .with_pattern(InvertedPattern::new(RadialPattern::center()))
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "dissolve + spiral wide",
        dsl: r#"
            fx::dissolve((4000, QuadOut))
                .with_pattern(
                    SpiralPattern::center()
                        .with_arms(3)
                        .with_transition_width(2.5)
                )
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "dissolve + combined radial×diamond",
        dsl: r#"
            fx::dissolve((4000, SineOut))
                .with_pattern(CombinedPattern::multiply(
                    RadialPattern::center(),
                    DiamondPattern::center()
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Patterns",
        title: "coalesce + blend spiral↔radial",
        dsl: r#"
            fx::coalesce((4000, QuadOut))
                .with_pattern(BlendPattern::new(
                    SpiralPattern::center().with_arms(4),
                    RadialPattern::center()
                ))
        "#,
    },
    // ── Wave Patterns ────────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Wave Patterns",
        title: "dissolve + sine wave",
        dsl: r#"
            fx::dissolve((4000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(2.0, 0.0, 1.0))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Wave Patterns",
        title: "dissolve + cos wave",
        dsl: r#"
            fx::dissolve((4000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::cos(0.0, 3.0, 0.5))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Wave Patterns",
        title: "coalesce + triangle wave",
        dsl: r#"
            fx::coalesce((4000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::triangle(2.0, 2.0, 0.8))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Wave Patterns",
        title: "dissolve + sawtooth wave",
        dsl: r#"
            fx::dissolve((4000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sawtooth(3.0, 0.0, 1.0))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Wave Patterns",
        title: "dissolve + modulated wave",
        dsl: r#"
            fx::dissolve((5000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(
                        Oscillator::sin(2.0, 0.0, 1.0)
                            .modulated_by(Modulator::sin(1.0, 1.0, 0.25).intensity(0.5))
                    )
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Wave Patterns",
        title: "coalesce + multiplied waves",
        dsl: r#"
            fx::coalesce((5000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(2.0, 0.0, 1.0))
                        .multiply(Oscillator::cos(0.0, 3.0, 0.5))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Wave Patterns",
        title: "dissolve + wave contrast",
        dsl: r#"
            fx::dissolve((4500, Linear))
                .with_pattern(
                    WavePattern::new(
                        WaveLayer::new(Oscillator::sin(3.0, 0.0, 0.8))
                            .amplitude(0.9)
                    ).with_contrast(3)
                )
        "#,
    },
    DslShowcaseEntry {
        category: "Wave Patterns",
        title: "dissolve + complex wave",
        dsl: r#"
            fx::dissolve((6000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(2.0, 0.0, 1.0))
                        .multiply(
                            Oscillator::cos(0.0, 3.0, 0.5)
                                .modulated_by(
                                    Modulator::sin(1.0, 1.0, 0.25)
                                        .intensity(0.5)
                                )
                        )
                        .amplitude(0.8)
                ))
        "#,
    },
    // ── Timing & Control ─────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Timing & Control",
        title: "with_duration dissolve",
        dsl: "fx::with_duration(4000, fx::dissolve(2000))",
    },
    DslShowcaseEntry {
        category: "Timing & Control",
        title: "delay + coalesce",
        dsl: r#"
            fx::sequence(&[
                fx::sleep(500),
                fx::coalesce((2500, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Timing & Control",
        title: "prolong_start dissolve",
        dsl: "fx::prolong_start(500, fx::dissolve((2000, QuadOut)))",
    },
    DslShowcaseEntry {
        category: "Timing & Control",
        title: "prolong_end coalesce",
        dsl: "fx::prolong_end(500, fx::coalesce((2000, SineOut)))",
    },
    DslShowcaseEntry {
        category: "Timing & Control",
        title: "sequence delayed sweeps",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sequence(&[
                fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (1200, QuadOut)),
                fx::sleep(300),
                fx::sweep_in(Motion::RightToLeft, 10, 3, bg, (1200, QuadOut)),
                fx::sleep(300),
                fx::sweep_in(Motion::UpToDown, 8, 2, bg, (1200, CubicOut))
            ])
        "#,
    },
    // ── Cell Filters ─────────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Cell Filters",
        title: "dissolve Text only",
        dsl: r#"
            fx::dissolve((2500, QuadOut))
                .with_filter(CellFilter::Text)
        "#,
    },
    DslShowcaseEntry {
        category: "Cell Filters",
        title: "fade_to_fg NonEmpty",
        dsl: r#"
            fx::fade_to_fg(Color::Rgb(207, 181, 59), (2500, SineOut))
                .with_filter(CellFilter::NonEmpty)
        "#,
    },
    DslShowcaseEntry {
        category: "Cell Filters",
        title: "hsl_shift Text filter",
        dsl: r#"
            fx::hsl_shift_fg([45.0, 25.0, 20.0], (3000, QuadOut))
                .with_filter(CellFilter::Text)
        "#,
    },
    // ── Interpolation Showcase ───────────────────────────────────────────
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve Linear",
        dsl: "fx::dissolve((3000, Linear))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve QuadIn",
        dsl: "fx::dissolve((3000, QuadIn))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve QuadOut",
        dsl: "fx::dissolve((3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve CubicIn",
        dsl: "fx::dissolve((3000, CubicIn))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve CubicOut",
        dsl: "fx::dissolve((3000, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve CubicInOut",
        dsl: "fx::dissolve((3000, CubicInOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve SineIn",
        dsl: "fx::dissolve((3000, SineIn))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve SineOut",
        dsl: "fx::dissolve((3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve BounceOut",
        dsl: "fx::dissolve((3000, BounceOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve BounceIn",
        dsl: "fx::dissolve((3000, BounceIn))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve ExpoOut",
        dsl: "fx::dissolve((3000, ExpoOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation",
        title: "dissolve ElasticOut",
        dsl: "fx::dissolve((3000, ElasticOut))",
    },
    // ── Color Space ──────────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Color Space",
        title: "fade_to_fg HSV",
        dsl: r#"
            fx::fade_to_fg(Color::Red, (3000, QuadOut))
                .with_color_space(ColorSpace::Hsv)
        "#,
    },
    DslShowcaseEntry {
        category: "Color Space",
        title: "fade_to_fg HSL",
        dsl: r#"
            fx::fade_to_fg(Color::Blue, (3000, SineOut))
                .with_color_space(ColorSpace::Hsl)
        "#,
    },
    DslShowcaseEntry {
        category: "Color Space",
        title: "fade_to_fg RGB",
        dsl: r#"
            fx::fade_to_fg(Color::Green, (3000, CubicOut))
                .with_color_space(ColorSpace::Rgb)
        "#,
    },
    // ── Evolution Effects ────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Evolution",
        title: "evolve Shaded",
        dsl: "fx::evolve(EvolveSymbolSet::Shaded, (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Evolution",
        title: "evolve Quadrants",
        dsl: "fx::evolve(EvolveSymbolSet::Quadrants, (3000, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Evolution",
        title: "evolve BlocksHorizontal",
        dsl: "fx::evolve(EvolveSymbolSet::BlocksHorizontal, (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "Evolution",
        title: "evolve BlocksVertical",
        dsl: "fx::evolve(EvolveSymbolSet::BlocksVertical, (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Evolution",
        title: "evolve_into Circles",
        dsl: r#"fx::evolve_into(EvolveSymbolSet::Circles, (3000, CubicOut))"#,
    },
    DslShowcaseEntry {
        category: "Evolution",
        title: "evolve_from Squares",
        dsl: r#"fx::evolve_from(EvolveSymbolSet::Squares, (3000, QuadOut))"#,
    },
    // ── Advanced Compositions ────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Advanced",
        title: "parallel paint + dissolve",
        dsl: r#"
            fx::parallel(&[
                fx::paint_fg(Color::Rgb(255, 105, 180), (3000, QuadOut)),
                fx::dissolve((3000, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced",
        title: "sequence: evolve → dissolve",
        dsl: r#"
            fx::sequence(&[
                fx::evolve(EvolveSymbolSet::Shaded, (1500, QuadOut)),
                fx::dissolve((1500, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced",
        title: "parallel: sweep + fade + shift",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::parallel(&[
                fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (3500, QuadOut)),
                fx::fade_to_fg(Color::Rgb(207, 181, 59), (3500, SineOut)),
                fx::hsl_shift_fg([20.0, 15.0, 10.0], (3500, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced",
        title: "dissolve radial + hsl",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((4000, QuadOut))
                    .with_pattern(RadialPattern::center()),
                fx::hsl_shift_fg([90.0, 30.0, 0.0], (4000, Linear))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced",
        title: "wave dissolve + fade gold",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((5000, Linear))
                    .with_pattern(WavePattern::new(
                        WaveLayer::new(Oscillator::sin(2.0, 1.0, 0.5))
                    )),
                fx::fade_to_fg(Color::Rgb(207, 181, 59), (5000, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced",
        title: "spiral dissolve + paint",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((4000, Linear))
                    .with_pattern(SpiralPattern::center().with_arms(5)),
                fx::paint_fg(Color::Rgb(0, 200, 200), (4000, QuadOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced",
        title: "checkerboard + saturate",
        dsl: r#"
            fx::parallel(&[
                fx::coalesce((4000, QuadOut))
                    .with_pattern(CheckerboardPattern::default()),
                fx::saturate_fg(40.0, (4000, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced",
        title: "diamond dissolve + darken",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((3500, CubicOut))
                    .with_pattern(DiamondPattern::center()),
                fx::darken_fg(30.0, (3500, QuadOut))
            ])
        "#,
    },
    // ── Diagonal Pattern Showcase ────────────────────────────────────────
    DslShowcaseEntry {
        category: "Diagonal Patterns",
        title: "dissolve TL→BR",
        dsl: r#"
            fx::dissolve((3500, QuadOut))
                .with_pattern(DiagonalPattern::top_left_to_bottom_right())
        "#,
    },
    DslShowcaseEntry {
        category: "Diagonal Patterns",
        title: "dissolve TR→BL",
        dsl: r#"
            fx::dissolve((3500, SineOut))
                .with_pattern(DiagonalPattern::top_right_to_bottom_left())
        "#,
    },
    DslShowcaseEntry {
        category: "Diagonal Patterns",
        title: "dissolve BL→TR",
        dsl: r#"
            fx::dissolve((3500, CubicOut))
                .with_pattern(DiagonalPattern::bottom_left_to_top_right())
        "#,
    },
    DslShowcaseEntry {
        category: "Diagonal Patterns",
        title: "dissolve BR→TL",
        dsl: r#"
            fx::dissolve((3500, QuadOut))
                .with_pattern(DiagonalPattern::bottom_right_to_top_left())
        "#,
    },
    DslShowcaseEntry {
        category: "Diagonal Patterns",
        title: "coalesce TL→BR",
        dsl: r#"
            fx::coalesce((3500, SineOut))
                .with_pattern(DiagonalPattern::top_left_to_bottom_right())
        "#,
    },
    DslShowcaseEntry {
        category: "Diagonal Patterns",
        title: "coalesce BR→TL",
        dsl: r#"
            fx::coalesce((3500, CubicOut))
                .with_pattern(DiagonalPattern::bottom_right_to_top_left())
        "#,
    },
    // ── Sweep Pattern Directions ─────────────────────────────────────────
    DslShowcaseEntry {
        category: "Sweep Patterns",
        title: "dissolve + sweep R→L",
        dsl: r#"
            fx::dissolve((3000, QuadOut))
                .with_pattern(SweepPattern::right_to_left(5))
        "#,
    },
    DslShowcaseEntry {
        category: "Sweep Patterns",
        title: "dissolve + sweep T→B",
        dsl: r#"
            fx::dissolve((3000, SineOut))
                .with_pattern(SweepPattern::up_to_down(5))
        "#,
    },
    DslShowcaseEntry {
        category: "Sweep Patterns",
        title: "dissolve + sweep B→T",
        dsl: r#"
            fx::dissolve((3000, CubicOut))
                .with_pattern(SweepPattern::down_to_up(5))
        "#,
    },
    DslShowcaseEntry {
        category: "Sweep Patterns",
        title: "coalesce + sweep L→R",
        dsl: r#"
            fx::coalesce((3000, QuadOut))
                .with_pattern(SweepPattern::left_to_right(5))
        "#,
    },
    DslShowcaseEntry {
        category: "Sweep Patterns",
        title: "coalesce + sweep R→L",
        dsl: r#"
            fx::coalesce((3000, SineOut))
                .with_pattern(SweepPattern::right_to_left(5))
        "#,
    },
    DslShowcaseEntry {
        category: "Sweep Patterns",
        title: "coalesce + sweep T→B",
        dsl: r#"
            fx::coalesce((3500, CubicOut))
                .with_pattern(SweepPattern::up_to_down(5))
        "#,
    },
    // ── Checkerboard Variations ──────────────────────────────────────────
    DslShowcaseEntry {
        category: "Checkerboard",
        title: "coalesce + checkerboard",
        dsl: r#"
            fx::coalesce((3500, QuadOut))
                .with_pattern(CheckerboardPattern::default())
        "#,
    },
    DslShowcaseEntry {
        category: "Checkerboard",
        title: "dissolve + checkerboard size 2",
        dsl: r#"
            fx::dissolve((3500, SineOut))
                .with_pattern(CheckerboardPattern::with_cell_size(2))
        "#,
    },
    DslShowcaseEntry {
        category: "Checkerboard",
        title: "coalesce + checkerboard size 3",
        dsl: r#"
            fx::coalesce((3500, CubicOut))
                .with_pattern(CheckerboardPattern::with_cell_size(3))
        "#,
    },
    DslShowcaseEntry {
        category: "Checkerboard",
        title: "dissolve + checkerboard size 4",
        dsl: r#"
            fx::dissolve((4000, QuadOut))
                .with_pattern(CheckerboardPattern::with_cell_size(4))
        "#,
    },
    // ── Spiral Variations ────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Spiral Patterns",
        title: "dissolve + spiral 2 arms",
        dsl: r#"
            fx::dissolve((3500, QuadOut))
                .with_pattern(SpiralPattern::center().with_arms(2))
        "#,
    },
    DslShowcaseEntry {
        category: "Spiral Patterns",
        title: "dissolve + spiral 3 arms",
        dsl: r#"
            fx::dissolve((3500, SineOut))
                .with_pattern(SpiralPattern::center().with_arms(3))
        "#,
    },
    DslShowcaseEntry {
        category: "Spiral Patterns",
        title: "dissolve + spiral 5 arms",
        dsl: r#"
            fx::dissolve((4000, CubicOut))
                .with_pattern(SpiralPattern::center().with_arms(5))
        "#,
    },
    DslShowcaseEntry {
        category: "Spiral Patterns",
        title: "dissolve + spiral 8 arms",
        dsl: r#"
            fx::dissolve((4000, QuadOut))
                .with_pattern(SpiralPattern::center().with_arms(8))
        "#,
    },
    DslShowcaseEntry {
        category: "Spiral Patterns",
        title: "coalesce + spiral 2 arms wide",
        dsl: r#"
            fx::coalesce((4000, SineOut))
                .with_pattern(
                    SpiralPattern::center()
                        .with_arms(2)
                        .with_transition_width(3.0)
                )
        "#,
    },
    DslShowcaseEntry {
        category: "Spiral Patterns",
        title: "coalesce + spiral 4 arms narrow",
        dsl: r#"
            fx::coalesce((3500, CubicOut))
                .with_pattern(
                    SpiralPattern::center()
                        .with_arms(4)
                        .with_transition_width(1.0)
                )
        "#,
    },
    DslShowcaseEntry {
        category: "Spiral Patterns",
        title: "dissolve + spiral 7 arms",
        dsl: r#"
            fx::dissolve((4500, Linear))
                .with_pattern(SpiralPattern::center().with_arms(7))
        "#,
    },
    // ── Combined Pattern Showcase ────────────────────────────────────────
    DslShowcaseEntry {
        category: "Combined Patterns",
        title: "multiply radial × spiral",
        dsl: r#"
            fx::dissolve((4000, QuadOut))
                .with_pattern(CombinedPattern::multiply(
                    RadialPattern::center(),
                    SpiralPattern::center().with_arms(4)
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Combined Patterns",
        title: "max radial | diamond",
        dsl: r#"
            fx::dissolve((4000, SineOut))
                .with_pattern(CombinedPattern::max(
                    RadialPattern::center(),
                    DiamondPattern::center()
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Combined Patterns",
        title: "min radial & diamond",
        dsl: r#"
            fx::dissolve((4000, CubicOut))
                .with_pattern(CombinedPattern::min(
                    RadialPattern::center(),
                    DiamondPattern::center()
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Combined Patterns",
        title: "average spiral + sweep",
        dsl: r#"
            fx::dissolve((4000, QuadOut))
                .with_pattern(CombinedPattern::average(
                    SpiralPattern::center().with_arms(3),
                    SweepPattern::left_to_right(5)
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Combined Patterns",
        title: "multiply diagonal × checker",
        dsl: r#"
            fx::dissolve((4500, SineOut))
                .with_pattern(CombinedPattern::multiply(
                    DiagonalPattern::top_left_to_bottom_right(),
                    CheckerboardPattern::default()
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Combined Patterns",
        title: "max spiral | sweep",
        dsl: r#"
            fx::coalesce((4000, CubicOut))
                .with_pattern(CombinedPattern::max(
                    SpiralPattern::center().with_arms(5),
                    SweepPattern::up_to_down(5)
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Combined Patterns",
        title: "min checker & radial",
        dsl: r#"
            fx::coalesce((4000, QuadOut))
                .with_pattern(CombinedPattern::min(
                    CheckerboardPattern::default(),
                    RadialPattern::center()
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Combined Patterns",
        title: "average diamond + diagonal",
        dsl: r#"
            fx::dissolve((4500, SineOut))
                .with_pattern(CombinedPattern::average(
                    DiamondPattern::center(),
                    DiagonalPattern::bottom_left_to_top_right()
                ))
        "#,
    },
    // ── Inverted Patterns ────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Inverted Patterns",
        title: "inverted diamond",
        dsl: r#"
            fx::dissolve((3500, QuadOut))
                .with_pattern(InvertedPattern::new(DiamondPattern::center()))
        "#,
    },
    DslShowcaseEntry {
        category: "Inverted Patterns",
        title: "inverted spiral",
        dsl: r#"
            fx::dissolve((4000, SineOut))
                .with_pattern(InvertedPattern::new(
                    SpiralPattern::center().with_arms(4)
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Inverted Patterns",
        title: "inverted diagonal",
        dsl: r#"
            fx::coalesce((3500, CubicOut))
                .with_pattern(InvertedPattern::new(
                    DiagonalPattern::top_left_to_bottom_right()
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Inverted Patterns",
        title: "inverted sweep L→R",
        dsl: r#"
            fx::dissolve((3500, QuadOut))
                .with_pattern(InvertedPattern::new(
                    SweepPattern::left_to_right(5)
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Inverted Patterns",
        title: "inverted checkerboard",
        dsl: r#"
            fx::coalesce((3500, SineOut))
                .with_pattern(InvertedPattern::new(
                    CheckerboardPattern::default()
                ))
        "#,
    },
    // ── Blend Patterns ───────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Blend Patterns",
        title: "blend radial↔diamond",
        dsl: r#"
            fx::dissolve((4500, QuadOut))
                .with_pattern(BlendPattern::new(
                    RadialPattern::center(),
                    DiamondPattern::center()
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Blend Patterns",
        title: "blend sweep↔spiral",
        dsl: r#"
            fx::dissolve((4500, SineOut))
                .with_pattern(BlendPattern::new(
                    SweepPattern::left_to_right(5),
                    SpiralPattern::center().with_arms(3)
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Blend Patterns",
        title: "blend checker↔radial",
        dsl: r#"
            fx::coalesce((4500, CubicOut))
                .with_pattern(BlendPattern::new(
                    CheckerboardPattern::default(),
                    RadialPattern::center()
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Blend Patterns",
        title: "blend diagonal↔spiral",
        dsl: r#"
            fx::dissolve((5000, QuadOut))
                .with_pattern(BlendPattern::new(
                    DiagonalPattern::top_left_to_bottom_right(),
                    SpiralPattern::center().with_arms(5)
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Blend Patterns",
        title: "blend diamond↔sweep",
        dsl: r#"
            fx::coalesce((4500, SineOut))
                .with_pattern(BlendPattern::new(
                    DiamondPattern::center(),
                    SweepPattern::right_to_left(5)
                ))
        "#,
    },
    // ── Multi-Stage Sequences ────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Multi-Stage",
        title: "dissolve → fade → coalesce",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve(1200),
                fx::fade_to_fg(Color::Rgb(207, 181, 59), 1200),
                fx::coalesce(1200)
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Multi-Stage",
        title: "sweep → dissolve → sweep back",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sequence(&[
                fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (1200, QuadOut)),
                fx::dissolve(1200),
                fx::sweep_in(Motion::RightToLeft, 10, 3, bg, (1200, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Multi-Stage",
        title: "evolve → paint → dissolve",
        dsl: r#"
            fx::sequence(&[
                fx::evolve(EvolveSymbolSet::Shaded, (1200, QuadOut)),
                fx::paint_fg(Color::Rgb(184, 115, 51), 1200),
                fx::dissolve((1200, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Multi-Stage",
        title: "4-color paint cascade",
        dsl: r#"
            fx::sequence(&[
                fx::paint_fg(Color::Rgb(220, 20, 60), 800),
                fx::paint_fg(Color::Rgb(255, 140, 0), 800),
                fx::paint_fg(Color::Rgb(207, 181, 59), 800),
                fx::paint_fg(Color::Rgb(50, 205, 50), 800),
                fx::paint_fg(Color::Rgb(196, 62, 48), 800)
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Multi-Stage",
        title: "5-fade rainbow chain",
        dsl: r#"
            fx::sequence(&[
                fx::fade_to_fg(Color::Red, 700),
                fx::fade_to_fg(Color::Yellow, 700),
                fx::fade_to_fg(Color::Green, 700),
                fx::fade_to_fg(Color::Cyan, 700),
                fx::fade_to_fg(Color::Blue, 700)
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Multi-Stage",
        title: "slide L → sleep → slide R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sequence(&[
                fx::slide_in(Motion::LeftToRight, 8, 3, bg, (1200, QuadOut)),
                fx::sleep(500),
                fx::slide_in(Motion::RightToLeft, 8, 3, bg, (1200, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Multi-Stage",
        title: "dissolve → sleep → coalesce → sleep",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve(1500),
                fx::sleep(300),
                fx::coalesce((1500, SineOut)),
                fx::sleep(300)
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Multi-Stage",
        title: "4-sweep pinwheel",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sequence(&[
                fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (900, QuadOut)),
                fx::sweep_in(Motion::UpToDown, 8, 2, bg, (900, QuadOut)),
                fx::sweep_in(Motion::RightToLeft, 10, 3, bg, (900, QuadOut)),
                fx::sweep_in(Motion::DownToUp, 8, 2, bg, (900, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Multi-Stage",
        title: "hsl shift → saturate → lighten",
        dsl: r#"
            fx::sequence(&[
                fx::hsl_shift_fg([60.0, 20.0, 0.0], 1200),
                fx::saturate_fg(30.0, 1200),
                fx::lighten_fg(25.0, (1200, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Multi-Stage",
        title: "evolve chain 3 styles",
        dsl: r#"
            fx::sequence(&[
                fx::evolve(EvolveSymbolSet::BlocksHorizontal, (1200, QuadOut)),
                fx::evolve(EvolveSymbolSet::Shaded, (1200, SineOut)),
                fx::evolve(EvolveSymbolSet::Quadrants, (1200, CubicOut))
            ])
        "#,
    },
    // ── Color Crossfade Showcase ─────────────────────────────────────────
    DslShowcaseEntry {
        category: "Color Crossfade",
        title: "fade_to red→blue",
        dsl: r#"fx::fade_to(Color::Red, Color::Blue, (3000, QuadOut))"#,
    },
    DslShowcaseEntry {
        category: "Color Crossfade",
        title: "fade_to cyan→magenta",
        dsl: r#"fx::fade_to(Color::Cyan, Color::Magenta, (3000, SineOut))"#,
    },
    DslShowcaseEntry {
        category: "Color Crossfade",
        title: "fade_to green→yellow",
        dsl: r#"fx::fade_to(Color::Green, Color::Yellow, (3000, CubicOut))"#,
    },
    DslShowcaseEntry {
        category: "Color Crossfade",
        title: "fade_from crimson",
        dsl: r#"fx::fade_from(Color::Rgb(220, 20, 60), Color::Rgb(220, 20, 60), (3000, SineOut))"#,
    },
    DslShowcaseEntry {
        category: "Color Crossfade",
        title: "fade_from violet",
        dsl: r#"fx::fade_from(Color::Rgb(138, 43, 226), Color::Rgb(138, 43, 226), (3000, CubicOut))"#,
    },
    DslShowcaseEntry {
        category: "Color Crossfade",
        title: "fade_from lime",
        dsl: r#"fx::fade_from(Color::Rgb(50, 205, 50), Color::Rgb(50, 205, 50), (3500, QuadOut))"#,
    },
    DslShowcaseEntry {
        category: "Color Crossfade",
        title: "fade_to gold→copper",
        dsl: r#"fx::fade_to(Color::Rgb(207, 181, 59), Color::Rgb(184, 115, 51), (3000, SineOut))"#,
    },
    DslShowcaseEntry {
        category: "Color Crossfade",
        title: "fade_from_fg teal",
        dsl: "fx::fade_from_fg(Color::Rgb(0, 180, 180), (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Color Crossfade",
        title: "fade_from_fg gold",
        dsl: "fx::fade_from_fg(Color::Rgb(207, 181, 59), (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "Color Crossfade",
        title: "fade_to_fg violet (CubicInOut)",
        dsl: "fx::fade_to_fg(Color::Rgb(138, 43, 226), (3000, CubicInOut))",
    },
    // ── Direction Showcase ───────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "stretch R→L",
        dsl: "fx::stretch(Motion::RightToLeft, Style::default(), (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "stretch D→U",
        dsl: "fx::stretch(Motion::DownToUp, Style::default(), (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "expand Horizontal",
        dsl: "fx::expand(ExpandDirection::Horizontal, Style::default(), (3000, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "expand Vertical",
        dsl: "fx::expand(ExpandDirection::Vertical, Style::default(), (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "sweep_out R→L",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_out(Motion::RightToLeft, 10, 3, bg, (3000, QuadOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "sweep_out U→D",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_out(Motion::UpToDown, 8, 2, bg, (3000, SineOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "sweep_out D→U",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_out(Motion::DownToUp, 8, 2, bg, (3000, CubicOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "slide_out L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_out(Motion::LeftToRight, 8, 3, bg, (3000, QuadOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "slide_out U→D",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_out(Motion::UpToDown, 8, 3, bg, (3000, SineOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "slide_out D→U",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_out(Motion::DownToUp, 8, 3, bg, (3000, CubicOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "translate diagonal +5,+2",
        dsl: "fx::translate(fx::consume_tick(), Offset { x: 5, y: 2 }, (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "translate diagonal -5,-2",
        dsl: "fx::translate(fx::consume_tick(), Offset { x: -5, y: -2 }, (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "translate horizontal +8",
        dsl: "fx::translate(fx::consume_tick(), Offset { x: 8, y: 0 }, (3000, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Direction Showcase",
        title: "translate vertical +4",
        dsl: "fx::translate(fx::consume_tick(), Offset { x: 0, y: 4 }, (3000, BounceOut))",
    },
    // ── Advanced HSL Combinations ────────────────────────────────────────
    DslShowcaseEntry {
        category: "HSL Advanced",
        title: "hsl_shift_fg deep blue shift",
        dsl: "fx::hsl_shift_fg([-60.0, 30.0, -20.0], (4000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "HSL Advanced",
        title: "hsl_shift_fg golden warm",
        dsl: "fx::hsl_shift_fg([40.0, 35.0, 20.0], (3500, SineOut))",
    },
    DslShowcaseEntry {
        category: "HSL Advanced",
        title: "hsl_shift_fg ice cold",
        dsl: "fx::hsl_shift_fg([-90.0, 20.0, 30.0], (3500, CubicOut))",
    },
    DslShowcaseEntry {
        category: "HSL Advanced",
        title: "saturate_fg intense",
        dsl: "fx::saturate_fg(80.0, (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "HSL Advanced",
        title: "lighten_fg bright",
        dsl: "fx::lighten_fg(60.0, (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "HSL Advanced",
        title: "darken_fg deep",
        dsl: "fx::darken_fg(60.0, (3000, CubicOut))",
    },
    DslShowcaseEntry {
        category: "HSL Advanced",
        title: "saturate + hsl shift",
        dsl: r#"
            fx::parallel(&[
                fx::saturate_fg(40.0, (3500, QuadOut)),
                fx::hsl_shift_fg([30.0, 0.0, 0.0], (3500, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "HSL Advanced",
        title: "lighten + hsl shift",
        dsl: r#"
            fx::parallel(&[
                fx::lighten_fg(30.0, (3500, SineOut)),
                fx::hsl_shift_fg([90.0, 0.0, 0.0], (3500, Linear))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "HSL Advanced",
        title: "darken + saturate",
        dsl: r#"
            fx::parallel(&[
                fx::darken_fg(25.0, (3500, QuadOut)),
                fx::saturate_fg(35.0, (3500, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "HSL Advanced",
        title: "triple hsl: shift+sat+light",
        dsl: r#"
            fx::parallel(&[
                fx::hsl_shift_fg([45.0, 0.0, 0.0], (4000, Linear)),
                fx::saturate_fg(25.0, (4000, SineOut)),
                fx::lighten_fg(15.0, (4000, QuadOut))
            ])
        "#,
    },
    // ── Filter Combinations ──────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Filter Combos",
        title: "coalesce Text only",
        dsl: r#"
            fx::coalesce((3000, QuadOut))
                .with_filter(CellFilter::Text)
        "#,
    },
    DslShowcaseEntry {
        category: "Filter Combos",
        title: "fade_to_fg Text + gold",
        dsl: r#"
            fx::fade_to_fg(Color::Rgb(207, 181, 59), (3000, SineOut))
                .with_filter(CellFilter::Text)
        "#,
    },
    DslShowcaseEntry {
        category: "Filter Combos",
        title: "dissolve NonEmpty",
        dsl: r#"
            fx::dissolve((3000, CubicOut))
                .with_filter(CellFilter::NonEmpty)
        "#,
    },
    DslShowcaseEntry {
        category: "Filter Combos",
        title: "coalesce NonEmpty",
        dsl: r#"
            fx::coalesce((3000, QuadOut))
                .with_filter(CellFilter::NonEmpty)
        "#,
    },
    DslShowcaseEntry {
        category: "Filter Combos",
        title: "paint_fg Text + copper",
        dsl: r#"
            fx::paint_fg(Color::Rgb(184, 115, 51), (3000, SineOut))
                .with_filter(CellFilter::Text)
        "#,
    },
    DslShowcaseEntry {
        category: "Filter Combos",
        title: "hsl_shift NonEmpty",
        dsl: r#"
            fx::hsl_shift_fg([60.0, 30.0, 15.0], (3500, QuadOut))
                .with_filter(CellFilter::NonEmpty)
        "#,
    },
    DslShowcaseEntry {
        category: "Filter Combos",
        title: "evolve Text filter",
        dsl: r#"
            fx::evolve(EvolveSymbolSet::Shaded, (3000, QuadOut))
                .with_filter(CellFilter::Text)
        "#,
    },
    DslShowcaseEntry {
        category: "Filter Combos",
        title: "dissolve Text + radial",
        dsl: r#"
            fx::dissolve((3500, QuadOut))
                .with_filter(CellFilter::Text)
                .with_pattern(RadialPattern::center())
        "#,
    },
    // ── Advanced Wave Patterns ───────────────────────────────────────────
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave sin fast horizontal",
        dsl: r#"
            fx::dissolve((4000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(4.0, 0.0, 2.0))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave cos vertical",
        dsl: r#"
            fx::dissolve((4000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::cos(0.0, 4.0, 1.5))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave sin diagonal",
        dsl: r#"
            fx::dissolve((4500, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(2.0, 2.0, 1.0))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave triangle fast",
        dsl: r#"
            fx::coalesce((4000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::triangle(3.0, 0.0, 1.5))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave sawtooth diagonal",
        dsl: r#"
            fx::dissolve((4500, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sawtooth(2.0, 2.0, 1.0))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave sin phase shift",
        dsl: r#"
            fx::dissolve((4500, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(
                        Oscillator::sin(2.0, 0.0, 1.0).phase(1.57)
                    )
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave modulated FM",
        dsl: r#"
            fx::dissolve((5000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(
                        Oscillator::sin(3.0, 0.0, 1.0)
                            .modulated_by(
                                Modulator::cos(0.0, 2.0, 0.5)
                                    .intensity(0.8)
                                    .on_phase()
                            )
                    )
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave modulated AM",
        dsl: r#"
            fx::coalesce((5000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(
                        Oscillator::cos(2.0, 0.0, 0.8)
                            .modulated_by(
                                Modulator::sin(0.5, 0.5, 0.3)
                                    .intensity(0.6)
                                    .on_amplitude()
                            )
                    )
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave multiply sin×cos",
        dsl: r#"
            fx::dissolve((5000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(3.0, 0.0, 1.0))
                        .multiply(Oscillator::cos(0.0, 2.0, 0.8))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave average sin+triangle",
        dsl: r#"
            fx::dissolve((5000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(2.0, 0.0, 1.0))
                        .average(Oscillator::triangle(0.0, 3.0, 0.5))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave max sin|sawtooth",
        dsl: r#"
            fx::coalesce((5000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(2.0, 1.0, 0.8))
                        .max(Oscillator::sawtooth(1.0, 0.0, 1.2))
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave high contrast",
        dsl: r#"
            fx::dissolve((4000, Linear))
                .with_pattern(
                    WavePattern::new(
                        WaveLayer::new(Oscillator::sin(2.0, 0.0, 1.0))
                            .amplitude(1.0)
                    ).with_contrast(5)
                )
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave low amplitude",
        dsl: r#"
            fx::dissolve((5000, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(2.0, 0.0, 1.0))
                        .amplitude(0.4)
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave power squared",
        dsl: r#"
            fx::dissolve((4500, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(2.0, 0.0, 1.0))
                        .power(2)
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave power cubed",
        dsl: r#"
            fx::coalesce((4500, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::cos(0.0, 3.0, 0.8))
                        .power(3)
                ))
        "#,
    },
    DslShowcaseEntry {
        category: "Advanced Waves",
        title: "wave abs value",
        dsl: r#"
            fx::dissolve((4500, Linear))
                .with_pattern(WavePattern::new(
                    WaveLayer::new(Oscillator::sin(2.0, 0.0, 1.0))
                        .abs()
                ))
        "#,
    },
    // ── Timing Chain Showcase ────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Timing Chains",
        title: "prolong_start 1s dissolve",
        dsl: "fx::prolong_start(1000, fx::dissolve((2000, QuadOut)))",
    },
    DslShowcaseEntry {
        category: "Timing Chains",
        title: "prolong_end 1s coalesce",
        dsl: "fx::prolong_end(1000, fx::coalesce((2000, SineOut)))",
    },
    DslShowcaseEntry {
        category: "Timing Chains",
        title: "with_duration 5s dissolve",
        dsl: "fx::with_duration(5000, fx::dissolve((2500, CubicOut)))",
    },
    DslShowcaseEntry {
        category: "Timing Chains",
        title: "delay 800ms + sweep",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sequence(&[
                fx::sleep(800),
                fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (2500, QuadOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Timing Chains",
        title: "sleep → dissolve → sleep → coalesce",
        dsl: r#"
            fx::sequence(&[
                fx::sleep(400),
                fx::dissolve(1500),
                fx::sleep(400),
                fx::coalesce((1500, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Timing Chains",
        title: "prolong_start sweep",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::prolong_start(600, fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (2500, QuadOut)))
        "#,
    },
    DslShowcaseEntry {
        category: "Timing Chains",
        title: "prolong_end fade",
        dsl: "fx::prolong_end(600, fx::fade_to_fg(Color::Rgb(207, 181, 59), (2000, QuadOut)))",
    },
    // ── Interpolation Showcase Extended ──────────────────────────────────
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "dissolve QuadInOut",
        dsl: "fx::dissolve((3000, QuadInOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "dissolve SineInOut",
        dsl: "fx::dissolve((3000, SineInOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "dissolve ExpoIn",
        dsl: "fx::dissolve((3000, ExpoIn))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "dissolve ExpoInOut",
        dsl: "fx::dissolve((3000, ExpoInOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "dissolve ElasticIn",
        dsl: "fx::dissolve((3000, ElasticIn))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "dissolve ElasticInOut",
        dsl: "fx::dissolve((3000, ElasticInOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "dissolve BounceInOut",
        dsl: "fx::dissolve((3000, BounceInOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "coalesce QuadInOut",
        dsl: "fx::coalesce((3000, QuadInOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "coalesce CubicInOut",
        dsl: "fx::coalesce((3000, CubicInOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "coalesce SineInOut",
        dsl: "fx::coalesce((3000, SineInOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "coalesce ExpoOut",
        dsl: "fx::coalesce((3000, ExpoOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "coalesce BounceOut",
        dsl: "fx::coalesce((3000, BounceOut))",
    },
    DslShowcaseEntry {
        category: "Interpolation Ext",
        title: "coalesce ElasticOut",
        dsl: "fx::coalesce((3000, ElasticOut))",
    },
    // ── Evolution Extended ───────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Evolution Ext",
        title: "evolve CircleFill",
        dsl: "fx::evolve(EvolveSymbolSet::CircleFill, (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Evolution Ext",
        title: "evolve Squares (BounceOut)",
        dsl: "fx::evolve(EvolveSymbolSet::Squares, (3500, BounceOut))",
    },
    DslShowcaseEntry {
        category: "Evolution Ext",
        title: "evolve Circles (SineOut)",
        dsl: "fx::evolve(EvolveSymbolSet::Circles, (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "Evolution Ext",
        title: "evolve Shaded (CubicInOut)",
        dsl: "fx::evolve(EvolveSymbolSet::Shaded, (3000, CubicInOut))",
    },
    DslShowcaseEntry {
        category: "Evolution Ext",
        title: "evolve_into BlocksH ▓",
        dsl: r#"fx::evolve_into(EvolveSymbolSet::BlocksHorizontal, (3000, QuadOut))"#,
    },
    DslShowcaseEntry {
        category: "Evolution Ext",
        title: "evolve_from Shaded ░",
        dsl: r#"fx::evolve_from(EvolveSymbolSet::Shaded, (3000, SineOut))"#,
    },
    DslShowcaseEntry {
        category: "Evolution Ext",
        title: "evolve_into Quadrants ▙",
        dsl: r#"fx::evolve_into(EvolveSymbolSet::Quadrants, (3000, CubicOut))"#,
    },
    DslShowcaseEntry {
        category: "Evolution Ext",
        title: "evolve BlocksVertical slow",
        dsl: "fx::evolve(EvolveSymbolSet::BlocksVertical, (4000, Linear))",
    },
    // ── Paint Extended ───────────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Paint Extended",
        title: "paint_fg crimson",
        dsl: "fx::paint_fg(Color::Rgb(220, 20, 60), (2500, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Paint Extended",
        title: "paint_fg violet",
        dsl: "fx::paint_fg(Color::Rgb(138, 43, 226), (2500, SineOut))",
    },
    DslShowcaseEntry {
        category: "Paint Extended",
        title: "paint_fg lime",
        dsl: "fx::paint_fg(Color::Rgb(50, 205, 50), (2500, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Paint Extended",
        title: "paint_fg cornflower",
        dsl: "fx::paint_fg(Color::Rgb(196, 62, 48), (2500, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Paint Extended",
        title: "paint_fg dark orange",
        dsl: "fx::paint_fg(Color::Rgb(255, 140, 0), (2500, SineOut))",
    },
    DslShowcaseEntry {
        category: "Paint Extended",
        title: "paint_fg white",
        dsl: "fx::paint_fg(Color::Rgb(236, 230, 214), (2500, CubicOut))",
    },
    // ── Radial Pattern Variations ────────────────────────────────────────
    DslShowcaseEntry {
        category: "Radial Variations",
        title: "radial wide transition",
        dsl: r#"
            fx::dissolve((4000, QuadOut))
                .with_pattern(
                    RadialPattern::center()
                        .with_transition_width(3.0)
                )
        "#,
    },
    DslShowcaseEntry {
        category: "Radial Variations",
        title: "radial narrow transition",
        dsl: r#"
            fx::dissolve((3500, SineOut))
                .with_pattern(
                    RadialPattern::center()
                        .with_transition_width(0.5)
                )
        "#,
    },
    DslShowcaseEntry {
        category: "Radial Variations",
        title: "radial off-center 0.2,0.3",
        dsl: r#"
            fx::dissolve((3500, CubicOut))
                .with_pattern(
                    RadialPattern::center()
                        .with_center(0.2, 0.3)
                )
        "#,
    },
    DslShowcaseEntry {
        category: "Radial Variations",
        title: "radial off-center 0.8,0.2",
        dsl: r#"
            fx::coalesce((3500, QuadOut))
                .with_pattern(
                    RadialPattern::center()
                        .with_center(0.8, 0.2)
                )
        "#,
    },
    DslShowcaseEntry {
        category: "Radial Variations",
        title: "radial corner 0.0,0.0",
        dsl: r#"
            fx::dissolve((4000, SineOut))
                .with_pattern(
                    RadialPattern::center()
                        .with_center(0.0, 0.0)
                )
        "#,
    },
    DslShowcaseEntry {
        category: "Radial Variations",
        title: "radial corner 1.0,1.0",
        dsl: r#"
            fx::coalesce((4000, CubicOut))
                .with_pattern(
                    RadialPattern::center()
                        .with_center(1.0, 1.0)
                )
        "#,
    },
    // ── Complex Parallel Compositions ────────────────────────────────────
    DslShowcaseEntry {
        category: "Complex Parallel",
        title: "dissolve + fade + saturate",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((4000, QuadOut))
                    .with_pattern(RadialPattern::center()),
                fx::fade_to_fg(Color::Rgb(207, 181, 59), (4000, SineOut)),
                fx::saturate_fg(30.0, (4000, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Complex Parallel",
        title: "coalesce + lighten + shift",
        dsl: r#"
            fx::parallel(&[
                fx::coalesce((4000, SineOut))
                    .with_pattern(DiamondPattern::center()),
                fx::lighten_fg(25.0, (4000, QuadOut)),
                fx::hsl_shift_fg([30.0, 10.0, 0.0], (4000, Linear))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Complex Parallel",
        title: "sweep + paint + darken",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::parallel(&[
                fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (4000, QuadOut)),
                fx::paint_fg(Color::Rgb(0, 180, 180), (4000, SineOut)),
                fx::darken_fg(15.0, (4000, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Complex Parallel",
        title: "evolve + hsl + fade",
        dsl: r#"
            fx::parallel(&[
                fx::evolve(EvolveSymbolSet::Shaded, (4000, QuadOut)),
                fx::hsl_shift_fg([60.0, 20.0, 10.0], (4000, SineOut)),
                fx::fade_to_fg(Color::Rgb(184, 115, 51), (4000, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Complex Parallel",
        title: "explode + paint pink",
        dsl: r#"
            fx::parallel(&[
                fx::explode(1.0, 0.5, (3500, QuadOut)),
                fx::paint_fg(Color::Rgb(255, 105, 180), (3500, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Complex Parallel",
        title: "stretch + fade amber",
        dsl: r#"
            fx::parallel(&[
                fx::stretch(Motion::LeftToRight, Style::default(), (3500, CubicOut)),
                fx::fade_to_fg(Color::Rgb(207, 181, 59), (3500, QuadOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Complex Parallel",
        title: "expand + hsl shift neon",
        dsl: r#"
            fx::parallel(&[
                fx::expand(ExpandDirection::Vertical, Style::default(), (3500, QuadOut)),
                fx::hsl_shift_fg([90.0, 40.0, 20.0], (3500, SineOut))
            ])
        "#,
    },
    // ── Complex Nested Compositions ──────────────────────────────────────
    DslShowcaseEntry {
        category: "Nested Compositions",
        title: "seq of parallels",
        dsl: r#"
            fx::sequence(&[
                fx::parallel(&[
                    fx::dissolve(1500),
                    fx::fade_to_fg(Color::Red, 1500)
                ]),
                fx::parallel(&[
                    fx::coalesce(1500),
                    fx::fade_to_fg(Color::Blue, 1500)
                ])
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Nested Compositions",
        title: "par sweeps + seq fades",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::parallel(&[
                fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (4000, QuadOut)),
                fx::sequence(&[
                    fx::fade_to_fg(Color::Rgb(207, 181, 59), 2000),
                    fx::fade_to_fg(Color::Rgb(184, 115, 51), 2000)
                ])
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Nested Compositions",
        title: "seq dissolve + parallel shift",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve((1500, QuadOut)),
                fx::parallel(&[
                    fx::coalesce((2000, SineOut)),
                    fx::hsl_shift_fg([45.0, 20.0, 10.0], (2000, CubicOut))
                ])
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Nested Compositions",
        title: "triple nested sequence",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve(1000),
                fx::sequence(&[
                    fx::fade_to_fg(Color::Red, 800),
                    fx::fade_to_fg(Color::Green, 800)
                ]),
                fx::coalesce(1000)
            ])
        "#,
    },
    // ── Explode Variations ───────────────────────────────────────────────
    DslShowcaseEntry {
        category: "Explode Variations",
        title: "explode (QuadOut)",
        dsl: "fx::explode(1.0, 0.5, (3000, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Explode Variations",
        title: "explode (SineOut)",
        dsl: "fx::explode(1.0, 0.5, (3000, SineOut))",
    },
    DslShowcaseEntry {
        category: "Explode Variations",
        title: "explode (CubicOut)",
        dsl: "fx::explode(1.0, 0.5, (3000, CubicOut))",
    },
    DslShowcaseEntry {
        category: "Explode Variations",
        title: "explode (ElasticOut)",
        dsl: "fx::explode(1.0, 0.5, (4000, ElasticOut))",
    },
    DslShowcaseEntry {
        category: "Explode Variations",
        title: "explode (ExpoOut)",
        dsl: "fx::explode(1.0, 0.5, (3000, ExpoOut))",
    },
    DslShowcaseEntry {
        category: "Explode Variations",
        title: "explode fast",
        dsl: "fx::explode(1.0, 0.5, (1500, QuadOut))",
    },
    DslShowcaseEntry {
        category: "Explode Variations",
        title: "explode slow",
        dsl: "fx::explode(1.0, 0.5, (5000, Linear))",
    },
    // ── Color Space Comparisons ──────────────────────────────────────────
    DslShowcaseEntry {
        category: "Color Space Cmp",
        title: "fade red HSV",
        dsl: r#"
            fx::fade_to_fg(Color::Red, (3000, QuadOut))
                .with_color_space(ColorSpace::Hsv)
        "#,
    },
    DslShowcaseEntry {
        category: "Color Space Cmp",
        title: "fade red HSL",
        dsl: r#"
            fx::fade_to_fg(Color::Red, (3000, QuadOut))
                .with_color_space(ColorSpace::Hsl)
        "#,
    },
    DslShowcaseEntry {
        category: "Color Space Cmp",
        title: "fade red RGB",
        dsl: r#"
            fx::fade_to_fg(Color::Red, (3000, QuadOut))
                .with_color_space(ColorSpace::Rgb)
        "#,
    },
    DslShowcaseEntry {
        category: "Color Space Cmp",
        title: "fade cyan HSV",
        dsl: r#"
            fx::fade_to_fg(Color::Cyan, (3000, SineOut))
                .with_color_space(ColorSpace::Hsv)
        "#,
    },
    DslShowcaseEntry {
        category: "Color Space Cmp",
        title: "fade cyan HSL",
        dsl: r#"
            fx::fade_to_fg(Color::Cyan, (3000, SineOut))
                .with_color_space(ColorSpace::Hsl)
        "#,
    },
    DslShowcaseEntry {
        category: "Color Space Cmp",
        title: "fade cyan RGB",
        dsl: r#"
            fx::fade_to_fg(Color::Cyan, (3000, SineOut))
                .with_color_space(ColorSpace::Rgb)
        "#,
    },
    DslShowcaseEntry {
        category: "Color Space Cmp",
        title: "fade gold HSV",
        dsl: r#"
            fx::fade_to_fg(Color::Rgb(207, 181, 59), (3000, CubicOut))
                .with_color_space(ColorSpace::Hsv)
        "#,
    },
    DslShowcaseEntry {
        category: "Color Space Cmp",
        title: "fade gold HSL",
        dsl: r#"
            fx::fade_to_fg(Color::Rgb(207, 181, 59), (3000, CubicOut))
                .with_color_space(ColorSpace::Hsl)
        "#,
    },
    DslShowcaseEntry {
        category: "Color Space Cmp",
        title: "fade gold RGB",
        dsl: r#"
            fx::fade_to_fg(Color::Rgb(207, 181, 59), (3000, CubicOut))
                .with_color_space(ColorSpace::Rgb)
        "#,
    },
    // ── Pattern + Color Effect Combos ────────────────────────────────────
    DslShowcaseEntry {
        category: "Pattern+Color",
        title: "spiral dissolve + gold fade",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((4000, Linear))
                    .with_pattern(SpiralPattern::center().with_arms(4)),
                fx::fade_to_fg(Color::Rgb(207, 181, 59), (4000, QuadOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Pattern+Color",
        title: "diamond coalesce + copper paint",
        dsl: r#"
            fx::parallel(&[
                fx::coalesce((4000, SineOut))
                    .with_pattern(DiamondPattern::center()),
                fx::paint_fg(Color::Rgb(184, 115, 51), (4000, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Pattern+Color",
        title: "radial dissolve + teal paint",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((4000, QuadOut))
                    .with_pattern(RadialPattern::center()),
                fx::paint_fg(Color::Rgb(0, 180, 180), (4000, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Pattern+Color",
        title: "sweep dissolve + crimson fade",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((4000, CubicOut))
                    .with_pattern(SweepPattern::left_to_right(5)),
                fx::fade_to_fg(Color::Rgb(220, 20, 60), (4000, QuadOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Pattern+Color",
        title: "checker dissolve + violet paint",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((4000, SineOut))
                    .with_pattern(CheckerboardPattern::default()),
                fx::paint_fg(Color::Rgb(138, 43, 226), (4000, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Pattern+Color",
        title: "diagonal dissolve + lime fade",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((4000, QuadOut))
                    .with_pattern(DiagonalPattern::top_left_to_bottom_right()),
                fx::fade_to_fg(Color::Rgb(50, 205, 50), (4000, SineOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Pattern+Color",
        title: "wave coalesce + orange paint",
        dsl: r#"
            fx::parallel(&[
                fx::coalesce((5000, Linear))
                    .with_pattern(WavePattern::new(
                        WaveLayer::new(Oscillator::sin(2.0, 1.0, 0.5))
                    )),
                fx::paint_fg(Color::Rgb(255, 140, 0), (5000, QuadOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Pattern+Color",
        title: "inverted radial + blue fade",
        dsl: r#"
            fx::parallel(&[
                fx::dissolve((4000, CubicOut))
                    .with_pattern(InvertedPattern::new(RadialPattern::center())),
                fx::fade_to_fg(Color::Blue, (4000, SineOut))
            ])
        "#,
    },
    // ── Sweep Speed Variations ───────────────────────────────────────────
    DslShowcaseEntry {
        category: "Sweep Speed",
        title: "sweep_in fast L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (1500, QuadOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Sweep Speed",
        title: "sweep_in slow L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (5000, SineOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Sweep Speed",
        title: "sweep_in narrow L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::LeftToRight, 4, 1, bg, (2500, CubicOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Sweep Speed",
        title: "sweep_in ultra-wide L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::LeftToRight, 30, 8, bg, (4500, SineOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Sweep Speed",
        title: "sweep_in bounce L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::LeftToRight, 10, 3, bg, (3000, BounceOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Sweep Speed",
        title: "sweep_in elastic R→L",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::sweep_in(Motion::RightToLeft, 10, 3, bg, (3500, ElasticOut))
        "#,
    },
    // ── Slide Speed Variations ───────────────────────────────────────────
    DslShowcaseEntry {
        category: "Slide Speed",
        title: "slide_in fast L→R",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_in(Motion::LeftToRight, 8, 3, bg, (1500, QuadOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide Speed",
        title: "slide_in slow R→L",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_in(Motion::RightToLeft, 8, 3, bg, (5000, SineOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide Speed",
        title: "slide_in narrow U→D",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_in(Motion::UpToDown, 3, 1, bg, (2500, CubicOut))
        "#,
    },
    DslShowcaseEntry {
        category: "Slide Speed",
        title: "slide_in bounce D→U",
        dsl: r#"
            let bg = Color::Rgb(5, 4, 4);
            fx::slide_in(Motion::DownToUp, 8, 3, bg, (3000, BounceOut))
        "#,
    },
    // ── Dissolve Speed Variations ────────────────────────────────────────
    DslShowcaseEntry {
        category: "Dissolve Speed",
        title: "dissolve ultra-fast 500ms",
        dsl: "fx::dissolve(500)",
    },
    DslShowcaseEntry {
        category: "Dissolve Speed",
        title: "dissolve fast 1000ms",
        dsl: "fx::dissolve(1000)",
    },
    DslShowcaseEntry {
        category: "Dissolve Speed",
        title: "dissolve medium 2000ms",
        dsl: "fx::dissolve(2000)",
    },
    DslShowcaseEntry {
        category: "Dissolve Speed",
        title: "dissolve slow 4000ms",
        dsl: "fx::dissolve(4000)",
    },
    DslShowcaseEntry {
        category: "Dissolve Speed",
        title: "dissolve very slow 6000ms",
        dsl: "fx::dissolve((6000, Linear))",
    },
    DslShowcaseEntry {
        category: "Dissolve Speed",
        title: "coalesce ultra-fast 500ms",
        dsl: "fx::coalesce(500)",
    },
    DslShowcaseEntry {
        category: "Dissolve Speed",
        title: "coalesce fast 1000ms",
        dsl: "fx::coalesce(1000)",
    },
    DslShowcaseEntry {
        category: "Dissolve Speed",
        title: "coalesce slow 4000ms",
        dsl: "fx::coalesce((4000, SineOut))",
    },
    // ── Dissolve-Coalesce Cycle Combos ───────────────────────────────────
    DslShowcaseEntry {
        category: "Dissolve Cycles",
        title: "dissolve → coalesce fast",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve(800),
                fx::coalesce(800)
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Dissolve Cycles",
        title: "dissolve → coalesce slow",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve((2500, SineOut)),
                fx::coalesce((2500, CubicOut))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Dissolve Cycles",
        title: "dissolve radial → coalesce radial",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve((2000, QuadOut))
                    .with_pattern(RadialPattern::center()),
                fx::coalesce((2000, SineOut))
                    .with_pattern(RadialPattern::center())
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Dissolve Cycles",
        title: "dissolve diamond → coalesce spiral",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve((2000, CubicOut))
                    .with_pattern(DiamondPattern::center()),
                fx::coalesce((2000, QuadOut))
                    .with_pattern(SpiralPattern::center().with_arms(4))
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Dissolve Cycles",
        title: "dissolve spiral → coalesce checker",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve((2000, SineOut))
                    .with_pattern(SpiralPattern::center().with_arms(3)),
                fx::coalesce((2000, CubicOut))
                    .with_pattern(CheckerboardPattern::default())
            ])
        "#,
    },
    DslShowcaseEntry {
        category: "Dissolve Cycles",
        title: "dissolve sweep → coalesce sweep",
        dsl: r#"
            fx::sequence(&[
                fx::dissolve((2000, QuadOut))
                    .with_pattern(SweepPattern::left_to_right(5)),
                fx::coalesce((2000, SineOut))
                    .with_pattern(SweepPattern::right_to_left(5))
            ])
        "#,
    },
];

/// Number of procedurally generated effects beyond the static list.
/// Together with DSL_SHOWCASE these form an infinitely scrollable list.
const PROCEDURAL_EFFECT_COUNT: usize = 200;

/// Total showcase entries (static + procedural).
fn total_dsl_effects() -> usize {
    DSL_SHOWCASE.len() + PROCEDURAL_EFFECT_COUNT
}

/// Procedurally generate a DSL string and title for indices beyond the static
/// DSL_SHOWCASE table. Uses deterministic mixing of categories, colors,
/// interpolations, patterns, and timings so every index yields a unique
/// combination.
fn procedural_dsl_entry(index: usize) -> (String, String, String) {
    // Deterministic seed from index
    let seed = index.wrapping_mul(2654435761); // Knuth multiplicative hash

    // ── palettes ────────────────────────────────────────────────────────
    const COLORS: &[&str] = &[
        "Color::Rgb(207, 181, 59)",  // gold
        "Color::Rgb(184, 115, 51)",  // copper
        "Color::Rgb(192, 192, 192)", // silver
        "Color::Rgb(0, 180, 180)",   // teal
        "Color::Rgb(255, 105, 180)", // hot pink
        "Color::Rgb(196, 62, 48)", // cornflower
        "Color::Rgb(255, 140, 0)",   // dark orange
        "Color::Rgb(138, 43, 226)",  // blue violet
        "Color::Rgb(50, 205, 50)",   // lime green
        "Color::Rgb(220, 20, 60)",   // crimson
        "Color::Red",
        "Color::Blue",
        "Color::Green",
        "Color::Cyan",
        "Color::Magenta",
        "Color::Yellow",
    ];

    const INTERPS: &[&str] = &[
        "Linear",
        "QuadOut",
        "QuadIn",
        "CubicOut",
        "CubicIn",
        "CubicInOut",
        "SineOut",
        "SineIn",
        "BounceOut",
        "ExpoOut",
        "ElasticOut",
        "QuadInOut",
    ];

    const MOTIONS: &[&str] = &[
        "Motion::LeftToRight",
        "Motion::RightToLeft",
        "Motion::UpToDown",
        "Motion::DownToUp",
    ];

    const HSL_SETS: &[(f32, f32, f32)] = &[
        (30.0, 20.0, 25.0),
        (-40.0, 15.0, -10.0),
        (60.0, 40.0, 30.0),
        (90.0, 50.0, 20.0),
        (20.0, -30.0, 40.0),
        (180.0, 0.0, 0.0),
        (45.0, -20.0, 15.0),
        (-90.0, 30.0, -20.0),
        (120.0, 10.0, 10.0),
        (15.0, 40.0, -15.0),
    ];

    const EVOLVE_SETS: &[&str] = &[
        "EvolveSymbolSet::Shaded",
        "EvolveSymbolSet::Quadrants",
        "EvolveSymbolSet::BlocksHorizontal",
        "EvolveSymbolSet::BlocksVertical",
        "EvolveSymbolSet::Circles",
        "EvolveSymbolSet::Squares",
    ];

    // Pick values from seed
    let pick = |arr_len: usize, salt: usize| -> usize {
        (seed.wrapping_add(salt).wrapping_mul(2246822519)) % arr_len
    };

    let color_a = COLORS[pick(COLORS.len(), 0)];
    let color_b = COLORS[pick(COLORS.len(), 7)];
    let interp = INTERPS[pick(INTERPS.len(), 1)];
    let interp2 = INTERPS[pick(INTERPS.len(), 11)];
    let motion = MOTIONS[pick(MOTIONS.len(), 2)];
    let hsl = HSL_SETS[pick(HSL_SETS.len(), 3)];
    let evolve = EVOLVE_SETS[pick(EVOLVE_SETS.len(), 4)];
    let duration = 2000 + (pick(5, 5) as u32) * 500;
    let duration2 = 1000 + (pick(4, 6) as u32) * 500;
    let arms = 2 + pick(6, 8) as u32;

    let category_idx = index % 12;

    let (category, title, dsl) = match category_idx {
        0 => {
            // Dissolve with pattern variation
            let patterns = [
                "RadialPattern::center()".to_string(),
                "DiamondPattern::center()".to_string(),
                format!("SpiralPattern::center().with_arms({})", arms),
                "DiagonalPattern::top_left_to_bottom_right()".to_string(),
                "CheckerboardPattern::default()".to_string(),
                "SweepPattern::left_to_right(5)".to_string(),
            ];
            let pat = &patterns[pick(patterns.len(), 9)];
            (
                "Procedural: Dissolve+Pattern".to_string(),
                format!("dissolve #{} pattern", index + 1),
                format!(
                    "fx::dissolve(({}, {}))\n    .with_pattern({})",
                    duration, interp, pat
                ),
            )
        }
        1 => {
            // Coalesce with pattern
            let patterns = [
                "RadialPattern::center()".to_string(),
                "DiamondPattern::center()".to_string(),
                format!("SpiralPattern::center().with_arms({})", arms),
                "InvertedPattern::new(RadialPattern::center())".to_string(),
            ];
            let pat = &patterns[pick(patterns.len(), 10)];
            (
                "Procedural: Coalesce+Pattern".to_string(),
                format!("coalesce #{} pattern", index + 1),
                format!(
                    "fx::coalesce(({}, {}))\n    .with_pattern({})",
                    duration, interp, pat
                ),
            )
        }
        2 => {
            // Sweep with varying params
            let cells = 6 + pick(15, 12) as u16;
            let gap = pick(5, 13) as u16;
            (
                "Procedural: Sweep".to_string(),
                format!("sweep #{} {}", index + 1, &motion[8..]),
                format!(
                    "let bg = Color::Rgb(5, 4, 4);\nfx::sweep_in({}, {}, {}, bg, ({}, {}))",
                    motion, cells, gap, duration, interp
                ),
            )
        }
        3 => {
            // Slide with varying params
            let cells = 4 + pick(10, 14) as u16;
            let gap = 1 + pick(4, 15) as u16;
            (
                "Procedural: Slide".to_string(),
                format!("slide #{} {}", index + 1, &motion[8..]),
                format!(
                    "let bg = Color::Rgb(5, 4, 4);\nfx::slide_in({}, {}, {}, bg, ({}, {}))",
                    motion, cells, gap, duration, interp
                ),
            )
        }
        4 => {
            // Fade to fg color
            (
                "Procedural: Fade".to_string(),
                format!("fade_to_fg #{}", index + 1),
                format!("fx::fade_to_fg({}, ({}, {}))", color_a, duration, interp),
            )
        }
        5 => {
            // HSL shift
            (
                "Procedural: HSL Shift".to_string(),
                format!("hsl_shift #{}", index + 1),
                format!(
                    "fx::hsl_shift_fg([{:.1}, {:.1}, {:.1}], ({}, {}))",
                    hsl.0, hsl.1, hsl.2, duration, interp
                ),
            )
        }
        6 => {
            // Paint fg
            (
                "Procedural: Paint".to_string(),
                format!("paint_fg #{}", index + 1),
                format!("fx::paint_fg({}, ({}, {}))", color_a, duration, interp),
            )
        }
        7 => {
            // Evolve
            (
                "Procedural: Evolution".to_string(),
                format!("evolve #{}", index + 1),
                format!("fx::evolve({}, ({}, {}))", evolve, duration, interp),
            )
        }
        8 => {
            // Sequence: dissolve → coalesce with different interps
            (
                "Procedural: Sequence".to_string(),
                format!("seq dissolve→coalesce #{}", index + 1),
                format!(
                    "fx::sequence(&[\n    fx::dissolve(({}, {})),\n    fx::coalesce(({}, {}))\n])",
                    duration2, interp, duration2, interp2
                ),
            )
        }
        9 => {
            // Parallel: fade + dissolve with pattern
            let patterns = [
                "RadialPattern::center()".to_string(),
                "DiamondPattern::center()".to_string(),
                format!("SpiralPattern::center().with_arms({})", arms),
            ];
            let pat = &patterns[pick(patterns.len(), 16)];
            (
                "Procedural: Parallel".to_string(),
                format!("parallel fade+dissolve #{}", index + 1),
                format!(
                    "fx::parallel(&[\n    fx::fade_to_fg({}, ({}, {})),\n    fx::dissolve(({}, {}))\n        .with_pattern({})\n])",
                    color_a, duration, interp, duration, interp2, pat
                ),
            )
        }
        10 => {
            // Wave pattern dissolve
            let kx = 1.0 + (pick(5, 17) as f32) * 0.5;
            let ky = (pick(4, 18) as f32) * 1.0;
            let kt = 0.3 + (pick(4, 19) as f32) * 0.3;
            let wave_types = ["sin", "cos", "triangle", "sawtooth"];
            let wt = wave_types[pick(wave_types.len(), 20)];
            (
                "Procedural: Wave".to_string(),
                format!("wave {} dissolve #{}", wt, index + 1),
                format!(
                    "fx::dissolve(({}, Linear))\n    .with_pattern(WavePattern::new(\n        WaveLayer::new(Oscillator::{}({:.1}, {:.1}, {:.1}))\n    ))",
                    duration + 1000, wt, kx, ky, kt
                ),
            )
        }
        11 => {
            // Sequence: paint chain
            (
                "Procedural: Paint Chain".to_string(),
                format!("paint chain #{}", index + 1),
                format!(
                    "fx::sequence(&[\n    fx::paint_fg({}, {}),\n    fx::paint_fg({}, {})\n])",
                    color_a, duration2, color_b, duration2
                ),
            )
        }
        _ => unreachable!(),
    };

    (category, title, dsl)
}

/// Compile a DSL expression string into a looping Effect.
/// Tries multiple wrapping strategies to ensure all effects get infinite repeat.
/// A pause is inserted between repetitions so the effect name remains readable.
fn compile_dsl_effect(dsl_src: &str) -> Option<Effect> {
    let dsl = EffectDsl::new();
    let trimmed = dsl_src.trim();

    // Strategy 1: wrap in repeating(sequence(ping_pong(...), sleep)) via DSL
    let wrapped_pp = format!(
        "fx::repeating(fx::sequence(&[fx::ping_pong({}), fx::sleep(1500)]))",
        trimmed
    );
    if let Ok(effect) = dsl.compiler().compile(&wrapped_pp) {
        return Some(effect);
    }

    // Strategy 2: wrap in repeating(sequence(..., sleep)) via DSL (for effects that don't support ping_pong)
    let wrapped_rep = format!(
        "fx::repeating(fx::sequence(&[{}, fx::sleep(1500)]))",
        trimmed
    );
    if let Ok(effect) = dsl.compiler().compile(&wrapped_rep) {
        return Some(effect);
    }

    // Strategy 3: compile raw DSL (handles let bindings), wrap with Rust code
    if let Ok(effect) = dsl.compiler().compile(trimmed) {
        return Some(fx::repeating(fx::sequence(&[
            fx::ping_pong(effect),
            fx::sleep(1500),
        ])));
    }

    None
}

const BLOG_ENTRIES: &[(&str, &str, &str)] = &[
    (
        "Terminal UIs in the Browser",
        "2025-04-20",
        include_str!("../blog/04-terminal-uis-browser.md"),
    ),
    (
        "Unified Layout Design",
        "2025-05-15",
        include_str!("../blog/05-unified-layout.md"),
    ),
    (
        "WebAssembly Performance",
        "2025-06-01",
        include_str!("../blog/06-wasm-performance.md"),
    ),
    (
        "TachyonFX: Shader Effects for TUIs",
        "2025-07-10",
        include_str!("../blog/07-tachyonfx.md"),
    ),
];

#[derive(Clone, Copy, PartialEq)]
enum FocusMode {
    Outer,   // Arrow keys move across tabs; content scrolls passively
    Focused, // Active tab captures input; Escape returns to Outer
}

#[derive(Clone, Copy, PartialEq)]
enum Page {
    Ratatui,
    Effects,
    Blog,
    About,
}

impl Page {
    const ALL: [Page; 4] = [Page::Ratatui, Page::Effects, Page::Blog, Page::About];

    fn title(self) -> &'static str {
        match self {
            Page::Ratatui => "Ratatui",
            Page::Effects => "Effects",
            Page::Blog => "Blog",
            Page::About => "About",
        }
    }

    fn index(self) -> usize {
        Self::ALL.iter().position(|&p| p == self).unwrap_or(0)
    }
}

#[derive(Clone, Copy)]
enum ScrollTarget {
    Ratatui,
    About,
}

/// A line of a scrolled page that opens a URL when clicked.
struct PageLink {
    /// Index of the line in the page's lines.
    line: usize,
    /// The line's text, to draw it again when hovered.
    text: String,
    url: String,
}

/// Convert a markdown string into styled ratatui Lines using md-tui parser.
fn md_to_lines(content: &str, width: u16) -> Vec<Line<'static>> {
    let mut root = md_tui::parser::parse_markdown(None, content, width);
    root.transform(width);
    let mut lines: Vec<Line<'static>> = Vec::new();

    for component in root.children() {
        match component {
            Component::TextComponent(tc) => {
                let kind = tc.kind();
                match kind {
                    TextNode::Heading => {
                        let heading_level = tc
                            .meta_info()
                            .iter()
                            .find_map(|w| match w.kind() {
                                WordType::MetaInfo(
                                    md_tui::nodes::word::MetaData::HeadingLevel(l),
                                ) => Some(l),
                                _ => None,
                            })
                            .unwrap_or(1);
                        let spans: Vec<Span<'static>> = tc
                            .content()
                            .iter()
                            .flatten()
                            .map(|w| md_word_to_span(w, heading_level))
                            .collect();
                        if !spans.is_empty() {
                            lines.push(
                                Line::from(spans)
                                    .style(Style::default().fg(Color::Rgb(232, 226, 210)).bold()),
                            );
                        }
                    }
                    TextNode::Paragraph | TextNode::Quote | TextNode::Task => {
                        for word_line in tc.content() {
                            let spans: Vec<Span<'static>> =
                                word_line.iter().map(|w| md_word_to_span(w, 0)).collect();
                            lines.push(Line::from(spans));
                        }
                    }
                    TextNode::List => {
                        for word_line in tc.content() {
                            let spans: Vec<Span<'static>> =
                                word_line.iter().map(|w| md_word_to_span(w, 0)).collect();
                            lines.push(Line::from(spans));
                        }
                    }
                    TextNode::CodeBlock => {
                        for word_line in tc.content() {
                            let spans: Vec<Span<'static>> =
                                word_line.iter().map(|w| md_word_to_span(w, 0)).collect();
                            lines.push(Line::from(spans));
                        }
                    }
                    TextNode::LineBreak => {
                        lines.push(Line::from(""));
                    }
                    TextNode::HorizontalSeparator => {
                        lines.push(Line::styled(
                            "─".repeat(width.saturating_sub(4) as usize),
                            Style::default().fg(Color::Rgb(88, 28, 24)),
                        ));
                    }
                    _ => {
                        // Fallback for other types
                        for word_line in tc.content() {
                            let spans: Vec<Span<'static>> =
                                word_line.iter().map(|w| md_word_to_span(w, 0)).collect();
                            lines.push(Line::from(spans));
                        }
                    }
                }
            }
            Component::Image(_) => {
                // Images not supported in WASM, skip
            }
        }
    }
    lines
}

/// Convert a single md-tui Word into a styled ratatui Span.
fn md_word_to_span(word: &md_tui::nodes::word::Word, heading_level: u8) -> Span<'static> {
    let content = word.content().to_string();
    match word.kind() {
        WordType::Bold => Span::styled(
            content,
            Style::default().fg(Color::Rgb(232, 226, 210)).bold(),
        ),
        WordType::Italic => Span::styled(
            content,
            Style::default().fg(Color::Rgb(184, 115, 51)).italic(),
        ),
        WordType::BoldItalic => Span::styled(
            content,
            Style::default()
                .fg(Color::Rgb(232, 226, 210))
                .bold()
                .italic(),
        ),
        WordType::Code => Span::styled(
            content,
            Style::default()
                .fg(Color::Rgb(207, 181, 59))
                .bg(Color::Rgb(28, 14, 12)),
        ),
        WordType::CodeBlock(color) => Span::styled(content, Style::default().fg(color)),
        WordType::Link | WordType::FootnoteInline => {
            Span::styled(content, Style::default().fg(Color::Rgb(196, 62, 48)))
        }
        WordType::Strikethrough => Span::styled(
            content,
            Style::default()
                .fg(Color::Rgb(112, 98, 86))
                .add_modifier(Modifier::CROSSED_OUT),
        ),
        WordType::ListMarker => {
            Span::styled(content, Style::default().fg(Color::Rgb(184, 115, 51)))
        }
        WordType::Normal | WordType::White => {
            if heading_level > 0 {
                Span::styled(
                    content,
                    Style::default().fg(Color::Rgb(232, 226, 210)).bold(),
                )
            } else {
                Span::styled(content, Style::default().fg(Color::Rgb(184, 176, 160)))
            }
        }
        _ => Span::styled(content, Style::default().fg(Color::Rgb(184, 176, 160))),
    }
}

struct App {
    renderer: RendererKind,
    page: Page,
    focus_mode: FocusMode,
    // Blog state
    blog_index: usize,
    blog_viewing_post: bool,
    // Scroll state for scrollable pages
    ratatui_scroll: usize,
    about_scroll: usize,
    // Scroll arrow button areas
    scroll_up_area: Rect,
    scroll_down_area: Rect,
    // TachyonFX
    transition_effect: Option<Effect>,
    bg_tick: u64,
    last_frame: web_time::Instant,
    // Grid dimensions (updated each frame from frame.area())
    grid_cols: u16,
    grid_rows: u16,
    // Mouse hover position in grid coordinates
    hover_col: u16,
    hover_row: u16,
    // Mouse trail state
    trail: Vec<(u16, u16, u8)>, // (col, row, intensity)
    mouse_moving: bool,
    mouse_idle_ticks: u16,
    // Clickable area tracking
    tab_area: Rect,
    tab_rects: Vec<Rect>,
    tab_page_indices: Vec<usize>,
    center_tab_idx: usize,
    carousel_effect: Option<Effect>,
    link_areas: Vec<Rect>,
    /// The text and URL behind each of `link_areas`.
    link_targets: Vec<(String, String)>,
    blog_item_areas: Vec<Rect>,
    blog_back_area: Rect,
    footer_area: Rect,
    renderer_button_areas: Vec<(RendererKind, Rect)>,
    // Zone detection areas
    content_area: Rect,
    blog_list_area: Rect,
    blog_content_area: Rect,
    // Blog scroll
    blog_scroll: usize,
    // Button effects
    btn_effects: Vec<(Rect, Effect)>,
    // Tab glow effect
    tab_glow_effect: Option<Effect>,
    // Tab hover effects
    tab_hover_effects: Vec<(usize, Effect)>,
    last_hovered_tab: Option<usize>,
    link_hover_effects: Vec<(usize, Effect)>,
    last_hovered_link: Option<usize>,
    // DSL effects showcase state (infinitely scrollable)
    dsl_effects_scroll: usize,
    dsl_effects_cache: Vec<Option<Effect>>,
    frame_elapsed: Duration,
    // Navbar breathing effect tick (separate from bg_tick for independent rate)
    navbar_breath_tick: f64,
    // Blog navigation effect
    blog_nav_effect: Option<Effect>,
    // Track previous blog index for targeted nav effects
    prev_blog_index: usize,
}

impl App {
    fn new(renderer: RendererKind) -> Self {
        Self {
            renderer,
            page: Page::Ratatui,
            focus_mode: FocusMode::Outer,
            blog_index: 0,
            blog_viewing_post: false,
            blog_scroll: 0,
            ratatui_scroll: 0,
            about_scroll: 0,
            scroll_up_area: Rect::default(),
            scroll_down_area: Rect::default(),
            transition_effect: None,
            bg_tick: 0,
            last_frame: web_time::Instant::now(),
            grid_cols: 0,
            grid_rows: 0,
            hover_col: 0,
            hover_row: 0,
            trail: Vec::new(),
            mouse_moving: false,
            mouse_idle_ticks: 0,
            tab_area: Rect::default(),
            tab_rects: Vec::new(),
            tab_page_indices: Vec::new(),
            center_tab_idx: 0,
            carousel_effect: None,
            link_areas: Vec::new(),
            link_targets: Vec::new(),
            blog_item_areas: Vec::new(),
            blog_back_area: Rect::default(),
            footer_area: Rect::default(),
            renderer_button_areas: Vec::new(),
            content_area: Rect::default(),
            blog_list_area: Rect::default(),
            blog_content_area: Rect::default(),
            btn_effects: Vec::new(),
            tab_glow_effect: None,
            tab_hover_effects: Vec::new(),
            last_hovered_tab: None,
            link_hover_effects: Vec::new(),
            last_hovered_link: None,
            dsl_effects_scroll: 0,
            dsl_effects_cache: Vec::new(),
            frame_elapsed: Duration::from_millis(0),
            navbar_breath_tick: 0.0,
            blog_nav_effect: None,
            prev_blog_index: 0,
        }
    }

    fn trigger_transition(&mut self) {
        let dark = Color::Rgb(5, 4, 4);
        let effect = match self.page {
            Page::Ratatui => fx::fade_from(
                dark,
                dark,
                EffectTimer::from_ms(400, Interpolation::CubicOut),
            ),
            Page::Blog => fx::coalesce(EffectTimer::from_ms(400, Interpolation::SineOut)),
            Page::About => fx::sweep_in(
                Motion::UpToDown,
                8,
                2,
                dark,
                EffectTimer::from_ms(500, Interpolation::QuadOut),
            ),
            Page::Effects => fx::coalesce(EffectTimer::from_ms(500, Interpolation::SineOut)),
        };
        self.transition_effect = Some(effect);
    }

    fn reset_page_interaction_state(&mut self) {
        self.link_areas.clear();
        self.link_targets.clear();
        self.blog_item_areas.clear();
        self.blog_back_area = Rect::default();
        self.footer_area = Rect::default();
        self.renderer_button_areas.clear();
        self.scroll_up_area = Rect::default();
        self.scroll_down_area = Rect::default();
        self.blog_list_area = Rect::default();
        self.blog_content_area = Rect::default();
    }

    fn switch_renderer(&mut self, renderer: RendererKind) {
        if renderer == self.renderer {
            return;
        }

        let _ = call_js_function("griftSetRendererAndReload", [renderer.storage_value()]);
    }

    fn carousel_transition_effect() -> Effect {
        let dark = Color::Rgb(5, 4, 4);
        fx::parallel(&[
            fx::slide_in(
                Motion::LeftToRight,
                4,
                2,
                dark,
                EffectTimer::from_ms(350, Interpolation::QuadOut),
            ),
            fx::sweep_in(
                Motion::LeftToRight,
                6,
                2,
                dark,
                EffectTimer::from_ms(300, Interpolation::SineOut),
            ),
            fx::fade_from(
                dark,
                dark,
                EffectTimer::from_ms(300, Interpolation::CubicOut),
            ),
        ])
    }

    fn switch_page(&mut self, page: Page) {
        if self.page != page {
            self.page = page;
            self.focus_mode = FocusMode::Outer;
            self.tab_glow_effect = None;
            self.blog_scroll = 0;
            self.blog_viewing_post = false;
            self.reset_page_interaction_state();
            self.trigger_transition();
            self.carousel_effect = Some(Self::carousel_transition_effect());
        }
    }

    fn switch_to_prev_tab(&mut self) {
        let idx = self.page.index();
        if idx > 0 {
            self.switch_page(Page::ALL[idx - 1]);
        } else {
            // Wrap around to last tab
            self.switch_page(Page::ALL[Page::ALL.len() - 1]);
        }
    }

    fn switch_to_next_tab(&mut self) {
        let idx = self.page.index();
        if idx + 1 < Page::ALL.len() {
            self.switch_page(Page::ALL[idx + 1]);
        } else {
            // Wrap around to first tab
            self.switch_page(Page::ALL[0]);
        }
    }

    fn trigger_btn_effect(&mut self, area: Rect) {
        let effect = fx::fade_from(
            Color::Rgb(146, 136, 122),
            Color::Rgb(48, 16, 14),
            EffectTimer::from_ms(400, Interpolation::CubicOut),
        );
        self.btn_effects.push((area, effect));
    }

    fn trigger_link_effect(&mut self, area: Rect) {
        let dark = Color::Rgb(5, 4, 4);
        let sweep = fx::sweep_in(
            Motion::LeftToRight,
            6,
            2,
            dark,
            EffectTimer::from_ms(400, Interpolation::QuadOut),
        );
        self.btn_effects.push((area, sweep));
        let shift = fx::hsl_shift_fg([25.0, 12.0, 18.0], (500, Interpolation::SineOut));
        self.btn_effects.push((area, shift));
    }

    fn is_hovered(&self, area: Rect) -> bool {
        self.hover_col >= area.x
            && self.hover_col < area.right()
            && self.hover_row >= area.y
            && self.hover_row < area.bottom()
    }

    fn render_scroll_page(
        &mut self,
        frame: &mut Frame,
        area: Rect,
        lines: Vec<Line<'static>>,
        scroll: &mut usize,
        hint: &str,
        outer_title: Option<Line<'static>>,
        inner_title: Option<Line<'static>>,
    ) {
        self.render_scrollable_content(frame, area, lines, scroll, outer_title, inner_title, hint);
    }

    fn handle_key_event(&mut self, key: KeyEvent) {
        match self.focus_mode {
            FocusMode::Outer => {
                // Outer mode: arrows move across tabs, Up/Down passively scroll content
                match key.code {
                    KeyCode::Left => self.switch_to_prev_tab(),
                    KeyCode::Right => self.switch_to_next_tab(),
                    KeyCode::Up | KeyCode::Down => {
                        // Passive scroll of current tab content
                        self.handle_passive_scroll(key);
                    }
                    KeyCode::Enter => {
                        // Enter focused mode for the current tab
                        self.focus_mode = FocusMode::Focused;
                    }
                    _ => {}
                }
            }
            FocusMode::Focused => {
                // Check for Escape first — always returns to outer mode
                if key.code == KeyCode::Esc {
                    // For Blog post view, first exit to title list (stay focused)
                    if self.page == Page::Blog && self.blog_viewing_post {
                        self.blog_exit_post();
                        return;
                    }
                    self.focus_mode = FocusMode::Outer;
                    return;
                }
                // Delegate to page-specific focused handler
                match self.page {
                    Page::Ratatui => self.handle_scroll_event_focused(key, ScrollTarget::Ratatui),
                    Page::Blog => self.handle_blog_event(key),
                    Page::About => self.handle_scroll_event_focused(key, ScrollTarget::About),
                    Page::Effects => self.handle_effects_event_focused(key),
                }
            }
        }
    }

    /// Passive scroll in Outer mode — only Up/Down scroll content, no interaction
    fn handle_passive_scroll(&mut self, key: KeyEvent) {
        let step = 2;
        match self.page {
            Page::Blog => match key.code {
                KeyCode::Up => self.blog_scroll = self.blog_scroll.saturating_sub(1),
                KeyCode::Down => self.blog_scroll += 1,
                _ => {}
            },
            Page::Ratatui => match key.code {
                KeyCode::Up => self.ratatui_scroll = self.ratatui_scroll.saturating_sub(step),
                KeyCode::Down => self.ratatui_scroll += step,
                _ => {}
            },
            Page::About => match key.code {
                KeyCode::Up => self.about_scroll = self.about_scroll.saturating_sub(step),
                KeyCode::Down => self.about_scroll += step,
                _ => {}
            },
            Page::Effects => match key.code {
                KeyCode::Up => {
                    self.dsl_effects_scroll = self.dsl_effects_scroll.saturating_sub(step)
                }
                KeyCode::Down => self.dsl_effects_scroll += step,
                _ => {}
            },
        }
    }

    fn handle_mouse_event(&mut self, event: MouseEvent) {
        // The ratzilla MouseEvent already provides terminal grid coordinates
        // (col, row) via beamterm's TerminalMouseHandler — no manual conversion needed.
        let col = event.col;
        let row = event.row;

        // Update hover position on any mouse event
        let prev_col = self.hover_col;
        let prev_row = self.hover_row;
        self.hover_col = col;
        self.hover_row = row;

        // Track mouse movement for cursor trail
        if col != prev_col || row != prev_row {
            self.mouse_moving = true;
            self.mouse_idle_ticks = 0;
            // Add trail point
            self.trail.push((col, row, TRAIL_INITIAL_INTENSITY));
            // Keep trail limited
            if self.trail.len() > MAX_TRAIL_LENGTH {
                self.trail.remove(0);
            }
        }

        if event.kind == MouseEventKind::ButtonDown(MouseButton::Left) {
            for (renderer, area) in &self.renderer_button_areas {
                if col >= area.x && col < area.right() && row >= area.y && row < area.bottom() {
                    self.switch_renderer(*renderer);
                    return;
                }
            }

            // Check tab clicks using individual tab areas
            if row >= self.tab_area.y && row < self.tab_area.bottom() {
                for (i, tab_rect) in self.tab_rects.iter().enumerate() {
                    if col >= tab_rect.x
                        && col < tab_rect.right()
                        && row >= tab_rect.y
                        && row < tab_rect.bottom()
                    {
                        if let Some(&page_idx) = self.tab_page_indices.get(i) {
                            self.trigger_btn_effect(*tab_rect);
                            self.switch_page(Page::ALL[page_idx]);
                            // Clicking a tab returns to outer mode
                            self.focus_mode = FocusMode::Outer;
                            return;
                        }
                    }
                }
                // Clicked in tab bar but not on a tab — return to outer mode
                if self.focus_mode == FocusMode::Focused {
                    self.focus_mode = FocusMode::Outer;
                }
                return;
            }

            // Click in content area — enter focused mode if in outer mode
            if self.focus_mode == FocusMode::Outer
                && col >= self.content_area.x
                && col < self.content_area.right()
                && row >= self.content_area.y
                && row < self.content_area.bottom()
            {
                self.focus_mode = FocusMode::Focused;
            }

            // Click outside content area while focused — return to outer mode
            if self.focus_mode == FocusMode::Focused
                && (col < self.content_area.x
                    || col >= self.content_area.right()
                    || row < self.content_area.y
                    || row >= self.content_area.bottom())
            {
                self.focus_mode = FocusMode::Outer;
                return;
            }

            // Check link clicks on the pages that have links
            let clicked_link = self
                .link_areas
                .iter()
                .zip(&self.link_targets)
                .find(|(area, _)| {
                    col >= area.x && col < area.right() && row >= area.y && row < area.bottom()
                })
                .map(|(area, (_, url))| (*area, url.clone()));
            if let Some((area, url)) = clicked_link {
                self.trigger_link_effect(area);
                self.trigger_transition();
                open_url(&url);
                return;
            }

            // Check blog item clicks
            if self.page == Page::Blog {
                // Check back button click (narrow mode)
                if self.blog_back_area.width > 0
                    && col >= self.blog_back_area.x
                    && col < self.blog_back_area.right()
                    && row >= self.blog_back_area.y
                    && row < self.blog_back_area.bottom()
                {
                    self.trigger_btn_effect(self.blog_back_area);
                    self.blog_exit_post();
                    return;
                }

                for (i, area) in self.blog_item_areas.iter().enumerate() {
                    if col >= area.x
                        && col < area.right()
                        && row >= area.y
                        && row < area.bottom()
                        && i < BLOG_ENTRIES.len()
                    {
                        self.trigger_btn_effect(*area);
                        self.blog_open_post(i);
                        return;
                    }
                }
            }

            // Check scroll arrow button clicks
            if self.scroll_up_area.width > 0
                && col >= self.scroll_up_area.x
                && col < self.scroll_up_area.right()
                && row >= self.scroll_up_area.y
                && row < self.scroll_up_area.bottom()
            {
                self.trigger_btn_effect(self.scroll_up_area);
                self.handle_key_event(KeyEvent {
                    code: KeyCode::Up,
                    shift: false,
                    ctrl: false,
                    alt: false,
                });
                return;
            }
            if self.scroll_down_area.width > 0
                && col >= self.scroll_down_area.x
                && col < self.scroll_down_area.right()
                && row >= self.scroll_down_area.y
                && row < self.scroll_down_area.bottom()
            {
                self.trigger_btn_effect(self.scroll_down_area);
                self.handle_key_event(KeyEvent {
                    code: KeyCode::Down,
                    shift: false,
                    ctrl: false,
                    alt: false,
                });
                return;
            }
        }
    }

    // ── Blog: Event Handling ──────────────────────────────────────────
    // Two modes: list (browsing titles) and post (reading content).
    // Focused list: Up/Down select, Enter/Right open.
    // Focused post: Up/Down scroll, Left/Esc back to list.
    // All selection goes through blog_select(); all opens through blog_open_post().

    fn handle_blog_event(&mut self, key: KeyEvent) {
        if self.blog_viewing_post {
            match key.code {
                KeyCode::Up => self.blog_scroll = self.blog_scroll.saturating_sub(1),
                KeyCode::Down => self.blog_scroll += 1,
                KeyCode::Left => self.blog_exit_post(),
                _ => {}
            }
        } else {
            let count = BLOG_ENTRIES.len();
            match key.code {
                KeyCode::Up if count > 0 => {
                    self.blog_select(self.blog_index.saturating_sub(1));
                }
                KeyCode::Down if count > 0 => {
                    self.blog_select((self.blog_index + 1).min(count - 1));
                }
                KeyCode::Enter | KeyCode::Right => {
                    self.blog_open_post(self.blog_index);
                }
                _ => {}
            }
        }
    }

    /// Move selection to `index`, triggering a nav effect on the affected items.
    fn blog_select(&mut self, index: usize) {
        if index >= BLOG_ENTRIES.len() || index == self.blog_index {
            return;
        }
        self.prev_blog_index = self.blog_index;
        self.blog_index = index;
        self.blog_scroll = 0;
        self.blog_nav_effect = Some(fx::fade_from(
            Color::Rgb(66, 54, 48),
            Color::Rgb(5, 4, 4),
            EffectTimer::from_ms(250, Interpolation::QuadOut),
        ));
    }

    /// Open a blog post by index. Selects it first if not already selected.
    fn blog_open_post(&mut self, index: usize) {
        if index >= BLOG_ENTRIES.len() {
            return;
        }
        if self.blog_index != index {
            self.blog_select(index);
        }
        self.blog_viewing_post = true;
        self.blog_scroll = 0;
        self.focus_mode = FocusMode::Focused;
        self.trigger_transition();
    }

    /// Return from post view to the title list.
    fn blog_exit_post(&mut self) {
        self.blog_viewing_post = false;
        self.blog_scroll = 0;
        self.trigger_transition();
    }
    fn handle_scroll_event_focused(&mut self, key: KeyEvent, target: ScrollTarget) {
        let scroll = match target {
            ScrollTarget::Ratatui => &mut self.ratatui_scroll,
            ScrollTarget::About => &mut self.about_scroll,
        };
        let step = 2;
        match key.code {
            KeyCode::Up => {
                *scroll = scroll.saturating_sub(step);
            }
            KeyCode::Down => {
                *scroll += step;
            }
            _ => {}
        }
    }

    fn handle_effects_event_focused(&mut self, key: KeyEvent) {
        let step = 2;
        match key.code {
            KeyCode::Up => {
                self.dsl_effects_scroll = self.dsl_effects_scroll.saturating_sub(step);
            }
            KeyCode::Down => {
                self.dsl_effects_scroll += step;
            }
            _ => {}
        }
    }

    fn draw(&mut self, frame: &mut Frame) {
        let now = web_time::Instant::now();
        let elapsed_std = now - self.last_frame;
        self.last_frame = now;
        let elapsed = Duration::from_millis(elapsed_std.as_millis() as u32);
        self.frame_elapsed = elapsed;

        self.bg_tick = self.bg_tick.wrapping_add(1);
        // Advance navbar breathing tick (slow, calm rhythm)
        self.navbar_breath_tick += elapsed.as_millis() as f64 * 0.001;

        // Decay mouse trail
        self.mouse_idle_ticks = self.mouse_idle_ticks.saturating_add(1);
        if self.mouse_idle_ticks > 3 {
            self.mouse_moving = false;
        }
        // Fade trail points
        self.trail.retain_mut(|(_, _, intensity)| {
            *intensity = intensity.saturating_sub(TRAIL_FADE_RATE);
            *intensity > 0
        });

        // Render background animation across entire area
        self.render_background(frame);

        let full_area = frame.area();

        // Store grid dimensions for mouse coordinate conversion
        self.grid_cols = full_area.width;
        self.grid_rows = full_area.height;

        // Center the main content with margins to show animated background border
        // Use 1-tile border on narrow screens (<80 tiles) for better usability
        let h_margin = if full_area.width < 80 {
            1
        } else {
            (full_area.width / MARGIN_DIVISOR).min(2)
        };
        let v_margin = (full_area.height / MARGIN_DIVISOR).min(1);

        let [_, center_v, footer_area] = Layout::vertical([
            Constraint::Length(v_margin),
            Constraint::Min(10),
            Constraint::Length(1),
        ])
        .areas(full_area);

        let [_, main_area, _] = Layout::horizontal([
            Constraint::Length(h_margin),
            Constraint::Min(20),
            Constraint::Length(h_margin),
        ])
        .areas(center_v);

        let [tab_area, content_area] =
            Layout::vertical([Constraint::Length(3), Constraint::Min(1)]).areas(main_area);

        self.content_area = content_area;
        self.render_footer(frame, footer_area);

        self.render_tabs(frame, tab_area);

        // ── Navbar breathing effect ─────────────────────────────────────
        // Per-character darken_fg: center brighter, edges dimmer, with
        // procedural per-column offset for an organic breathing pulse.
        {
            let buf = frame.buffer_mut();
            let tab_row = tab_area.y + 1; // text row inside bordered tab area
            let tab_left = tab_area.x + 1;
            let tab_right = tab_area.right().saturating_sub(1);
            let tab_span = (tab_right as f64 - tab_left as f64).max(1.0);
            let center = tab_left as f64 + tab_span * 0.5;
            let t = self.navbar_breath_tick;

            for x in tab_left..tab_right {
                let pos = Position::new(x, tab_row);
                if let Some(cell) = buf.cell_mut(pos) {
                    // Normalized distance from center: 0.0 = center, 1.0 = edge
                    let dist = ((x as f64 - center).abs() / (tab_span * 0.5)).min(1.0);

                    // Per-character phase offset for organic wave feel
                    let phase_offset = (x as f64 - tab_left as f64) * 0.18;

                    // Slow breathing: sin wave with ~6s period per cycle
                    let breath = (t * 1.05 + phase_offset).sin() * 0.5 + 0.5;

                    // Base darkening: center gets light dimming, edges get heavy dimming
                    // Range: center ~0.15, edges ~0.75 (dim & tarnished)
                    let base_darken = 0.15 + dist * 0.60;

                    // Breathing modulates darkening by ±0.12
                    let darken = (base_darken + breath * 0.12).min(0.90);

                    // Apply darken_fg: reduce each RGB channel of fg
                    let keep = 1.0 - darken;
                    let (r, g, b) = match cell.fg {
                        Color::Rgb(r, g, b) => (r, g, b),
                        _ => (200, 200, 210),
                    };
                    cell.set_fg(Color::Rgb(
                        (r as f64 * keep) as u8,
                        (g as f64 * keep) as u8,
                        (b as f64 * keep) as u8,
                    ));
                }
            }
        }

        // Render fire glow effect on the selected tab
        if let Some(selected_tab_rect) = self.tab_rects.get(self.center_tab_idx).copied() {
            if self.tab_glow_effect.is_none() {
                // Subtle warm copper/gold hsl shift
                let fg_shift = [8.0, 10.0, 6.0];
                let timer = (1800, Interpolation::SineIn);
                let glow = fx::hsl_shift_fg(fg_shift, timer).with_filter(CellFilter::Text);
                self.tab_glow_effect = Some(fx::repeating(fx::ping_pong(glow)));
            }
            if let Some(ref mut effect) = self.tab_glow_effect {
                frame.render_effect(effect, selected_tab_rect, elapsed);
            }
        }

        // Tab hover translate effect — triggers when a new tab is hovered
        let current_hovered_tab = self
            .tab_rects
            .iter()
            .enumerate()
            .find(|(_, r)| self.is_hovered(**r))
            .map(|(i, _)| i);
        if current_hovered_tab != self.last_hovered_tab {
            if let Some(idx) = current_hovered_tab {
                if self.tab_rects.get(idx).is_some() {
                    let dissolve = fx::dissolve(EffectTimer::from_ms(400, Interpolation::QuadOut));
                    self.tab_hover_effects.push((idx, dissolve));
                    if let Some(tab_rect) = self.tab_rects.get(idx).copied() {
                        let shift =
                            fx::hsl_shift_fg([20.0, 10.0, 14.0], (450, Interpolation::SineOut));
                        self.btn_effects.push((tab_rect, shift));
                    }
                }
            }
            self.last_hovered_tab = current_hovered_tab;
        }
        // Process tab hover effects
        self.tab_hover_effects.retain_mut(|(idx, effect)| {
            if effect.running() {
                if let Some(tab_rect) = self.tab_rects.get(*idx).copied() {
                    frame.render_effect(effect, tab_rect, elapsed);
                }
                true
            } else {
                false
            }
        });

        // Process carousel transition effect
        if let Some(ref mut effect) = self.carousel_effect {
            if effect.running() {
                frame.render_effect(effect, tab_area, elapsed);
            }
        }
        if self.carousel_effect.as_ref().is_some_and(|e| !e.running()) {
            self.carousel_effect = None;
        }

        match self.page {
            Page::Ratatui => self.render_ratatui(frame, content_area),
            Page::Effects => self.render_effects(frame, content_area),
            Page::Blog => self.render_blog(frame, content_area),
            Page::About => self.render_about(frame, content_area),
        }

        // Process blog navigation effect — apply only to the affected title areas
        if let Some(ref mut effect) = self.blog_nav_effect {
            if effect.running() {
                // Apply effect only to the new and previous blog title areas
                if let Some(new_area) = self.blog_item_areas.get(self.blog_index).copied() {
                    if new_area.width > 0 {
                        frame.render_effect(effect, new_area, elapsed);
                    }
                }
                if self.prev_blog_index != self.blog_index {
                    if let Some(old_area) = self.blog_item_areas.get(self.prev_blog_index).copied()
                    {
                        if old_area.width > 0 {
                            // Subtle inverse HSL shift to dim the old title (negative hue/sat/light)
                            let mut reverse = fx::hsl_shift_fg(
                                [-10.0, -5.0, -8.0],
                                (250, Interpolation::QuadOut),
                            );
                            frame.render_effect(&mut reverse, old_area, elapsed);
                        }
                    }
                }
            }
        }
        if self.blog_nav_effect.as_ref().is_some_and(|e| !e.running()) {
            self.blog_nav_effect = None;
        }

        // Focus indicator: subtle border highlight when in focused mode
        if self.focus_mode == FocusMode::Focused {
            let buf = frame.buffer_mut();
            let focus_fg = Color::Rgb(168, 44, 36);
            // Highlight the top and bottom border of content area
            for x in content_area.x..content_area.right() {
                for &y in &[content_area.y, content_area.bottom().saturating_sub(1)] {
                    let pos = Position::new(x, y);
                    if let Some(cell) = buf.cell_mut(pos) {
                        cell.set_fg(focus_fg);
                    }
                }
            }
            // Highlight the left and right border of content area
            for y in content_area.y..content_area.bottom() {
                for &x in &[content_area.x, content_area.right().saturating_sub(1)] {
                    let pos = Position::new(x, y);
                    if let Some(cell) = buf.cell_mut(pos) {
                        cell.set_fg(focus_fg);
                    }
                }
            }
        }

        // Process transition effects
        if let Some(ref mut effect) = self.transition_effect {
            if effect.running() {
                frame.render_effect(effect, content_area, elapsed);
            }
        }
        if self
            .transition_effect
            .as_ref()
            .is_some_and(|e| !e.running())
        {
            self.transition_effect = None;
        }

        // Process button effects
        self.btn_effects.retain_mut(|(area, effect)| {
            if effect.running() {
                frame.render_effect(effect, *area, elapsed);
                true
            } else {
                false
            }
        });

        // Link hover effects — triggers when a new link is hovered
        if !self.link_areas.is_empty() {
            let current_hovered_link = self
                .link_areas
                .iter()
                .enumerate()
                .find(|(_, r)| self.is_hovered(**r))
                .map(|(i, _)| i);
            if current_hovered_link != self.last_hovered_link {
                if let Some(idx) = current_hovered_link {
                    if let Some(link_rect) = self.link_areas.get(idx).copied() {
                        let hover_fx = fx::fade_from(
                            Color::Rgb(120, 36, 30),
                            Color::Rgb(5, 4, 4),
                            (400, Interpolation::QuadOut),
                        );
                        self.link_hover_effects.push((idx, hover_fx));
                        // Also trigger a subtle hsl shift
                        let shift_fx =
                            fx::hsl_shift_fg([15.0, 8.0, 10.0], (500, Interpolation::SineOut));
                        self.btn_effects.push((link_rect, shift_fx));
                    }
                }
                self.last_hovered_link = current_hovered_link;
            }
            // Process link hover effects
            self.link_hover_effects.retain_mut(|(idx, effect)| {
                if effect.running() {
                    if let Some(link_rect) = self.link_areas.get(*idx).copied() {
                        frame.render_effect(effect, link_rect, elapsed);
                    }
                    true
                } else {
                    false
                }
            });
        }

        // Render cursor trail
        if self.mouse_moving || !self.trail.is_empty() {
            let buf = frame.buffer_mut();
            for &(tx, ty, intensity) in &self.trail {
                let pos = Position::new(tx, ty);
                if let Some(cell) = buf.cell_mut(pos) {
                    let boost = (intensity as u16 / TRAIL_FADE_RATE as u16) as u8;
                    let (r, g, b) = match cell.bg {
                        Color::Rgb(r, g, b) => (r, g, b),
                        _ => (8, 9, 14),
                    };
                    cell.set_bg(Color::Rgb(
                        r.saturating_add(boost),
                        g.saturating_add(boost / 4),
                        b.saturating_add(boost / 4),
                    ));
                }
            }
        }
    }

    /// The cloth behind everything: an XOR texture folded into mirrored
    /// tiles, which draws the lozenges of cross-stitch, in red thread on
    /// black, lit as if by one unsteady candle.
    fn render_background(&self, frame: &mut Frame) {
        const TILE: i64 = 12;

        let area = frame.area();
        let buf = frame.buffer_mut();
        let t = self.navbar_breath_tick;

        let flicker = 0.74
            + 0.15 * (t * 2.3).sin()
            + 0.07 * (t * 7.1 + 1.3).sin()
            + 0.04 * (t * 13.7 + 0.4).sin();
        let drift = (t * 0.5) as i64;
        let half_w = (area.width as f64 * 0.5).max(1.0);
        let half_h = (area.height as f64 * 0.5).max(1.0);

        // Fold a coordinate into a mirrored tile, so the pattern is symmetric.
        let fold = |n: i64| (n.rem_euclid(2 * TILE) - TILE).abs();

        for y in area.y..area.bottom() {
            for x in area.x..area.right() {
                let pos = Position::new(x, y);
                if let Some(cell) = buf.cell_mut(pos) {
                    // A cell is about twice as tall as it is wide: two cells
                    // make one square stitch.
                    let u = fold(x as i64 / 2);
                    let v = fold(y as i64 + drift);
                    // Nested lozenges, with the XOR texture sewn between them.
                    let thread = if (u + v) % 6 == 0 {
                        1.0
                    } else if (u ^ v) % 7 == 0 {
                        0.4
                    } else {
                        0.0
                    };

                    let dx = (x as f64 - half_w) / half_w;
                    let dy = (y as f64 - half_h) / half_h;
                    let candle = (1.0 - 0.3 * (dx * dx + dy * dy)).max(0.0);
                    let shimmer =
                        0.75 + 0.25 * (x as f64 * 0.11 + y as f64 * 0.17 - t * 0.7).sin();
                    let light = thread * flicker * candle * shimmer;

                    let r = (5.0 + light * 40.0) as u8;
                    let g = (4.0 + light * 7.0) as u8;
                    let b = (4.0 + light * 6.0) as u8;

                    cell.set_bg(Color::Rgb(r, g, b));
                    cell.set_fg(Color::Rgb(
                        r.saturating_add(14),
                        g.saturating_add(10),
                        b.saturating_add(10),
                    ));
                }
            }
        }
    }

    fn render_footer(&mut self, frame: &mut Frame, area: Rect) {
        self.footer_area = area;
        self.renderer_button_areas.clear();

        if area.width == 0 || area.height == 0 {
            return;
        }

        let base_style = Style::default().fg(Color::Rgb(112, 98, 86));
        let mut cursor_x = area.right();
        let button_gap: u16 = 1;
        let row = area.y;
        let buf = frame.buffer_mut();

        for renderer in RendererKind::all().into_iter().rev() {
            let title = format!(" {} ", renderer.title());
            let width = title.chars().count() as u16;
            if cursor_x < area.x.saturating_add(width) {
                break;
            }

            cursor_x = cursor_x.saturating_sub(width);
            let button_area = Rect::new(cursor_x, row, width, 1);
            self.renderer_button_areas.push((renderer, button_area));

            let hovered = self.is_hovered(button_area);
            let style = if renderer == self.renderer {
                Style::default()
                    .fg(Color::Rgb(5, 4, 4))
                    .bg(Color::Rgb(226, 218, 200))
                    .bold()
            } else if hovered {
                Style::default()
                    .fg(Color::Rgb(250, 244, 228))
                    .bg(Color::Rgb(58, 26, 22))
                    .bold()
            } else {
                Style::default()
                    .fg(Color::Rgb(146, 136, 122))
                    .bg(Color::Rgb(22, 12, 11))
            };

            for (idx, ch) in title.chars().enumerate() {
                let pos = Position::new(cursor_x + idx as u16, row);
                if let Some(cell) = buf.cell_mut(pos) {
                    cell.set_char(ch);
                    cell.set_style(style);
                }
            }

            if cursor_x > area.x.saturating_add(button_gap) {
                cursor_x = cursor_x.saturating_sub(button_gap);
                let pos = Position::new(cursor_x, row);
                if let Some(cell) = buf.cell_mut(pos) {
                    cell.set_char(' ');
                    cell.set_style(base_style);
                }
            }
        }

        self.renderer_button_areas.reverse();

        // The label takes what the buttons leave.
        let width = cursor_x.saturating_sub(area.x.saturating_add(1));
        for (i, ch) in "renderer".chars().take(width as usize).enumerate() {
            if let Some(cell) = buf.cell_mut(Position::new(area.x + i as u16, row)) {
                cell.set_char(ch);
                cell.set_style(base_style);
            }
        }
    }

    fn render_tabs(&mut self, frame: &mut Frame, area: Rect) {
        self.tab_area = area;

        let pad: u16 = 1;
        let inner_x = area.x + 1; // after left border
        let inner_width = area.width.saturating_sub(2);
        let tab_row = area.y + 1;
        let divider_width: u16 = 1;

        let num_pages = Page::ALL.len();
        let selected_idx = self.page.index();

        // Compute padded widths for each page
        let tab_widths: Vec<u16> = Page::ALL
            .iter()
            .map(|p| p.title().chars().count() as u16 + pad * 2)
            .collect();

        // Calculate center position for selected tab
        let selected_width = tab_widths[selected_idx];
        let center_x = inner_x as i32 + (inner_width as i32 - selected_width as i32) / 2;

        // Collect carousel entries: (page_idx, x_position, width, is_center)
        let mut entries: Vec<(usize, i32, u16, bool)> = Vec::new();

        // Center entry
        entries.push((selected_idx, center_x, selected_width, true));

        // Fill rightward
        let right_edge = (inner_x + inner_width) as i32;
        let mut cursor = center_x + selected_width as i32 + divider_width as i32;
        let mut idx = (selected_idx + 1) % num_pages;
        while cursor < right_edge {
            let w = tab_widths[idx];
            entries.push((idx, cursor, w, false));
            cursor += w as i32 + divider_width as i32;
            idx = (idx + 1) % num_pages;
        }

        // Fill leftward
        idx = if selected_idx == 0 {
            num_pages - 1
        } else {
            selected_idx - 1
        };
        cursor = center_x - divider_width as i32;
        loop {
            let w = tab_widths[idx];
            let tab_start = cursor - w as i32;
            entries.push((idx, tab_start, w, false));
            if tab_start <= inner_x as i32 {
                break;
            }
            cursor = tab_start - divider_width as i32;
            idx = if idx == 0 { num_pages - 1 } else { idx - 1 };
        }

        // Sort entries by x position for consistent rendering
        entries.sort_by_key(|e| e.1);

        // Render the block border
        let block = Block::bordered()
            .border_type(BorderType::Rounded)
            .border_style(Color::Rgb(88, 28, 24))
            .title(Line::from(" ╬ RATATUI ╬ ").alignment(Alignment::Center))
            .title_style(Style::default().fg(Color::Rgb(207, 181, 59)).bold());
        frame.render_widget(block, area);

        // Build tab_rects, tab_page_indices, and render text directly into buffer
        let vis_left = inner_x;
        let vis_right = inner_x + inner_width;

        self.tab_rects.clear();
        self.tab_page_indices.clear();
        self.center_tab_idx = 0;

        let buf = frame.buffer_mut();

        for &(page_idx, x, width, is_center) in &entries {
            let raw_x = x;
            let raw_right = x + width as i32;
            let clipped_x = raw_x.max(vis_left as i32) as u16;
            let clipped_right = (raw_right.min(vis_right as i32) as u16).min(vis_right);

            if clipped_right > clipped_x {
                let rect_idx = self.tab_rects.len();
                self.tab_rects
                    .push(Rect::new(clipped_x, tab_row, clipped_right - clipped_x, 1));
                self.tab_page_indices.push(page_idx);

                if is_center {
                    self.center_tab_idx = rect_idx;
                }

                let style = self.tab_style(
                    Rect::new(clipped_x, tab_row, clipped_right - clipped_x, 1),
                    is_center,
                );

                // Write tab text into buffer, handling clipping
                let page = Page::ALL[page_idx];
                let padded_title = format!(" {} ", page.title());
                let chars: Vec<char> = padded_title.chars().collect();
                let char_offset = (clipped_x as i32 - raw_x).max(0) as usize;

                for (ci, &ch) in chars.iter().enumerate().skip(char_offset) {
                    let cx = raw_x + ci as i32;
                    if cx < vis_left as i32 {
                        continue;
                    }
                    if cx >= vis_right as i32 {
                        break;
                    }
                    let pos = Position::new(cx as u16, tab_row);
                    if let Some(cell) = buf.cell_mut(pos) {
                        cell.set_char(ch);
                        cell.set_style(style);
                    }
                }
            }

            // Render divider after this tab
            let div_x = raw_right;
            if div_x >= vis_left as i32 && div_x < vis_right as i32 {
                let pos = Position::new(div_x as u16, tab_row);
                if let Some(cell) = buf.cell_mut(pos) {
                    cell.set_char('│');
                    cell.set_style(Style::default().fg(Color::Rgb(112, 98, 86)));
                }
            }
        }
    }

    fn tab_style(&self, area: Rect, is_center: bool) -> Style {
        let hovered = self.is_hovered(area);
        let fg = if is_center {
            Color::Rgb(236, 230, 214)
        } else if hovered {
            Color::Rgb(250, 244, 228)
        } else {
            Color::Rgb(146, 136, 122)
        };

        if is_center {
            Style::default()
                .fg(fg)
                .bold()
                .add_modifier(Modifier::REVERSED)
        } else if hovered {
            Style::default().fg(fg).bold()
        } else {
            Style::default().fg(fg)
        }
    }

    fn render_ratatui(&mut self, frame: &mut Frame, area: Rect) {
        let mut lines: Vec<Line> = Vec::new();
        let mut links: Vec<PageLink> = Vec::new();
        let heading_colors = [GOLD, COPPER];

        push_styled_multiline(&mut lines, RATATUI_INTRO, Style::default().fg(BONE));
        push_blank_line(&mut lines);

        for ((group, projects), color) in PROJECTS.iter().zip(heading_colors.into_iter().cycle()) {
            lines.push(Line::styled(
                format!("── {group} ──"),
                Style::default().fg(color).bold(),
            ));
            push_blank_line(&mut lines);
            for (name, desc) in projects.iter() {
                let text = format!("  {name}");
                links.push(PageLink {
                    line: lines.len(),
                    text: text.clone(),
                    url: format!("https://github.com/gold-silver-copper/{name}"),
                });
                lines.push(Line::styled(text, Style::default().fg(LINK_TEXT_COLOR)));
                lines.push(Line::styled(
                    format!("    — {desc}"),
                    Style::default().fg(SUBTLE_TEXT_COLOR),
                ));
            }
            push_blank_line(&mut lines);
        }
        lines.push(prayer_rope());

        let hint = if self.focus_mode == FocusMode::Focused {
            "Esc: unfocus │ ↑↓: scroll │ tap a name"
        } else {
            "Enter/tap: focus │ ←→: tabs │ tap a name"
        };
        self.ratatui_scroll = self.render_link_page(
            frame,
            area,
            lines,
            links,
            self.ratatui_scroll,
            hint,
            Some(" Ratatui ".bold().fg(GOLD).into()),
            Some(" github.com/gold-silver-copper ".bold().fg(COPPER).into()),
        );
    }

    // ── Blog: Rendering ──────────────────────────────────────────────
    // Two views dispatched from render_blog:
    //   render_blog_post  — full post with back button and scrollable content
    //   render_blog_list  — scrollable list of titles with selection highlight

    fn render_blog(&mut self, frame: &mut Frame, area: Rect) {
        self.blog_back_area = Rect::default();
        if self.blog_viewing_post {
            self.render_blog_post(frame, area);
        } else {
            self.render_blog_list(frame, area);
        }
    }

    fn render_blog_post(&mut self, frame: &mut Frame, area: Rect) {
        self.blog_list_area = Rect::default();
        self.blog_item_areas.clear();

        let block = Block::bordered()
            .border_type(BorderType::Rounded)
            .border_style(Color::Rgb(88, 28, 24))
            .title(" Blog ".bold().fg(Color::Rgb(214, 208, 196)));
        let inner = block.inner(area);
        frame.render_widget(block, area);

        let [back_bar, scroll_area, nav_bar] = Layout::vertical([
            Constraint::Length(1),
            Constraint::Min(1),
            Constraint::Length(1),
        ])
        .areas(inner);

        // Back button
        let back_style = if self.is_hovered(back_bar) {
            Style::default().fg(Color::Rgb(250, 244, 228)).bold()
        } else {
            Style::default().fg(Color::Rgb(184, 115, 51))
        };
        frame.render_widget(
            Paragraph::new("◄ Back to posts").style(back_style),
            back_bar,
        );
        self.blog_back_area = back_bar;

        // Post content — parse markdown via md-tui
        let (_title, _date, content) = match BLOG_ENTRIES.get(self.blog_index) {
            Some(entry) => *entry,
            None => return,
        };

        let content_width = scroll_area.width.saturating_sub(4);
        let lines = md_to_lines(content, content_width);

        let visible_height = scroll_area.height.saturating_sub(2) as usize;
        let content_width = scroll_area.width.saturating_sub(2) as usize;
        let total_wrapped = Self::wrapped_line_count(&lines, content_width);
        let max_scroll = total_wrapped.saturating_sub(visible_height);
        self.blog_scroll = self.blog_scroll.min(max_scroll);

        let post = Paragraph::new(Text::from(lines))
            .wrap(Wrap { trim: false })
            .scroll((self.blog_scroll as u16, 0))
            .block(
                Block::bordered()
                    .border_type(BorderType::Rounded)
                    .border_style(Color::Rgb(52, 20, 18)),
            );
        frame.render_widget(post, scroll_area);
        self.blog_content_area = scroll_area;

        self.render_vertical_scrollbar(frame, scroll_area, self.blog_scroll, max_scroll);

        let hint = if self.focus_mode == FocusMode::Focused {
            "Esc/←: back │ ↑↓: scroll"
        } else {
            "Enter/tap: focus │ ←→: tabs"
        };
        self.render_scroll_arrows(frame, nav_bar, self.blog_scroll, max_scroll, hint);
    }

    fn render_blog_list(&mut self, frame: &mut Frame, area: Rect) {
        self.blog_list_area = area;
        self.blog_content_area = Rect::default();

        // Build list lines — one title + date + blank per entry
        let mut lines: Vec<Line> = Vec::new();
        let mut entry_line_indices: Vec<usize> = Vec::new();

        for (i, (title, date, _)) in BLOG_ENTRIES.iter().enumerate() {
            entry_line_indices.push(lines.len());

            let is_selected = self.blog_index == i;
            let is_hovered = self
                .blog_item_areas
                .get(i)
                .is_some_and(|r| self.is_hovered(*r));

            // Unified single selector: hover updates selection on mobile, highlight is always consistent
            let active = is_selected || is_hovered;
            let (style, marker) = if active {
                (Style::default().fg(Color::Rgb(207, 181, 59)).bold(), "▸ ")
            } else {
                (Style::default().fg(Color::Rgb(214, 208, 196)), "  ")
            };

            lines.push(Line::from(format!("{marker}{title}")).style(style));

            let date_style = if active {
                Style::default().fg(Color::Rgb(184, 115, 51))
            } else {
                Style::default().fg(Color::Rgb(84, 74, 66))
            };
            lines.push(Line::styled(format!("    {date}"), date_style));
            lines.push(Line::from(""));
        }

        let hint = if self.focus_mode == FocusMode::Focused {
            "Esc: unfocus │ ↑↓: select │ Enter/→: read"
        } else {
            "Enter/tap: focus │ ←→: tabs │ tap post"
        };

        let mut scroll = self.blog_scroll;
        let scroll_area = self.render_scrollable_content(
            frame,
            area,
            lines,
            &mut scroll,
            Some(" Blog ".bold().fg(Color::Rgb(214, 208, 196)).into()),
            Some(
                " Posts — tap to read "
                    .bold()
                    .fg(Color::Rgb(184, 115, 51))
                    .into(),
            ),
            hint,
        );
        self.blog_scroll = scroll;

        // Compute click areas for each blog title relative to scroll position
        let content_inner = Block::bordered()
            .border_type(BorderType::Rounded)
            .border_style(Color::Rgb(52, 20, 18))
            .inner(scroll_area);

        self.blog_item_areas.clear();
        for &line_idx in &entry_line_indices {
            if line_idx >= self.blog_scroll {
                let visible_row = (line_idx - self.blog_scroll) as u16;
                if visible_row + 2 <= content_inner.height {
                    // Touch target covers both title and date rows for mobile usability
                    self.blog_item_areas.push(Rect::new(
                        content_inner.x,
                        content_inner.y + visible_row,
                        content_inner.width,
                        2,
                    ));
                } else if visible_row < content_inner.height {
                    self.blog_item_areas.push(Rect::new(
                        content_inner.x,
                        content_inner.y + visible_row,
                        content_inner.width,
                        1,
                    ));
                } else {
                    self.blog_item_areas.push(Rect::default());
                }
            } else {
                self.blog_item_areas.push(Rect::default());
            }
        }
    }

    fn render_about(&mut self, frame: &mut Frame, area: Rect) {
        // Build the About page: how it is made → interactions → links
        let mut lines: Vec<Line> = Vec::new();

        push_section(
            &mut lines,
            "── This Terminal ──",
            "What you see in this tab is a Rust terminal UI compiled to WebAssembly and drawn as a grid of characters by Ratzilla. Ratatui provides the widgets, layout and text; TachyonFX provides the page transitions and hover effects. There is no JavaScript framework inside it.",
            SectionStyle::new(GOLD, BODY_TEXT_COLOR),
        );
        push_section(
            &mut lines,
            "── Renderers ──",
            "Ratzilla can draw the grid three ways: with WebGL2, on a 2D canvas, or as DOM elements. The buttons at the bottom right switch between them.",
            SectionStyle::new(COPPER, BODY_TEXT_COLOR),
        );

        lines.push(Line::styled(
            "── Interactions ──",
            Style::default().fg(GOLD).bold(),
        ));
        push_blank_line(&mut lines);
        push_bullet_list(
            &mut lines,
            &[
                "  • Swipe LEFT / RIGHT to switch between tabs",
                "  • Swipe UP / DOWN to scroll content",
                "  • Tap on tabs, links, and buttons to interact",
                "  • Mouse wheel scrolling works everywhere",
                "  • Arrow keys move between tabs; Enter focuses a tab, Esc leaves it",
            ],
            BODY_TEXT_COLOR,
        );
        push_blank_line(&mut lines);

        // ── Links ──
        lines.push(Line::styled(
            "── Links ──",
            Style::default().fg(SILVER).bold(),
        ));
        lines.push(Line::styled(
            "────────────",
            Style::default().fg(Color::Rgb(146, 136, 122)),
        ));

        // Link lines: each link label is on its own line, followed by a description line
        // We track the logical line index where each link label appears for click tracking
        let mut links: Vec<PageLink> = Vec::new();
        for (label, url, desc) in LINKS.iter() {
            let text = format!("  {label}");
            links.push(PageLink {
                line: lines.len(),
                text: text.clone(),
                url: (*url).to_owned(),
            });
            lines.push(Line::styled(text, Style::default().fg(LINK_TEXT_COLOR)));
            lines.push(Line::styled(
                format!("    — {desc}"),
                Style::default().fg(SUBTLE_TEXT_COLOR),
            ));
        }

        let about_hint = if self.focus_mode == FocusMode::Focused {
            "Esc: unfocus │ ↑↓: scroll │ tap links"
        } else {
            "Enter/tap: focus │ ←→: tabs │ tap links"
        };

        self.about_scroll = self.render_link_page(
            frame,
            area,
            lines,
            links,
            self.about_scroll,
            about_hint,
            Some(" About ".bold().fg(GOLD).into()),
            Some(" gold.silver.copper ".bold().fg(COPPER).into()),
        );
    }

    /// Render a scrolled page some of whose lines are links, and return the
    /// scroll position it settled on.
    #[allow(clippy::too_many_arguments)]
    fn render_link_page(
        &mut self,
        frame: &mut Frame,
        area: Rect,
        lines: Vec<Line<'static>>,
        links: Vec<PageLink>,
        scroll: usize,
        hint: &str,
        outer_title: Option<Line<'static>>,
        inner_title: Option<Line<'static>>,
    ) -> usize {
        // The page is drawn inside two bordered blocks with a one-line bar
        // under the inner one.
        let outer = Block::bordered().inner(area);
        let [scroll_area, _] =
            Layout::vertical([Constraint::Min(1), Constraint::Length(1)]).areas(outer);
        let content_inner = Block::bordered().inner(scroll_area);
        let content_width = scroll_area.width.saturating_sub(2) as usize;

        // Where each link lands once the lines above it have wrapped.
        let link_rows: Vec<usize> = links
            .iter()
            .map(|link| {
                let above = lines.get(..link.line).unwrap_or(&lines);
                Self::wrapped_line_count(above, content_width)
            })
            .collect();

        let mut scroll = scroll;
        self.render_scroll_page(
            frame,
            area,
            lines,
            &mut scroll,
            hint,
            outer_title,
            inner_title,
        );

        // A link scrolled out of view keeps its place in the list as an
        // empty area.
        self.link_areas.clear();
        self.link_targets.clear();
        for (link, row) in links.into_iter().zip(link_rows) {
            let visible = row
                .checked_sub(scroll)
                .filter(|r| *r < content_inner.height as usize);
            self.link_areas.push(match visible {
                Some(r) => Rect::new(
                    content_inner.x,
                    content_inner.y + r as u16,
                    content_inner.width,
                    1,
                ),
                None => Rect::default(),
            });
            self.link_targets.push((link.text, link.url));
        }

        // Draw the hovered link reversed.
        let style = Style::default()
            .fg(LINK_TEXT_COLOR)
            .add_modifier(Modifier::REVERSED);
        for (link_area, (text, _)) in self.link_areas.iter().zip(&self.link_targets) {
            if !self.is_hovered(*link_area) {
                continue;
            }
            let buf = frame.buffer_mut();
            for (k, ch) in text.chars().enumerate() {
                let x = link_area.x + k as u16;
                if x < link_area.right() {
                    if let Some(cell) = buf.cell_mut(Position::new(x, link_area.y)) {
                        cell.set_char(ch);
                        cell.set_style(style);
                    }
                }
            }
        }

        scroll
    }

    /// Compute total display rows after wrapping lines to the given width.
    ///
    /// Simulates ratatui's `WordWrapper` with `trim: false` to produce an
    /// accurate count that matches what `Paragraph::wrap(Wrap { trim: false })`
    /// will actually render.
    fn wrapped_line_count(lines: &[Line], wrap_width: usize) -> usize {
        if wrap_width == 0 {
            return lines.len();
        }
        let max_w = wrap_width;

        lines
            .iter()
            .map(|line| {
                let w = line.width();
                if w <= max_w {
                    return 1;
                }

                // Collect text from all spans for word-wrap simulation
                let text: String = line.iter().map(|span| span.content.as_ref()).collect();

                let mut count: usize = 0;
                let mut line_w: usize = 0;
                let mut word_w: usize = 0;
                let mut ws_w: usize = 0;
                let mut pending_empty = true;
                let mut non_ws_prev = false;

                for ch in text.chars() {
                    let is_ws = ch.is_whitespace();
                    let sym_w = UnicodeWidthChar::width(ch).unwrap_or(0);

                    // Skip characters wider than the line (matching ratatui's WordWrapper)
                    if sym_w > max_w {
                        continue;
                    }

                    let word_found = non_ws_prev && is_ws;
                    let untrimmed_overflow = pending_empty && (word_w + ws_w + sym_w > max_w);

                    if word_found || untrimmed_overflow {
                        line_w += ws_w + word_w;
                        pending_empty = line_w == 0;
                        ws_w = 0;
                        word_w = 0;
                    }

                    let line_full = line_w >= max_w;
                    let pending_overflow = sym_w > 0 && (line_w + ws_w + word_w >= max_w);

                    if line_full || pending_overflow {
                        count += 1;
                        pending_empty = true;
                        line_w = 0;
                        ws_w = 0;

                        if is_ws {
                            non_ws_prev = false;
                            continue;
                        }
                    }

                    if is_ws {
                        ws_w += sym_w;
                    } else {
                        word_w += sym_w;
                    }

                    non_ws_prev = !is_ws;
                }

                count + 1
            })
            .sum()
    }

    fn render_scrollable_content(
        &mut self,
        frame: &mut Frame,
        area: Rect,
        lines: Vec<Line<'static>>,
        scroll: &mut usize,
        outer_title: Option<Line<'static>>,
        inner_title: Option<Line<'static>>,
        hint: &str,
    ) -> Rect {
        let mut block = Block::bordered()
            .border_type(BorderType::Rounded)
            .border_style(Color::Rgb(88, 28, 24));
        if let Some(title) = outer_title {
            block = block.title(title);
        }

        let inner = block.inner(area);
        frame.render_widget(block, area);

        let [scroll_area, nav_bar] =
            Layout::vertical([Constraint::Min(1), Constraint::Length(1)]).areas(inner);

        let visible_height = scroll_area.height.saturating_sub(2) as usize;
        let content_width = scroll_area.width.saturating_sub(2) as usize;
        let total_wrapped = Self::wrapped_line_count(&lines, content_width);
        let max_scroll = total_wrapped.saturating_sub(visible_height);
        *scroll = (*scroll).min(max_scroll);

        let mut content_block = Block::bordered()
            .border_type(BorderType::Rounded)
            .border_style(Color::Rgb(52, 20, 18));
        if let Some(title) = inner_title {
            content_block = content_block.title(title);
        }

        let content = Paragraph::new(Text::from(lines))
            .wrap(Wrap { trim: false })
            .scroll((*scroll as u16, 0))
            .block(content_block);
        frame.render_widget(content, scroll_area);

        // Render vertical scrollbar on the right border if content overflows
        self.render_vertical_scrollbar(frame, scroll_area, *scroll, max_scroll);

        self.render_scroll_arrows(frame, nav_bar, *scroll, max_scroll, hint);

        scroll_area
    }

    fn render_scroll_arrows(
        &mut self,
        frame: &mut Frame,
        nav_bar: Rect,
        scroll: usize,
        max_scroll: usize,
        hint: &str,
    ) {
        let arrow_width: u16 = 3;
        let [up_area, center_area, down_area] = Layout::horizontal([
            Constraint::Length(arrow_width),
            Constraint::Min(1),
            Constraint::Length(arrow_width),
        ])
        .areas(nav_bar);

        self.scroll_up_area = up_area;
        self.scroll_down_area = down_area;

        let can_up = scroll > 0;
        let can_down = scroll < max_scroll;

        let up_hovered = can_up && self.is_hovered(up_area);
        let down_hovered = can_down && self.is_hovered(down_area);

        let up_style = if up_hovered {
            Style::default().fg(Color::Rgb(250, 244, 228)).bold()
        } else if can_up {
            Style::default().fg(Color::Rgb(146, 136, 122))
        } else {
            Style::default().fg(Color::Rgb(38, 22, 20))
        };
        let down_style = if down_hovered {
            Style::default().fg(Color::Rgb(250, 244, 228)).bold()
        } else if can_down {
            Style::default().fg(Color::Rgb(146, 136, 122))
        } else {
            Style::default().fg(Color::Rgb(38, 22, 20))
        };

        frame.render_widget(
            Paragraph::new(" ▲ ")
                .style(up_style)
                .alignment(Alignment::Center),
            up_area,
        );
        frame.render_widget(
            Paragraph::new(" ▼ ")
                .style(down_style)
                .alignment(Alignment::Center),
            down_area,
        );

        let center_text =
            Self::scroll_hint_text(hint, scroll, max_scroll, center_area.width as usize);
        frame.render_widget(
            Paragraph::new(center_text)
                .alignment(Alignment::Center)
                .style(Style::default().fg(MUTED_TEXT_COLOR)),
            center_area,
        );
    }

    fn scroll_hint_text(hint: &str, scroll: usize, max_scroll: usize, available: usize) -> String {
        let indicator = if max_scroll > 0 {
            format!("{}/{}", scroll + 1, max_scroll + 1)
        } else {
            "─".to_string()
        };

        let full_text = format!("{hint} │ {indicator}");
        if full_text.chars().count() <= available {
            return full_text;
        }

        let segments: Vec<&str> = hint.split('│').collect();
        for drop_count in 1..segments.len() {
            let trimmed_hint = segments[drop_count..]
                .iter()
                .map(|s| s.trim())
                .collect::<Vec<_>>()
                .join(" │ ");
            let candidate = format!("{trimmed_hint} │ {indicator}");
            if candidate.chars().count() <= available {
                return candidate;
            }
        }

        indicator
    }

    /// Render a vertical scrollbar on the right border of the given area.
    /// Only renders if the content overflows (max_scroll > 0).
    fn render_vertical_scrollbar(
        &self,
        frame: &mut Frame,
        area: Rect,
        scroll: usize,
        max_scroll: usize,
    ) {
        if max_scroll == 0 || area.height < 4 {
            return; // Content fits — no scrollbar needed
        }
        let track_height = area.height.saturating_sub(2) as usize; // exclude top/bottom border
        if track_height == 0 {
            return;
        }
        // Compute thumb size and position
        let thumb_size = (track_height * track_height / (track_height + max_scroll)).max(1);
        let thumb_pos = if max_scroll > 0 {
            scroll * (track_height - thumb_size) / max_scroll
        } else {
            0
        };
        let bar_x = area.right().saturating_sub(1); // right border column
        let buf = frame.buffer_mut();
        for i in 0..track_height {
            let y = area.y + 1 + i as u16; // skip top border
            let pos = Position::new(bar_x, y);
            if let Some(cell) = buf.cell_mut(pos) {
                if i >= thumb_pos && i < thumb_pos + thumb_size {
                    // Thumb: bright scrollbar indicator
                    cell.set_char('┃');
                    cell.set_fg(Color::Rgb(146, 136, 122));
                } else {
                    // Track: subtle indicator
                    cell.set_char('│');
                    cell.set_fg(Color::Rgb(38, 22, 20));
                }
            }
        }
    }

    /// Get (category, title, dsl_src) for the given global index into the
    /// combined static + procedural effect list.
    fn dsl_entry_info(global_index: usize) -> (String, String, String) {
        if global_index < DSL_SHOWCASE.len() {
            let e = &DSL_SHOWCASE[global_index];
            (
                e.category.to_string(),
                e.title.to_string(),
                e.dsl.to_string(),
            )
        } else {
            procedural_dsl_entry(global_index - DSL_SHOWCASE.len())
        }
    }

    /// Ensure the DSL effects cache has an entry at `index`, compiling on
    /// demand. Returns true if an effect exists at that slot.
    fn ensure_dsl_effect(&mut self, index: usize) -> bool {
        // Grow cache if needed
        if index >= self.dsl_effects_cache.len() {
            self.dsl_effects_cache.resize_with(index + 1, || None);
        }
        if self.dsl_effects_cache[index].is_none() {
            let (_cat, _title, dsl_src) = Self::dsl_entry_info(index);
            self.dsl_effects_cache[index] = compile_dsl_effect(&dsl_src);
        }
        self.dsl_effects_cache[index].is_some()
    }

    fn render_effects(&mut self, frame: &mut Frame, area: Rect) {
        let elapsed = self.frame_elapsed;
        let total = total_dsl_effects();

        // ── outer border ────────────────────────────────────────────────
        let block = Block::bordered()
            .border_type(BorderType::Rounded)
            .border_style(Color::Rgb(88, 28, 24))
            .title(
                " TachyonFX DSL Showcase "
                    .bold()
                    .fg(Color::Rgb(207, 181, 59)),
            );
        let inner = block.inner(area);
        frame.render_widget(block, area);

        if inner.height < 4 || inner.width < 10 {
            return;
        }

        // ── layout: scrollable entries + nav bar ────────────────────────
        let [entries_area, nav_bar] =
            Layout::vertical([Constraint::Min(1), Constraint::Length(1)]).areas(inner);

        // Height of each effect entry: 3-row demo + title line + 1 blank
        let entry_height: u16 = 5;
        let visible_slots = (entries_area.height / entry_height).max(1) as usize;
        let max_scroll = total.saturating_sub(visible_slots);
        self.dsl_effects_scroll = self.dsl_effects_scroll.min(max_scroll);

        let start_idx = self.dsl_effects_scroll;
        let end_idx = (start_idx + visible_slots).min(total);

        // ── pre-compile visible effects ─────────────────────────────────
        for idx in start_idx..end_idx {
            self.ensure_dsl_effect(idx);
        }

        // ── render each visible entry ───────────────────────────────────
        for (slot, idx) in (start_idx..end_idx).enumerate() {
            let slot_y = entries_area.y + (slot as u16) * entry_height;
            if slot_y + entry_height > entries_area.bottom() {
                break;
            }

            let (category, title, dsl_src) = Self::dsl_entry_info(idx);

            // Title row
            let title_area = Rect::new(entries_area.x, slot_y, entries_area.width, 1);
            let label = format!(" {:>3}. [{}] {}", idx + 1, category, title,);
            frame.render_widget(
                Paragraph::new(label).style(Style::default().fg(Color::Rgb(207, 181, 59)).bold()),
                title_area,
            );

            // DSL code hint (first meaningful line, truncated)
            let code_line = dsl_src
                .lines()
                .map(|l| l.trim())
                .find(|l| !l.is_empty())
                .unwrap_or("...");
            let code_area = Rect::new(
                entries_area.x + 1,
                slot_y + 1,
                entries_area.width.saturating_sub(2),
                1,
            );
            let max_chars = code_area.width.saturating_sub(2) as usize;
            let code_display = if code_line.chars().count() > code_area.width as usize {
                let truncated: String = code_line.chars().take(max_chars).collect();
                format!("{}…", truncated)
            } else {
                code_line.to_string()
            };
            frame.render_widget(
                Paragraph::new(code_display).style(Style::default().fg(Color::Rgb(120, 110, 98))),
                code_area,
            );

            // Demo area (3 rows with sample text)
            let demo_area = Rect::new(
                entries_area.x + 1,
                slot_y + 2,
                entries_area.width.saturating_sub(2),
                2,
            );
            let sample = format!("│ {} │", title);
            frame.render_widget(
                Paragraph::new(vec![
                    Line::styled(
                        &sample,
                        Style::default().fg(Color::Rgb(232, 226, 210)).bold(),
                    ),
                    Line::styled(
                        "─".repeat(demo_area.width as usize),
                        Style::default().fg(Color::Rgb(88, 28, 24)),
                    ),
                ]),
                demo_area,
            );

            // Apply compiled effect to the entire entry section
            // (title + code hint + demo area) so the effect is fully visible
            let entry_area = Rect::new(
                entries_area.x,
                slot_y,
                entries_area.width,
                entry_height.min(entries_area.bottom().saturating_sub(slot_y)),
            );
            if let Some(Some(ref mut effect)) = self.dsl_effects_cache.get_mut(idx) {
                frame.render_effect(effect, entry_area, elapsed);
            }
        }

        // ── nav bar ─────────────────────────────────────────────────────
        let effects_hint = if self.focus_mode == FocusMode::Focused {
            "Esc: unfocus │ ↑↓: scroll"
        } else {
            "Enter/tap: focus │ ←→: tabs │ ↑↓: scroll"
        };
        self.render_scroll_arrows(
            frame,
            nav_bar,
            self.dsl_effects_scroll,
            max_scroll,
            effects_hint,
        );
    }
}

fn open_url(url: &str) {
    // Defer opening the URL to avoid RefCell double-borrow.
    // window.open() can trigger synchronous browser events (focus, blur)
    // that re-enter draw() while handle_mouse_event() still holds borrow_mut().
    // Using setTimeout(0) ensures the URL opens after the current borrow is released.
    let escaped = url
        .replace('\\', "\\\\")
        .replace('\'', "\\'")
        .replace('"', "\\\"")
        .replace('\n', "\\n")
        .replace('\r', "\\r");
    let js = format!(
        "setTimeout(function(){{window.open('{}','_blank','noopener')}},500)",
        escaped
    );
    let _ = web_sys::js_sys::eval(&js);
}

fn setup_terminal<T>(
    mut terminal: ratzilla::ratatui::Terminal<T>,
    app: Rc<RefCell<App>>,
) -> std::io::Result<()>
where
    T: ratzilla::ratatui::backend::Backend + ratzilla::WebEventHandler + 'static,
{
    terminal
        .on_key_event({
            let app = app.clone();
            move |key_event| {
                app.borrow_mut().handle_key_event(key_event);
            }
        })
        .expect("failed to register key event handler");
    terminal
        .on_mouse_event({
            let app = app.clone();
            move |mouse_event| {
                app.borrow_mut().handle_mouse_event(mouse_event);
            }
        })
        .expect("failed to register mouse event handler");
    terminal.draw_web({
        let app = app.clone();
        move |frame| {
            app.borrow_mut().draw(frame);
        }
    });

    Ok(())
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum RendererKind {
    Dom,
    Canvas,
    WebGl,
}

impl RendererKind {
    fn storage_value(self) -> &'static str {
        match self {
            Self::Dom => "dom",
            Self::Canvas => "canvas",
            Self::WebGl => "webgl",
        }
    }

    fn title(self) -> &'static str {
        match self {
            Self::Dom => "DOM",
            Self::Canvas => "Canvas",
            Self::WebGl => "WebGL",
        }
    }

    fn all() -> [Self; 3] {
        [Self::Dom, Self::Canvas, Self::WebGl]
    }

    fn from_storage_value(value: &str) -> Option<Self> {
        match value {
            "dom" => Some(Self::Dom),
            "canvas" => Some(Self::Canvas),
            "webgl" => Some(Self::WebGl),
            _ => None,
        }
    }
}

fn preferred_renderer() -> RendererKind {
    window()
        .and_then(|w| w.local_storage().ok().flatten())
        .and_then(|storage| storage.get_item("grift-renderer").ok().flatten())
        .as_deref()
        .and_then(RendererKind::from_storage_value)
        .unwrap_or(RendererKind::WebGl)
}

fn main() -> std::io::Result<()> {
    std::panic::set_hook(Box::new(console_error_panic_hook::hook));

    let renderer = preferred_renderer();
    let app = Rc::new(RefCell::new(App::new(renderer)));
    match renderer {
        RendererKind::Dom => {
            let backend = DomBackend::new_with_options(
                DomBackendOptions::new(
                    Some("app-root".to_string()),
                    ratzilla::CursorShape::default(),
                )
                .enable_mouse_selection(),
            )
            .expect("failed to create DOM backend");
            let terminal = ratzilla::ratatui::Terminal::new(backend)?;
            setup_terminal(terminal, app)?;
        }
        RendererKind::Canvas => {
            let backend = CanvasBackend::new_with_options(
                CanvasBackendOptions::new()
                    .grid_id("app-root")
                    .enable_mouse_selection(),
            )
            .expect("failed to create canvas backend");
            let terminal = ratzilla::ratatui::Terminal::new(backend)?;
            setup_terminal(terminal, app)?;
        }
        RendererKind::WebGl => {
            let backend = WebGl2Backend::new_with_options(
                WebGl2BackendOptions::new()
                    .grid_id("app-root")
                    .font_atlas_config(FontAtlasConfig::dynamic(&["Iosevka"], 16.0))
                    .enable_mouse_selection_with_mode(
                        ratzilla::backend::webgl2::SelectionMode::Linear,
                    ),
            )
            .expect("failed to create WebGL backend");
            let terminal = ratzilla::ratatui::Terminal::new(backend)?;
            setup_terminal(terminal, app)?;
        }
    }

    Ok(())
}
