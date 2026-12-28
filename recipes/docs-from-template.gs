// Docs: Document from template
// What it does: copies a project brief template and fills in the {{PROJECT}}, {{OWNER}}, and {{DATE}} placeholders.
// How to use: fill in the three settings below, run previewDocumentTemplate to check, then run createProjectBrief.
// Safe: each run makes a new copy. Your template is never edited.
// Set these test IDs and values. Preview before making a copy.
const DOC_TEMPLATE_ID = 'PASTE_DOC_ID_HERE';
const DOC_OUTPUT_FOLDER_ID = 'PASTE_FOLDER_ID_HERE';
const DOC_FIELDS = {PROJECT: 'Quarterly review', OWNER: 'Alex', DATE: 'January 15, 2027'};

function previewDocumentTemplate() {
  checkDocumentSetup_(false);
  const body = firstDocBody_(DocumentApp.openById(DOC_TEMPLATE_ID));
  const matches = findDocTokens_(body, DOC_FIELDS);
  console.log('Template ready. ' + matches.length + ' replacements in first tab body.');
}

function createProjectBrief() {
  checkDocumentSetup_(true);
  const template = DriveApp.getFileById(DOC_TEMPLATE_ID);
  const folder = DriveApp.getFolderById(DOC_OUTPUT_FOLDER_ID);
  findDocTokens_(firstDocBody_(DocumentApp.openById(template.getId())), DOC_FIELDS);
  const copy = template.makeCopy('Project brief - ' + DOC_FIELDS.PROJECT, folder);
  console.log('Copy created: ' + copy.getUrl());
  const doc = DocumentApp.openById(copy.getId());
  applyDocTokens_(findDocTokens_(firstDocBody_(doc), DOC_FIELDS));
  doc.saveAndClose();
}

function checkDocumentSetup_(writing) {
  const ids = writing ? [DOC_TEMPLATE_ID, DOC_OUTPUT_FOLDER_ID] : [DOC_TEMPLATE_ID];
  if (ids.some(id => !/^[A-Za-z0-9_-]{10,}$/.test(id) || id.startsWith('PASTE_'))) {
    throw new Error('Set the document template ID and, before copying, the output folder ID.');
  }
  for (const [key, value] of Object.entries(DOC_FIELDS)) {
    if (!/^[A-Z][A-Z_0-9]*$/.test(key) || typeof value !== 'string' || !value.trim() || /[\r\n]/.test(value)) {
      throw new Error('Use uppercase token names and non-empty, single-line field values.');
    }
  }
}

function firstDocBody_(doc) {
  return doc.getTabs()[0].asDocumentTab().getBody();
}

function findDocTokens_(body, fields) {
  const hits = [];
  const found = new Set();
  const pattern = '\\{\\{[A-Z][A-Z_0-9]*\\}\\}';
  for (let hit = body.findText(pattern); hit; hit = body.findText(pattern, hit)) {
    const element = hit.getElement().asText();
    const start = hit.getStartOffset();
    const end = hit.getEndOffsetInclusive();
    const key = element.getText().slice(start + 2, end - 1);
    if (!Object.prototype.hasOwnProperty.call(fields, key)) throw new Error('No value configured for {{' + key + '}}.');
    found.add(key);
    hits.push({element, start, end, value: fields[key]});
  }
  const missing = Object.keys(fields).filter(key => !found.has(key));
  if (missing.length) throw new Error('Not found in the first tab body: ' + missing.join(', '));
  return hits;
}

function applyDocTokens_(hits) {
  // Work backward to keep earlier character positions intact. Insert first
  // so the text element survives even when a token is its entire content.
  for (const hit of hits.slice().reverse()) {
    const style = hit.element.getAttributes(hit.start);
    hit.element.insertText(hit.start, hit.value);
    hit.element.deleteText(hit.start + hit.value.length, hit.end + hit.value.length);
    hit.element.setAttributes(hit.start, hit.start + hit.value.length - 1, style);
  }
}
