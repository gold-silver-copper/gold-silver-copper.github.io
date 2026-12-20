//! The grift interpreter behind the site's REPL: one session, text in, text out.

#![forbid(unsafe_code)]

use grift::{Grift, TextBuffer};
use wasm_bindgen::prelude::*;

/// What a program may hold beyond the interpreter and its library.
const MEMORY_FOR_PROGRAMS: usize = 64 << 20;
/// The longest error report shown.
const REPORT_BYTES: usize = 4096;

#[wasm_bindgen]
pub struct Repl {
    grift: Grift,
}

#[wasm_bindgen]
impl Repl {
    /// A fresh interpreter with its library loaded.
    #[wasm_bindgen(constructor)]
    pub fn new() -> Result<Repl, String> {
        let mut grift: Grift = Grift::new().map_err(|_| "out-of-memory".to_owned())?;
        grift.set_memory_limit(Some(grift.memory_held() + MEMORY_FOR_PROGRAMS));
        Ok(Repl { grift })
    }

    /// Evaluates every form of `source` at top level and writes the last one's
    /// value. An error is its report, as `Grift::describe` writes it.
    pub fn evaluate(&mut self, source: &str) -> Result<String, String> {
        let top = self.grift.top_level();
        match self.grift.evaluate_in(&mut (), &top, "repl", source) {
            Ok(value) => {
                let mut text = String::new();
                self.grift
                    .write(&value, &mut text)
                    .map_err(|_| "the value could not be written".to_owned())?;
                Ok(text)
            }
            Err(error) => {
                let mut report = TextBuffer::new();
                match self.grift.describe(&error, &mut report, REPORT_BYTES) {
                    Ok(_) => Err(report.as_str().to_owned()),
                    Err(_) => Err("the error could not be described".to_owned()),
                }
            }
        }
    }

    /// The bytes the interpreter holds.
    pub fn memory_held(&self) -> usize {
        self.grift.memory_held()
    }
}
