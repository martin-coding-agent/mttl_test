// eslint-disable-next-line @typescript-eslint/no-require-imports
const Ajv = require('ajv');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require('path');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const SCHEMA_PATH = path.join(ROOT, 'specs', 'schemas', 'test_schema.json');
const TESTS_DIR = path.join(ROOT, 'tests');

// ─── Helpers ─────────────────────────────────────────────────────────────────

function findJsonFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findJsonFiles(full));
    } else if (entry.name.endsWith('.json')) {
      results.push(full);
    }
  }
  return results;
}

function relative(filePath) {
  return path.relative(ROOT, filePath);
}

// ─── Semantic validators (beyond JSON schema) ────────────────────────────────

function validateCorrectIndex(test) {
  const errors = [];
  for (const [i, q] of test.questions.entries()) {
    if (q.correct < 0 || q.correct >= q.options.length) {
      errors.push(
        `questions[${i}] (${q.id}): correct=${q.correct} out of range [0, ${q.options.length - 1}]`
      );
    }
  }
  return errors;
}

function validateTestId(test, filePath) {
  const errors = [];
  const expectedId = path.basename(filePath, '.json');
  if (test.id !== expectedId) {
    errors.push(`id="${test.id}" does not match filename stem "${expectedId}"`);
  }
  return errors;
}

function validateMatrixBlank(test) {
  const errors = [];
  for (const [qi, q] of test.questions.entries()) {
    if (q.type !== 'inductive' || q.format !== 'matrix' || !q.matrix) continue;

    const [br, bc] = q.matrix.blank_position;

    for (const [ci, cell] of q.matrix.cells.entries()) {
      const [cr, cc] = cell.position;
      if (cr === br && cc === bc) {
        errors.push(
          `questions[${qi}] (${q.id}): matrix.cells[${ci}] occupies blank_position [${br},${bc}]`
        );
      }
    }

    if (q.matrix.cells.length !== 8) {
      errors.push(
        `questions[${qi}] (${q.id}): matrix.cells has ${q.matrix.cells.length} items, expected 8`
      );
    }
  }
  return errors;
}

function validateSequenceBlank(test) {
  const errors = [];
  for (const [qi, q] of test.questions.entries()) {
    if (q.type !== 'inductive' || q.format !== 'sequence' || !q.sequence) continue;

    const idx = q.sequence.blank_index;
    const len = q.sequence.items.length;
    if (idx < 0 || idx > len) {
      errors.push(
        `questions[${qi}] (${q.id}): sequence.blank_index=${idx} out of range [0, ${len}]`
      );
    }
  }
  return errors;
}

// ─── Main ────────────────────────────────────────────────────────────────────

function main() {
  let schema;
  try {
    schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
  } catch (err) {
    console.error(`FATAL: Cannot read schema at ${relative(SCHEMA_PATH)}: ${err.message}`);
    process.exit(1);
  }

  const ajv = new Ajv({ allErrors: true, allowUnionTypes: true });
  const validate = ajv.compile(schema);

  const files = findJsonFiles(TESTS_DIR);
  if (files.length === 0) {
    console.log('No test JSON files found in tests/');
    process.exit(0);
  }

  let totalErrors = 0;
  let validCount = 0;
  let invalidCount = 0;

  for (const filePath of files) {
    const rel = relative(filePath);
    let raw;
    try {
      raw = fs.readFileSync(filePath, 'utf8');
    } catch {
      console.log(`✗ ${rel} — cannot read file`);
      invalidCount++;
      continue;
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      console.log(`✗ ${rel} — invalid JSON: ${err.message}`);
      invalidCount++;
      totalErrors++;
      continue;
    }

    const schemaOk = validate(parsed);
    const errors = [];

    if (!schemaOk) {
      for (const e of validate.errors) {
        errors.push(`${e.instancePath || '/'} ${e.message}`);
      }
    }

    // Semantic validations (always run)
    errors.push(...validateCorrectIndex(parsed));
    errors.push(...validateTestId(parsed, filePath));
    errors.push(...validateMatrixBlank(parsed));
    errors.push(...validateSequenceBlank(parsed));

    if (errors.length === 0) {
      console.log(`✓ ${rel} — valid (${parsed.questions.length} questions)`);
      validCount++;
    } else {
      console.log(`✗ ${rel} — ${errors.length} error(s):`);
      for (const e of errors) {
        console.log(`    • ${e}`);
      }
      invalidCount++;
      totalErrors += errors.length;
    }
  }

  console.log(
    `\n${validCount} valid, ${invalidCount} invalid, ${totalErrors} total error(s)`
  );

  process.exit(totalErrors > 0 ? 1 : 0);
}

main();
