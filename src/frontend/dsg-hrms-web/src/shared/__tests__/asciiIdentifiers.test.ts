// @vitest-environment node
// Depo dosyalarini okur: yalnizca bu test Node API'lerine erisir.
/// <reference types="node" />
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/**
 * Tanimlayicilar ve kod dosyasi adlari Ingilizce (CONTRIBUTING §3.2, `KR-058`; kural envanteri
 * K-12, #465). Otomatik denetlenebilen kismi: ASCII disi karakter.
 *
 * - TypeScript ve JavaScript dosyalarinda sozdizimi agacindaki her tanimlayici ASCII'dir. Yorum,
 *   metin sabiti ve JSX metni agacta tanimlayici degildir; Turkce yazilabilir.
 * - Depodaki kod dosyalarinin adlari ASCII'dir.
 *
 * Turkce sozcuklu ASCII tanimlayici (`personelListesi`) yakalanmaz; sozcuk dilini guvenilir
 * ayirmak mumkun degil, o kisim incelemede kalir. C# tarafi mimari testindedir
 * (`AsciiIdentifierTests`).
 */
const NON_ASCII = /[^\x00-\x7F]/; // eslint-disable-line no-control-regex

const CODE_FILE =
  /\.(ts|tsx|js|jsx|mjs|cjs|cs|csproj|props|slnx|sh|ps1|sql|ya?ml|json)$|(^|\/)Dockerfile$/;
const SCRIPT_FILE = /\.(ts|tsx|js|jsx|mjs|cjs)$/;

function nonAsciiIdentifiers(fileName: string, text: string): string[] {
  const kind = fileName.endsWith('x')
    ? ts.ScriptKind.TSX
    : fileName.endsWith('ts')
      ? ts.ScriptKind.TS
      : ts.ScriptKind.JS;
  const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, false, kind);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if ((ts.isIdentifier(node) || ts.isPrivateIdentifier(node)) && NON_ASCII.test(node.text)) {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
      found.push(`${fileName}:${line + 1}: ${node.text}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const tracked = execFileSync(
  'git',
  ['-c', 'core.quotepath=off', 'ls-files', '--cached', '--others', '--exclude-standard', '-z'],
  {
    cwd: root,
    encoding: 'utf8',
  },
)
  .split('\0')
  .filter(Boolean);

describe('ASCII tanimlayici (K-12)', () => {
  it('denetimin kendisi: Turkce tanimlayiciyi yakalar, yorum ve metni gecirir', () => {
    expect(nonAsciiIdentifiers('ornek.ts', 'const kişiSayısı = 1;')).toHaveLength(1);
    expect(nonAsciiIdentifiers('ornek.ts', 'function f(öğe: string) { return öğe; }')).toHaveLength(
      2,
    );
    expect(nonAsciiIdentifiers('ornek.ts', 'const o = { şube: 1 };')).toHaveLength(1);
    expect(
      nonAsciiIdentifiers('ornek.ts', '// Türkçe yorum\nconst label = "Şube adı";\n/* açıklama */'),
    ).toEqual([]);
    expect(
      nonAsciiIdentifiers('ornek.tsx', 'const A = () => <p title="Giriş">Giriş ekranı {x}</p>;'),
    ).toEqual([]);
    expect(nonAsciiIdentifiers('ornek.ts', 'const t = `Merhaba ${ad}, hoş geldin`;')).toEqual([]);
  });

  it('TypeScript ve JavaScript dosyalarindaki tanimlayicilar ASCII', () => {
    const files = tracked.filter((p) => SCRIPT_FILE.test(p) && !p.endsWith('.d.ts'));
    // Kapsam bos kalirsa test hicbir seyi denetlemeden gecerdi.
    expect(files.length).toBeGreaterThan(150);
    expect(files.some((p) => p.startsWith('.github/scripts/'))).toBe(true);

    const found = files.flatMap((p) => nonAsciiIdentifiers(p, readFileSync(join(root, p), 'utf8')));
    expect(found, 'Tanimlayicilar Ingilizce ve ASCII olmali (CONTRIBUTING §3.2, KR-058)').toEqual(
      [],
    );
  });

  it('kod dosyalarinin adlari ASCII', () => {
    const files = tracked.filter((p) => CODE_FILE.test(p));
    expect(files.length).toBeGreaterThan(500);
    expect(
      files.filter((p) => NON_ASCII.test(p)),
      'Kod dosyasi adlari Ingilizce ve ASCII olmali (KR-058)',
    ).toEqual([]);
  });
});
