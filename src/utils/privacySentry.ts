/**
 * Redacts participant identifiers, dates and proprietary terms from free text
 * before it is persisted or sent to a model.
 *
 * ORDER MATTERS. Dates are masked first, then proprietary terms, then
 * participant identifiers. The participant-identifier pattern is the broadest
 * of the three and will otherwise consume the leading label of a date
 * ("DOB 01/02/1980" -> "[PARTICIPANT_ID]/02/1980", leaving the year exposed)
 * or the prefix of a study-drug code ("MK-3475" -> "[PARTICIPANT_ID]").
 *
 * Patterns are built per call rather than held as static /g members, so no
 * lastIndex state can leak between invocations.
 */
export class PrivacySentry {

    /**
     * Clinical-operations acronyms that are routinely followed by a number and
     * are NOT participant identifiers. Without this exclusion, ordinary activity
     * notes are corrupted: "Completed IMV 03" becomes "Completed [PARTICIPANT_ID]".
     *
     * This list is necessarily incomplete — study-specific codes still need to be
     * added per protocol. See the test suite for a worked example.
     */
    private static readonly NON_ID_PREFIXES: readonly string[] = [
        'AE', 'SAE', 'PD', 'CAPA', 'CRF', 'ISF', 'TMF', 'SDV', 'SDR', 'DOB',
        'IMV', 'SIV', 'PSV', 'COV', 'RMV', 'IRB', 'IEC', 'GCP', 'ICH', 'ICF',
        'CRO', 'CRA', 'PI', 'IB', 'ID', 'NO', 'VS', 'CM', 'EX', 'EC', 'DM', 'DS',
    ];

    /**
     * Proprietary terms to mask. Hardcoded for the prototype; a real deployment
     * needs this supplied per study rather than compiled in.
     */
    private static readonly PROPRIETARY_TERMS: readonly string[] = [
        'MK-3475', 'Keytruda', 'Protocol-X',
    ];

    /** Escape a literal so it can be embedded in a RegExp source. */
    private static escapeLiteral(literal: string): string {
        return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    /** Matches 01/02/1980, 1/2/80 and similar. */
    private static datePattern(): RegExp {
        return /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g;
    }

    /**
     * Two participant-identifier shapes:
     *
     *   LETTERS then DIGITS  — JS-123, JS 123, ABC-4567
     *     guarded by a negative lookahead so a clinical acronym followed by a
     *     number is left alone.
     *
     *   DIGITS then DIGITS   — 001-02, 001 02
     *     the separator is REQUIRED, so a bare five-digit number such as a
     *     record count or a ZIP code is not treated as an identifier.
     */
    private static participantIdPattern(): RegExp {
        const excluded = this.NON_ID_PREFIXES.map(t => this.escapeLiteral(t)).join('|');
        const letterForm = String.raw`\b(?!(?:${excluded})[-\s]?\d)[A-Za-z]{2,3}[-\s]?\d{2,4}\b`;
        const digitForm = String.raw`\b\d{3}[-\s]\d{2}\b`;
        return new RegExp(`${letterForm}|${digitForm}`, 'gi');
    }

    static sanitize(input: string): { clean: string, triggered: boolean } {
        let clean = input;
        let triggered = false;

        const applied = (next: string): string => {
            if (next !== clean) triggered = true;
            return next;
        };

        // 1. Dates, before anything can eat their leading label.
        clean = applied(clean.replace(this.datePattern(), '[DATE_REMOVED]'));

        // 2. Proprietary terms, before the identifier pass can claim codes such
        //    as MK-3475 that also fit the LETTERS-DIGITS shape.
        for (const term of this.PROPRIETARY_TERMS) {
            const pattern = new RegExp(String.raw`\b${this.escapeLiteral(term)}\b`, 'gi');
            clean = applied(clean.replace(pattern, '[STUDY_DRUG]'));
        }

        // 3. Participant identifiers last.
        clean = applied(clean.replace(this.participantIdPattern(), '[PARTICIPANT_ID]'));

        return { clean, triggered };
    }
}
