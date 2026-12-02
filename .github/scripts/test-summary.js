// ============================================================================
// Portfolio Manager
// File: .github/scripts/test-summary.js
// Version: 1.0.0
// Description: Publishes the test and coverage results of a CI job in the
//              summary of the run (HT017)
// Author: Erickson Vergara
// Repository: https://github.com/ericksonvergara/portfolio-manager
// License: MIT
// ============================================================================
//
// Usage:
//   node .github/scripts/test-summary.js --title "Backend" \
//     --junit backend/build/test-results/test \
//     --jacoco backend/build/reports/jacoco/test/jacocoTestReport.xml
//   node .github/scripts/test-summary.js --title "Frontend" \
//     --junit frontend/reports/junit.xml \
//     --vitest-coverage frontend/coverage/coverage-summary.json
//
// --junit takes a JUnit XML file or a directory of them. Missing reports are
// reported as such instead of failing: the step runs even when the tests
// could not start, and the job itself already carries the failure.
// Each failed test is also printed as an ::error annotation, so it shows up on
// the Pull Request.

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const MAX_LISTED_FAILURES = 20;
const BUSINESS_PACKAGES = ['domain', 'application'];
const PACKAGE_ROOT = 'com/portafolio_manager/backend/';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    args[argv[i].replace(/^--/, '')] = argv[i + 1];
  }
  return args;
}

function decode(text) {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#10;/g, ' ')
    .replace(/&amp;/g, '&');
}

function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return match ? decode(match[1]) : null;
}

function junitFiles(location) {
  if (!location || !fs.existsSync(location)) return [];
  if (fs.statSync(location).isFile()) return [location];
  return fs
    .readdirSync(location)
    .filter((file) => file.endsWith('.xml'))
    .map((file) => path.join(location, file));
}

/** Counts every <testcase>, so it works for Gradle (one suite per file) and Vitest (nested suites). */
function readJunit(files) {
  const result = { total: 0, failed: 0, skipped: 0, time: 0, failures: [] };
  for (const file of files) {
    const xml = fs.readFileSync(file, 'utf8');
    const cases = xml.match(/<testcase\b[^>]*?(?:\/>|>[\s\S]*?<\/testcase>)/g) || [];
    for (const testCase of cases) {
      const open = testCase.match(/<testcase\b[^>]*>/)[0];
      result.total += 1;
      result.time += Number(attribute(open, 'time') || 0);
      if (/<skipped\b/.test(testCase)) {
        result.skipped += 1;
        continue;
      }
      const failure = testCase.match(/<(failure|error)\b[^>]*>/);
      if (failure) {
        result.failed += 1;
        const message = attribute(failure[0], 'message') || failure[1];
        result.failures.push({
          suite: attribute(open, 'classname') || '',
          name: attribute(open, 'name') || '',
          message: message.split('\n')[0].slice(0, 200),
        });
      }
    }
  }
  return result;
}

function ratio(missed, covered) {
  const total = missed + covered;
  return total === 0 ? null : (100 * covered) / total;
}

function counters(xml) {
  const found = {};
  for (const tag of xml.match(/<counter\b[^>]*\/>/g) || []) {
    found[attribute(tag, 'type')] = {
      missed: Number(attribute(tag, 'missed')),
      covered: Number(attribute(tag, 'covered')),
    };
  }
  return found;
}

/** Whole backend, plus the business logic the build enforces at 80% (HT011). */
function readJacoco(file) {
  if (!file || !fs.existsSync(file)) return null;
  const xml = fs.readFileSync(file, 'utf8');
  const business = { LINE: { missed: 0, covered: 0 }, BRANCH: { missed: 0, covered: 0 } };
  for (const pkg of xml.match(/<package\b[^>]*>[\s\S]*?<\/package>/g) || []) {
    const name = attribute(pkg.match(/<package\b[^>]*>/)[0], 'name') || '';
    if (!BUSINESS_PACKAGES.some((layer) => name.startsWith(PACKAGE_ROOT + layer))) continue;
    // The package totals are its last counters, after the classes and source files.
    const totals = counters(pkg.slice(pkg.lastIndexOf('</sourcefile>')));
    for (const type of ['LINE', 'BRANCH']) {
      if (totals[type]) {
        business[type].missed += totals[type].missed;
        business[type].covered += totals[type].covered;
      }
    }
  }
  const report = counters(xml.slice(xml.lastIndexOf('</package>')));
  const row = (label, values) => ({
    label,
    lines: values.LINE ? ratio(values.LINE.missed, values.LINE.covered) : null,
    branches: values.BRANCH ? ratio(values.BRANCH.missed, values.BRANCH.covered) : null,
  });
  return [row('Business logic (domain + application, minimum 80%)', business), row('Whole backend', report)];
}

function readVitestCoverage(file) {
  if (!file || !fs.existsSync(file)) return null;
  const total = JSON.parse(fs.readFileSync(file, 'utf8')).total;
  return [{ label: 'Whole frontend', lines: total.lines.pct, branches: total.branches.pct }];
}

function percent(value) {
  return value === null || value === undefined ? '—' : `${Number(value).toFixed(1)}%`;
}

function render(title, tests, coverage) {
  const lines = [`## ${title}`, ''];
  if (tests.total === 0) {
    lines.push('⚠️ No test report was found: the tests did not run. See the log of the job.', '');
  } else {
    const passed = tests.total - tests.failed - tests.skipped;
    const icon = tests.failed > 0 ? '❌' : '✅';
    lines.push(
      '| Result | Tests | Passed | Failed | Skipped | Time |',
      '|---|---:|---:|---:|---:|---:|',
      `| ${icon} | ${tests.total} | ${passed} | ${tests.failed} | ${tests.skipped} | ${tests.time.toFixed(1)} s |`,
      '',
    );
  }
  if (tests.failures.length > 0) {
    lines.push('### Failed tests', '');
    for (const failure of tests.failures.slice(0, MAX_LISTED_FAILURES)) {
      lines.push(`- \`${failure.suite}\` › **${failure.name}**: ${failure.message}`);
    }
    if (tests.failures.length > MAX_LISTED_FAILURES) {
      lines.push(`- … and ${tests.failures.length - MAX_LISTED_FAILURES} more (see the report artifact).`);
    }
    lines.push('');
  }
  if (coverage) {
    lines.push('### Coverage', '', '| Scope | Lines | Branches |', '|---|---:|---:|');
    for (const row of coverage) {
      lines.push(`| ${row.label} | ${percent(row.lines)} | ${percent(row.branches)} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const title = args.title || 'Tests';
  const tests = readJunit(junitFiles(args.junit));
  const coverage = readJacoco(args.jacoco) || readVitestCoverage(args['vitest-coverage']);

  for (const failure of tests.failures) {
    console.log(`::error title=${title} test failed::${failure.suite} › ${failure.name}: ${failure.message}`);
  }

  const markdown = render(title, tests, coverage);
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
  } else {
    console.log(markdown);
  }
}

module.exports = { readJunit, readJacoco, readVitestCoverage, render };

if (require.main === module) {
  main();
}
