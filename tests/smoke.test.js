const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

test('required pages exist', () => {
  const required = [
    'index.html','login.html','dashboard.html',
    'students/index.html','teachers/index.html','fees/index.html',
    'attendance/index.html','results/index.html','communication/index.html','chatbot/index.html'
  ];
  for (const rel of required) assert.ok(exists(rel), rel);
});

test('core scripts exist', () => {
  ['js/config.js','js/api.js','js/auth.js','js/dashboard.js','js/students.js','js/staff.js','js/fees.js','js/attendance.js','js/results.js','js/communication.js','js/chatbot.js']
    .forEach(rel => assert.ok(exists(rel), rel));
});

test('logo asset present', () => {
  assert.ok(exists('assets/brand/logo.png'));
});
