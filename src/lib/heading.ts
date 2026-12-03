// Splits an editable heading into lines and segments. Line breaks are kept and
// *words in asterisks* are marked as accent (shown in purple). Segments are
// rendered as text, so the field can't inject HTML.
export type HeadingSegment = { text: string; accent: boolean };

export function parseHeading(text: string): HeadingSegment[][] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) =>
      line
        .split(/(\*[^*]+\*)/)
        .filter(Boolean)
        .map((part) =>
          part.length > 2 && part.startsWith('*') && part.endsWith('*')
            ? { text: part.slice(1, -1), accent: true }
            : { text: part, accent: false },
        ),
    );
}
