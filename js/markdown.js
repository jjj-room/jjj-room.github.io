// 마크다운 → HTML 변환기 (외부 라이브러리 없음)
// 지원: 제목, 문단, 굵게, 기울임, 취소선, 인라인 코드, 코드 블록, 링크, 이미지, 목록, 인용, 구분선
// 보안: 모든 글자를 먼저 이스케이프하므로 마크다운 안의 HTML 태그는 실행되지 않는다.
(function (global) {
  'use strict';

  function escapeHtml(s) {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 주소 검사: 스킴이 있으면 http, https, mailto만 허용한다. (javascript: 등 차단)
  function safeUrl(url) {
    var u = url.trim();
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) && !/^(https?|mailto):/i.test(u)) return '#';
    return u;
  }

  // 한 줄 안의 서식 처리
  function inline(text) {
    var codes = [];

    // 1) 인라인 코드는 다른 서식이 건드리지 않도록 먼저 빼 둔다.
    text = text.replace(/`([^`]+)`/g, function (_, code) {
      codes.push('<code>' + escapeHtml(code) + '</code>');
      return '\u0000' + (codes.length - 1) + '\u0000';
    });

    // 2) 나머지는 이스케이프
    text = escapeHtml(text);

    // 3) 이미지, 링크
    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (_, alt, url) {
      return '<img src="' + safeUrl(url) + '" alt="' + alt + '" loading="lazy">';
    });
    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
      var href = safeUrl(url);
      var external = /^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : '';
      return '<a href="' + href + '"' + external + '>' + label + '</a>';
    });

    // 4) 굵게, 기울임, 취소선
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
    text = text.replace(/~~(.+?)~~/g, '<del>$1</del>');

    // 5) 인라인 코드 복원
    return text.replace(/\u0000(\d+)\u0000/g, function (_, i) { return codes[Number(i)]; });
  }

  var RE_FENCE = /^```(\w*)\s*$/;
  var RE_HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
  var RE_HR = /^(-{3,}|\*{3,}|_{3,})\s*$/;
  var RE_QUOTE = /^>\s?/;
  var RE_LIST = /^([-*+]|\d+\.)\s+(.*)$/;

  function isBlockStart(line) {
    return RE_FENCE.test(line) || RE_HEADING.test(line) || RE_HR.test(line) ||
      RE_QUOTE.test(line) || RE_LIST.test(line);
  }

  function renderBlocks(lines) {
    var html = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];

      // 빈 줄
      if (/^\s*$/.test(line)) { i++; continue; }

      // 코드 블록
      var fence = line.match(RE_FENCE);
      if (fence) {
        var code = [];
        i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) { code.push(lines[i]); i++; }
        i++; // 닫는 ``` 건너뛰기
        var cls = fence[1] ? ' class="language-' + escapeHtml(fence[1]) + '"' : '';
        html.push('<pre><code' + cls + '>' + escapeHtml(code.join('\n')) + '</code></pre>');
        continue;
      }

      // 제목
      var heading = line.match(RE_HEADING);
      if (heading) {
        var level = heading[1].length;
        html.push('<h' + level + '>' + inline(heading[2]) + '</h' + level + '>');
        i++;
        continue;
      }

      // 구분선
      if (RE_HR.test(line)) { html.push('<hr>'); i++; continue; }

      // 인용문 (안쪽 내용도 다시 변환)
      if (RE_QUOTE.test(line)) {
        var quote = [];
        while (i < lines.length && RE_QUOTE.test(lines[i])) {
          quote.push(lines[i].replace(RE_QUOTE, ''));
          i++;
        }
        html.push('<blockquote>' + renderBlocks(quote) + '</blockquote>');
        continue;
      }

      // 목록 (들여쓴 줄은 하위 목록으로 처리)
      var first = line.match(RE_LIST);
      if (first) {
        var ordered = /\d/.test(first[1]);
        var tag = ordered ? 'ol' : 'ul';
        var items = [];
        while (i < lines.length) {
          var m = lines[i].match(RE_LIST);
          if (m) {
            items.push({ text: m[2], sub: [] });
            i++;
          } else if (/^\s+\S/.test(lines[i]) && items.length) {
            items[items.length - 1].sub.push(lines[i].replace(/^\s{1,4}/, ''));
            i++;
          } else {
            break;
          }
        }
        html.push('<' + tag + '>' + items.map(function (item) {
          var sub = item.sub.length ? renderBlocks(item.sub) : '';
          return '<li>' + inline(item.text) + sub + '</li>';
        }).join('') + '</' + tag + '>');
        continue;
      }

      // 문단
      var para = [];
      while (i < lines.length && !/^\s*$/.test(lines[i]) && (para.length === 0 || !isBlockStart(lines[i]))) {
        para.push(lines[i]);
        i++;
      }
      html.push('<p>' + inline(para.join('\n')) + '</p>');
    }

    return html.join('\n');
  }

  function render(markdown) {
    return renderBlocks(String(markdown).replace(/\r\n?/g, '\n').split('\n'));
  }

  global.Markdown = { render: render };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Markdown;
})(typeof window !== 'undefined' ? window : globalThis);
