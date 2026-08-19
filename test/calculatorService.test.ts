import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { CalculatorService } from '../src/features/tools/calculatorService.ts';

const svc = new CalculatorService();

/** Evaluate a config.formula against named inputs, the way the client would. */
function evalFormula(formula: string, vars: Record<string, number>): number {
    const names = Object.keys(vars);
    const values = names.map(n => vars[n]);
    return new Function(...names, `return (${formula});`)(...values);
}

describe('CalculatorService.generateCalculator — routing', () => {

    test('routes a BSA query', () => {
        const tool = svc.generateCalculator('I need a BSA calculator');
        assert.ok(tool);
        assert.equal(tool.name, 'BSA Calculator (Mosteller)');
        assert.equal(tool.type, 'calculator');
        assert.equal(tool.config.unit, 'm²');
    });

    test('routes the "body surface" synonym to BSA', () => {
        assert.equal(svc.generateCalculator('body surface area')?.name, 'BSA Calculator (Mosteller)');
    });

    test('routes a BMI query', () => {
        assert.equal(svc.generateCalculator('bmi please')?.name, 'BMI Calculator');
    });

    test('routes the "mass index" synonym to BMI', () => {
        assert.equal(svc.generateCalculator('body mass index')?.name, 'BMI Calculator');
    });

    test('routes a carboplatin query', () => {
        assert.equal(svc.generateCalculator('carboplatin dose')?.name, 'Carboplatin Dosing (Calvert)');
    });

    test('routes the "calvert" synonym to carboplatin', () => {
        assert.equal(svc.generateCalculator('calvert formula')?.name, 'Carboplatin Dosing (Calvert)');
    });

    test('is case-insensitive', () => {
        assert.equal(svc.generateCalculator('BSA')?.name, svc.generateCalculator('bsa')?.name);
    });

    test('returns null for an unrecognised query', () => {
        assert.equal(svc.generateCalculator('creatinine clearance'), null);
        assert.equal(svc.generateCalculator(''), null);
    });

    test('issues a distinct id per generated tool', () => {
        const a = svc.generateCalculator('bsa')!;
        const b = svc.generateCalculator('bsa')!;
        assert.notEqual(a.id, b.id);
        assert.match(a.id, /^[0-9a-f-]{36}$/);
    });

    test('stamps an ISO date_added', () => {
        const tool = svc.generateCalculator('bmi')!;
        assert.equal(new Date(tool.date_added).toISOString(), tool.date_added);
    });
});

describe('CalculatorService — formula correctness', () => {

    test('BSA follows Mosteller: sqrt(cm * kg / 3600)', () => {
        const { formula } = svc.generateCalculator('bsa')!.config;
        const got = evalFormula(formula, { height_cm: 170, weight_kg: 70 });
        assert.ok(Math.abs(got - Math.sqrt((170 * 70) / 3600)) < 1e-9);
        assert.ok(Math.abs(got - 1.8180) < 0.001, `expected ~1.818 m², got ${got}`);
    });

    test('BMI follows weight / height-in-metres squared', () => {
        const { formula } = svc.generateCalculator('bmi')!.config;
        const got = evalFormula(formula, { height_cm: 180, weight_kg: 81 });
        assert.ok(Math.abs(got - 25) < 1e-9, `expected 25.0, got ${got}`);
    });

    test('Carboplatin follows Calvert: AUC * (GFR + 25)', () => {
        const { formula } = svc.generateCalculator('calvert')!.config;
        const got = evalFormula(formula, { target_auc: 5, gfr: 60 });
        assert.equal(got, 425);
    });

    test('every generated formula references only its declared inputs', () => {
        for (const q of ['bsa', 'bmi', 'calvert']) {
            const { inputs, formula } = svc.generateCalculator(q)!.config;
            const declared = new Set(inputs.map((i: any) => i.name));
            const referenced = formula.match(/[a-z_][a-z0-9_]*/gi)!
                .filter((t: string) => !['Math', 'sqrt'].includes(t));
            for (const token of referenced) {
                assert.ok(declared.has(token), `${q}: formula uses undeclared input "${token}"`);
            }
        }
    });

    test('every generated input is fully specified', () => {
        for (const q of ['bsa', 'bmi', 'calvert']) {
            for (const input of svc.generateCalculator(q)!.config.inputs) {
                assert.ok(input.name, `${q}: input missing name`);
                assert.ok(input.label, `${q}: input missing label`);
                assert.equal(input.type, 'number');
            }
        }
    });
});
