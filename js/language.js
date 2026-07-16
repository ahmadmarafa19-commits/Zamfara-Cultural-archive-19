/* =========================================================
   language.js
   Handles switching a piece of content between languages.

   Content objects (e.g. a story) are expected to carry one
   field per language per attribute, using the pattern:
     `${languageCode}Title`, `${languageCode}Summary`, `${languageCode}Full`

   To add a new language later (e.g. French):
     1. Add its code + label to SUPPORTED_LANGUAGES.
     2. Add frTitle / frSummary / frFull fields to the data.
     3. Nothing else in this file needs to change.
   ========================================================= */

export const SUPPORTED_LANGUAGES = {
  en: { label: 'EN', name: 'English' },
  ha: { label: 'HA', name: 'Hausa' },
};

export const DEFAULT_LANGUAGE = 'en';

/** Pull the correctly-suffixed field off a content object, e.g. field='Title'. */
export function getLocalizedField(item, field, languageCode) {
  const key = `${languageCode}${field}`;
  return item[key] !== undefined ? item[key] : item[`${DEFAULT_LANGUAGE}${field}`];
}

/** Return {title, summary, full} for a story in the requested language. */
export function localizeStory(story, languageCode) {
  return {
    title: getLocalizedField(story, 'Title', languageCode),
    summary: getLocalizedField(story, 'Summary', languageCode),
    full: getLocalizedField(story, 'Full', languageCode),
  };
}
