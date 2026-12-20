//! Ruthenian for the site's live tables: a word in, its forms out.

#![forbid(unsafe_code)]

use ruthenian_core::{Case, Number, Person, imperative, infinitive, l_participle, noun, verb};
use ruthenian_core::{Gender, numeral, Animacy};
use wasm_bindgen::prelude::*;

/// The forms of a noun, case by case, each case's singular, dual and plural.
/// The lemma is as `ruthenian_core::noun` reads it: a capital first letter is
/// an animate noun, a final `'` one that is not what its ending predicts.
#[wasm_bindgen]
pub fn noun_forms(word: &str) -> Vec<String> {
    Case::ALL
        .iter()
        .flat_map(|&case| Number::ALL.iter().map(move |&number| noun(word, case, number)))
        .collect()
}

/// The present of a verb, person by person, each person's singular, dual and
/// plural; then the infinitive, the imperative (second person singular) and
/// the masculine singular `l`-participle.
#[wasm_bindgen]
pub fn verb_forms(word: &str) -> Vec<String> {
    let mut forms: Vec<String> = Person::ALL
        .iter()
        .flat_map(|&person| Number::ALL.iter().map(move |&number| verb(word, person, number)))
        .collect();
    forms.push(infinitive(word));
    forms.push(imperative(word, Person::Second, Number::Singular));
    forms.push(l_participle(word, Gender::Masculine, Number::Singular));
    forms
}

/// A cardinal number in the nominative masculine.
#[wasm_bindgen]
pub fn numeral_word(value: u32) -> String {
    numeral(u64::from(value), Case::Nominative, Gender::Masculine, Animacy::Inanimate)
}

/// Cyrillic text in the Ruthenian alphabet. What is not Cyrillic stays as it is.
#[wasm_bindgen]
pub fn to_latin(text: &str) -> String {
    ruthenian_orthography::to_latin_mixed(text).0
}
