// 글 상세 페이지: ?slug=글이름 으로 글을 찾아 마크다운을 HTML로 바꿔 보여준다.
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

  var slug = new URLSearchParams(location.search).get('slug');
  if (!slug) { showNotice('읽을 글이 지정되지 않았습니다.'); return; }

  fetch('posts/index.json', { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error('index');
      return res.json();
    })
    .then(function (posts) {
      // 목록에 등록된 글만 열 수 있다. (임의의 파일 경로 접근 방지)
      var post = posts.filter(function (p) { return p.slug === slug; })[0];
      if (!post) { showNotice('글을 찾을 수 없습니다.'); return null; }

      return fetch('posts/' + encodeURIComponent(post.file))
        .then(function (res) {
          if (!res.ok) throw new Error('file');
          return res.text();
        })
        .then(function (md) {
          // 제목 앞에 날짜가 있으면 배지에 쓰고, 제목에서는 뺀다.
          var parts = TitleDate.split(post.title);
          document.title = parts.title + ' - 내 방 여행하는 방법';
          content.innerHTML = Markdown.render(md);

          // 글 안의 상대 경로 이미지(예: images/a.png)는 posts 폴더 기준으로 읽는다.
          content.querySelectorAll('img').forEach(function (img) {
            var src = img.getAttribute('src');
            if (src && !/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(src)) {
              img.setAttribute('src', 'posts/' + src.replace(/^\.\//, ''));
            }
          });

          var meta = document.createElement('p');
          meta.className = 'post-meta';
          meta.textContent = formatDate(parts.date || post.date);

          var h1 = content.querySelector('h1');
          if (h1) {
            // 본문 첫 제목(# ...)에도 날짜가 있으면 같이 뺀다.
            h1.textContent = TitleDate.split(h1.textContent).title;
            h1.after(meta);
          } else {
            content.prepend(meta);
          }
        });
    })
    .catch(function () {
      showNotice('글을 불러오지 못했습니다. 파일을 직접 열지 말고 로컬 서버(python -m http.server 8000)로 실행했는지 확인해 주세요.');
    });
})();
