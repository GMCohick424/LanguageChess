import { describe, expect, it } from 'vitest';
import { ISSUE_PREFIX, MAX_URL, REPO, issueTitle, issueUrl, makeNote, notesMarkdown } from '../storage/devNotes';

const where = { screen: 'game', version: '1.2.3', context: 'Italian · classic · 1300px' };
const at = new Date('2026-12-03T10:15:00Z');

describe('dev notes', () => {
  it('keeps the text, the place and the time', () => {
    const n = makeNote('  Make the board bigger  ', where, at);
    expect(n).toMatchObject({ text: 'Make the board bigger', screen: 'game', version: '1.2.3', date: '2026-12-03T10:15:00.000Z' });
  });

  it('titles the issue so it can be found again', () => {
    const one = [makeNote('Make the board bigger', where, at)];
    expect(issueTitle(one)).toBe(`${ISSUE_PREFIX} Make the board bigger`);
    expect(issueTitle([...one, makeNote('Other', where, at)])).toBe(`${ISSUE_PREFIX} 2 notes: Make the board bigger`);
  });

  it('writes each note with its context', () => {
    const md = notesMarkdown([makeNote('Line one\nLine two', where, at)]);
    expect(md).toContain('### 1. Line one');
    expect(md).toContain('Line one\nLine two');
    expect(md).toContain('2026-12-03 10:15 UTC · v1.2.3 · game · Italian · classic · 1300px');
  });

  it('links to a pre-filled issue on the repository, with the text safely encoded', () => {
    const url = issueUrl([makeNote('Fix "a & b" #1?', where, at)])!;
    expect(url.startsWith(`https://github.com/${REPO}/issues/new?title=`)).toBe(true);
    expect(new URL(url).searchParams.get('body')).toContain('Fix "a & b" #1?');
  });

  it('gives no link when the notes are too long for one', () => {
    expect(issueUrl([makeNote('x'.repeat(MAX_URL), where, at)])).toBeNull();
  });
});
