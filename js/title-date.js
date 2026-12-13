// 글 제목 앞에 적힌 날짜(예: "26.12.03 제목")를 떼어 낸다.
// 날짜가 있으면 { date: 'YYYY-MM-DD', title: '날짜를 뺀 제목' }, 없으면 { date: null, title: 원래 제목 }을 돌려준다.
var TitleDate = (function () {
  // 26.12.03 / 2026.12.03 / 26-12-03 / 26/12/03 형태를 제목 맨 앞에서 찾는다.
  var PATTERN = /^\s*(\d{2}|\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})\.?\s+(\S[\s\S]*)$/;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function split(title) {
    var m = PATTERN.exec(String(title));
    if (!m) return { date: null, title: title };

    var year = m[1].length === 2 ? 2000 + Number(m[1]) : Number(m[1]);
    var month = Number(m[2]);
    var day = Number(m[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return { date: null, title: title };

    return { date: year + '-' + pad(month) + '-' + pad(day), title: m[4] };
  }

  return { split: split };
})();
