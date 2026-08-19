import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { PrivacySentry } from '../src/utils/privacySentry.ts';

describe('PrivacySentry.sanitize — masking that works', () => {

    test('masks a participant identifier in LETTERS-DIGITS form', () => {
        const { clean, triggered } = PrivacySentry.sanitize('Participant JS-123 enrolled');
        assert.equal(clean, 'Participant [PARTICIPANT_ID] enrolled');
        assert.equal(triggered, true);
    });

    test('masks a participant identifier in DIGITS-DIGITS form', () => {
        const { clean, triggered } = PrivacySentry.sanitize('Subject 001-02 withdrew');
        assert.equal(clean, 'Subject [PARTICIPANT_ID] withdrew');
        assert.equal(triggered, true);
    });

    test('masks a bare date', () => {
        const { clean, triggered } = PrivacySentry.sanitize('01/02/1980 recorded');
        assert.equal(clean, '[DATE_REMOVED] recorded');
        assert.equal(triggered, true);
    });

    test('masks a date introduced by a four-letter label', () => {
        const { clean } = PrivacySentry.sanitize('Born 01/02/1980');
        assert.equal(clean, 'Born [DATE_REMOVED]');
    });

    test('masks a named study drug', () => {
        const { clean, triggered } = PrivacySentry.sanitize('Randomised to Keytruda arm');
        assert.equal(clean, 'Randomised to [STUDY_DRUG] arm');
        assert.equal(triggered, true);
    });

    test('masks a study drug case-insensitively', () => {
        const { clean } = PrivacySentry.sanitize('randomised to KEYTRUDA');
        assert.equal(clean, 'randomised to [STUDY_DRUG]');
    });

    test('masks a protocol codename', () => {
        const { clean } = PrivacySentry.sanitize('Protocol-X amendment 3');
        assert.match(clean, /\[STUDY_DRUG\]/);
    });

    test('masks several categories in one pass', () => {
        const { clean, triggered } = PrivacySentry.sanitize('JS-123 born 01/02/1980 on Keytruda');
        assert.equal(clean, '[PARTICIPANT_ID] born [DATE_REMOVED] on [STUDY_DRUG]');
        assert.equal(triggered, true);
    });

    test('leaves clean prose untouched and reports triggered=false', () => {
        const input = 'Query resolution improved after retraining the coordinator';
        const { clean, triggered } = PrivacySentry.sanitize(input);
        assert.equal(clean, input);
        assert.equal(triggered, false);
    });

    test('handles an empty string without throwing', () => {
        const { clean, triggered } = PrivacySentry.sanitize('');
        assert.equal(clean, '');
        assert.equal(triggered, false);
    });

    test('is not stateful across consecutive calls', () => {
        // The regexes are static class members carrying the /g flag. String.replace
        // resets lastIndex, so repeated calls are safe — this test pins that in place
        // so a future refactor that drops the replace cannot regress it silently.
        const input = 'Participant JS-123 enrolled';
        const first = PrivacySentry.sanitize(input);
        for (let i = 0; i < 5; i++) {
            assert.deepEqual(PrivacySentry.sanitize(input), first, `call ${i + 1} diverged`);
        }
    });
});

describe('PrivacySentry.sanitize — regression guards for defects fixed 2026-08-18', () => {

    // DEFECT 1
    // PATIENT_ID_REGEX is /\b[A-Za-z]{2,3}(-|\s)?\d{2,4}\b/ and runs BEFORE the
    // proprietary-term pass. "MK-3475" matches it (MK + - + 3475), so the drug is
    // rewritten to [PARTICIPANT_ID] and the [STUDY_DRUG] branch for MK-3475 is
    // unreachable. A study drug is being labelled as a participant identifier.
    test('MK-3475 should mask as a study drug, not a participant ID', () => {
        const { clean } = PrivacySentry.sanitize('MK-3475 dosing schedule');
        assert.equal(clean, '[STUDY_DRUG] dosing schedule');
    });

    // DEFECT 2
    // The same regex matches any 2-3 letter token followed by 2-4 digits, which is
    // ordinary monitoring vocabulary. Legitimate activity notes are silently
    // corrupted. Note the arbitrariness: "IMV 03" is eaten because IMV is three
    // letters; "Site 101" survives because Site is four.
    for (const phrase of [
        'Completed IMV 03 at the site',
        'SIV 101 scheduled for next week',
        'CRF 2024 pages outstanding',
        'ISF 01 reconciled against the TMF',
    ]) {
        test(`should not mask ordinary monitoring vocabulary: ${JSON.stringify(phrase)}`, () => {
            const { clean, triggered } = PrivacySentry.sanitize(phrase);
            assert.equal(clean, phrase);
            assert.equal(triggered, false);
        });
    }

    // DEFECT 3
    // \b\d{3}(-|\s)?\d{2}\b matches any bare five-digit number, so counts, ZIP
    // codes and dose figures are masked as participant identifiers.
    test('should not mask a bare five-digit number', () => {
        const { clean } = PrivacySentry.sanitize('Total was 12345 records');
        assert.equal(clean, 'Total was 12345 records');
    });

    // DEFECT 5 — the most consequential of the set, and a privacy failure rather
    // than a false positive.
    //
    // PATIENT_ID_REGEX runs first and matches "DOB 01" (three letters + space +
    // two digits). It consumes the label AND the day, leaving "/02/1980" behind,
    // and because the date is now malformed DOB_REGEX no longer matches it:
    //
    //     "DOB 01/02/1980 recorded"  ->  "[PARTICIPANT_ID]/02/1980 recorded"
    //
    // The redaction fails on the single most likely way a date of birth would be
    // written. "Born 01/02/1980" redacts correctly only because "Born" is four
    // letters and escapes the regex.
    test('should redact a date of birth labelled "DOB"', () => {
        const { clean } = PrivacySentry.sanitize('DOB 01/02/1980 recorded');
        assert.equal(clean, 'DOB [DATE_REMOVED] recorded');
        assert.doesNotMatch(clean, /\d{4}/, 'a four-digit year must not survive');
    });
});

describe('PrivacySentry.sanitize — known limitation', () => {

    // The acronym exclusion list cannot be complete. Study-specific codes that
    // happen to fit the LETTERS-DIGITS shape are still masked. Documented rather
    // than fixed, because the correct fix is per-study configuration of both
    // NON_ID_PREFIXES and PROPRIETARY_TERMS, not a longer hardcoded list.
    test('study codes not on the exclusion list are still masked', () => {
        const { clean } = PrivacySentry.sanitize('PDI-PUI500-C001 protocol');
        assert.equal(clean, 'PDI-[PARTICIPANT_ID]-C001 protocol');
        // When per-study configuration lands, "PUI" joins the exclusion list and
        // this expectation becomes the untouched input string.
    });
});
