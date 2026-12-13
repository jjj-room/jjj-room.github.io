// 글 목록 페이지: posts/index.json을 읽어 목록을 그린다.
(function () {
  var content = document.getElementById('content');

  function formatDate(value) {
    var p = String(value).split('-');
    if (p.length !== 3) return value;
    return p[0] + '년 ' + Number(p[1]) + '월 ' + Number(p[2]) + '일';
  }

  function showNotice(message) {
    content.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'notice';
    p.textContent = message;
    content.appendChild(p);
  }

  function render(posts) {
    if (!posts.length) { showNotice('아직 글이 없습니다.'); return; }

    posts.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });

    var ul = document.createElement('ul');
    ul.className = 'post-list';

    posts.forEach(function (post) {
      var li = document.createElement('li');
      li.className = 'post-item';

      // 제목 앞에 날짜가 있으면 배지에 쓰고, 제목에서는 뺀다.
      var parts = TitleDate.split(post.title);

      var h2 = document.createElement('h2');
      var a = document.createElement('a');
      a.href = 'post.html?slug=' + encodeURIComponent(post.slug);
      a.textContent = parts.title;
      h2.appendChild(a);

      var date = document.createElement('p');
      date.className = 'post-date';
      date.textContent = formatDate(parts.date || post.date);

      li.appendChild(h2);
      li.appendChild(date);

      if (post.summary) {
        var summary = document.createElement('p');
        summary.className = 'post-summary';
        summary.textContent = post.summary;
        li.appendChild(summary);
      }

      ul.appendChild(li);
    });

    content.innerHTML = '';
    content.appendChild(ul);
  }

  fetch('posts/index.json', { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(render)
    .catch(function () {
      showNotice('글 목록을 불러오지 못했습니다. 파일을 직접 열지 말고 로컬 서버(python -m http.server 8000)로 실행했는지 확인해 주세요.');
    });
})();
