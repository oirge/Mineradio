(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MineradioLyricTranslationResult = factory();
})(globalThis, function () {
  'use strict';

  function hasHan(text) {
    return /[㐀-䶿一-鿿豈-﫿]/.test(String(text || ''));
  }

  function hasKana(text) {
    return /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text);
  }

  function isSlashPlaceholder(text) {
    return /^\s*[/／][\s/／]*$/.test(text);
  }

  function hasTranslationText(text) {
    return typeof text === 'string' && /[\p{L}\p{N}]/u.test(text);
  }

  function looksValid(text, target) {
    if (!hasTranslationText(text)) return false;
    const language = String(target || '').toLowerCase();
    if (language.includes('english') || /^(en|英文|英语)$/.test(language)) {
      return !hasHan(text) && !hasKana(text) && !/[가-힣]/.test(text);
    }
    if (language.includes('chinese') || language.includes('中') || /^zh(?:-|$)/.test(language)) {
      return hasHan(text) && !hasKana(text);
    }
    return true;
  }

  function parseLines(content, count) {
    const numbered = new Map();
    const ordered = [];
    for (const raw of content.split(/\r?\n/)) {
      const text = raw.trim();
      if (!text || /^```/.test(text)) continue;
      const line = parseNumberedLine(text);
      if (line) numbered.set(line.index, line.text);
      else ordered.push(text);
    }
    // Keep missing numbers in place so later translations cannot shift onto the wrong lyrics.
    return Array.from({ length: count }, (_, index) => numbered.size
      ? numbered.get(index) || ''
      : (ordered.length === count ? ordered[index] : ''));
  }

  function parseNumberedLine(raw) {
    const match = raw.trim().match(/^(\d{1,3})\s*[.．、:：)）]\s*(.+)$/);
    return match && { index: Number(match[1]) - 1, text: match[2].trim() };
  }

  function normalizeLine(text, item) {
    const translated = typeof text === 'string' ? text.trim().replace(/^\[[^\]]*\]\s*/, '').trim() : '';
    return translated !== item.text && looksValid(translated, item.target) ? translated : '';
  }

  function buildMessages(batch) {
    const target = batch[0].target;
    const sameTarget = batch.every(item => item.target === target);
    const direction = sameTarget ? '译成' + target + '。' : '译成各行标注的目标语言。';
    return [
      { role: 'system', content: direction + '只输出译文，保留行号。' },
      { role: 'user', content: batch.map((item, index) => (index + 1) + '. '
        + (sameTarget ? '' : '[' + item.target + '] ') + item.text).join('\n') }
    ];
  }

  // Both the upstream completion and the local lyric proxy send SSE data frames.
  function createSseParser(onData) {
    let buffer = '';
    let data = [];
    let stopped = false;
    function emit() {
      if (!data.length) return true;
      const payload = data.join('\n');
      data = [];
      stopped = onData(payload) === false;
      return !stopped;
    }
    function readLine(line) {
      if (!line) return emit();
      if (line.startsWith('data:')) data.push(line.slice(line[5] === ' ' ? 6 : 5));
      return true;
    }
    return {
      push(chunk) {
        if (stopped) return false;
        buffer += chunk;
        let start = 0, end;
        while ((end = buffer.indexOf('\n', start)) >= 0) {
          if (!readLine(buffer.slice(start, end).replace(/\r$/, ''))) return false;
          start = end + 1;
        }
        buffer = buffer.slice(start);
        return true;
      },
      finish() {
        if (!stopped && readLine(buffer.replace(/\r$/, ''))) emit();
      }
    };
  }

  async function readStreamingResult(body, onLine) {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let result;
    const parser = createSseParser(data => {
      const frame = JSON.parse(data);
      if (frame.type === 'line') onLine(frame.index, frame.translation);
      if (frame.type !== 'result') return true;
      result = frame;
      return false;
    });
    try {
      while (!result) {
        const { value, done } = await reader.read();
        if (done) {
          if (parser.push(decoder.decode())) parser.finish();
          break;
        }
        if (!parser.push(decoder.decode(value, { stream: true }))) break;
      }
      if (!result) throw new SyntaxError('Incomplete translation stream');
      return result;
    } finally {
      void reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  }

  return { hasHan, hasKana, isSlashPlaceholder, hasTranslationText, looksValid, parseLines, parseNumberedLine, normalizeLine, buildMessages,
    createSseParser, readStreamingResult };
});
