// Slides: Slides from template
// What it does: copies a weekly update deck and fills in the {{TEAM}}, {{WEEK_OF}}, {{WIN}}, and {{NEXT_STEP}} placeholders.
// How to use: fill in the settings below, run previewSlidesTemplate to check, then run createWeeklyDeck.
// Safe: each run makes a new copy. Your template is never edited.
// Use uppercase tokens in ordinary, ungrouped slide text boxes.
const SLIDE_TEMPLATE_ID = 'PASTE_SLIDE_ID_HERE';
const SLIDE_OUTPUT_FOLDER_ID = 'PASTE_FOLDER_ID_HERE';
const SLIDE_FIELDS = {
  TEAM: 'Operations',
  WEEK_OF: 'January 11, 2027',
  WIN: 'Cut the weekly reporting steps from five to three.',
  NEXT_STEP: 'Pilot the new checklist with one more team.'
};

function previewSlidesTemplate() {
  checkSlidesSetup_(false);
  const presentation = SlidesApp.openById(SLIDE_TEMPLATE_ID);
  const tokens = validateSlidesTokens_(presentation, SLIDE_FIELDS);
  console.log('Template ready. ' + tokens.length + ' text replacements.');
}

function createWeeklyDeck() {
  checkSlidesSetup_(true);
  validateSlidesTokens_(SlidesApp.openById(SLIDE_TEMPLATE_ID), SLIDE_FIELDS);
  const copy = DriveApp.getFileById(SLIDE_TEMPLATE_ID)
    .makeCopy('Weekly update - ' + SLIDE_FIELDS.WEEK_OF, DriveApp.getFolderById(SLIDE_OUTPUT_FOLDER_ID));
  console.log('Copy created: ' + copy.getUrl());
  const deck = SlidesApp.openById(copy.getId());
  // Config rejects literal '{{' to prevent a replacement from creating a new token.
  for (const [key, value] of Object.entries(SLIDE_FIELDS)) {
    deck.replaceAllText('{{' + key + '}}', value, true);
  }
  deck.saveAndClose();
}

function checkSlidesSetup_(writing) {
  const ids = writing ? [SLIDE_TEMPLATE_ID, SLIDE_OUTPUT_FOLDER_ID] : [SLIDE_TEMPLATE_ID];
  if (ids.some(id => !/^[A-Za-z0-9_-]{10,}$/.test(id) || id.startsWith('PASTE_'))) {
    throw new Error('Set the slide template ID and, before copying, the output folder ID.');
  }
  for (const [key, value] of Object.entries(SLIDE_FIELDS)) {
    if (!/^[A-Z][A-Z_0-9]*$/.test(key) || typeof value !== 'string' || !value.trim() || value.includes('{{')) {
      throw new Error('Use uppercase token names and non-empty text without "{{".');
    }
  }
}

function validateSlidesTokens_(deck, fields) {
  const tokens = [];
  for (const slide of deck.getSlides()) {
    for (const shape of slide.getShapes()) {
      const text = shape.getText().asString();
      for (const token of text.matchAll(/\{\{([A-Z][A-Z_0-9]*)\}\}/g)) tokens.push(token[1]);
    }
  }
  const missing = Object.keys(fields).filter(key => !tokens.includes(key));
  const unknown = [...new Set(tokens.filter(key => !Object.prototype.hasOwnProperty.call(fields, key)))];
  if (missing.length || unknown.length) {
    throw new Error('Missing template tokens: ' + (missing.join(', ') || 'none') +
      '. Tokens without a value: ' + (unknown.join(', ') || 'none') + '.');
  }
  return tokens;
}
