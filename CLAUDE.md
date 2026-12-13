# my-blog

마크다운(`.md`) 파일을 읽어서 블로그 웹사이트로 보여주는 정적 사이트 프로젝트입니다.

## 핵심 원칙
- **프레임워크, 라이브러리, 빌드 도구 없이** HTML, CSS, JavaScript(바닐라)로만 구현한다.
  - React, Vue, jQuery, Tailwind, marked 같은 외부 라이브러리와 CDN을 쓰지 않는다.
  - 마크다운 변환기는 직접 작성한다. (`js/markdown.js`)
- 코드는 단순하고 읽기 쉽게 쓴다. 한 파일은 한 가지 역할만 맡는다.
- 응답과 주석, 커밋 메시지는 한국어로 쓴다.

## 폴더 구조
```
my-blog/
├─ index.html          # 글 목록 페이지
├─ post.html           # 글 상세 페이지 (post.html?slug=글이름)
├─ css/
│  └─ style.css        # 전체 스타일 (라이트/다크 변수 포함)
├─ js/
│  ├─ markdown.js      # 마크다운 → HTML 변환기
│  ├─ theme.js         # 다크 모드 전환
│  ├─ list.js          # 목록 페이지 동작
│  └─ post.js          # 상세 페이지 동작
├─ posts/
│  ├─ index.json       # 글 목록 (제목, 날짜, 요약, 파일명)
│  └─ *.md             # 블로그 글 (마크다운)
└─ CLAUDE.md
```

## 동작 방식
1. `posts/index.json`에서 글 목록을 읽어 목록 페이지에 표시한다.
2. 글을 클릭하면 `post.html?slug=...`로 이동하고, 해당 `.md` 파일을 `fetch`로 가져와 HTML로 변환해 보여준다.
3. 새 글은 `posts/`에 `.md` 파일을 넣고 `index.json`에 항목을 추가하면 된다.

### 글 파일 형식
```markdown
# 글 제목

본문...
```
`index.json` 항목 예:
```json
{ "slug": "hello", "title": "첫 글", "date": "2026-12-13", "summary": "한 줄 요약", "file": "hello.md" }
```

## 마크다운 변환기가 지원할 문법
제목(`#`~`####`), 문단, **굵게**, *기울임*, `인라인 코드`, 코드 블록(```), 링크, 이미지, 순서 있는/없는 목록, 인용문(`>`), 구분선(`---`).
- **HTML 이스케이프를 먼저 처리**해서 마크다운 안의 `<script>` 등이 실행되지 않게 한다.

## 디자인 가이드
- **깔끔하고 읽기 좋게**: 여백을 넉넉하게, 장식은 최소화한다.
- 본문 최대 너비는 약 `65ch`(대략 700px)로 제한하고 가운데 정렬한다.
- 본문 글자 크기 17~18px, 줄 간격 1.7~1.8. 한글이 읽기 좋은 시스템 폰트 스택을 쓴다.
  - 예: `-apple-system, "Segoe UI", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif`
- 제목 위계(h1~h4)가 뚜렷하게 보이게 하고, 코드 블록은 배경색과 가로 스크롤을 준다.
- 색상은 모두 **CSS 변수**로 정의한다. (`--bg`, `--text`, `--muted`, `--link`, `--code-bg`, `--border`)

## 다크 모드
- `prefers-color-scheme: dark`를 기본으로 따른다.
- 헤더의 토글 버튼으로 사용자가 직접 전환할 수 있고, 선택은 `localStorage`에 저장한다.
- `<html data-theme="light|dark">` 속성으로 제어하고, 깜빡임을 막기 위해 `<head>`에서 테마를 먼저 적용한다.
- 글자와 배경의 명암 대비는 읽기 편한 수준을 유지한다. (순수 검정/흰색 대신 부드러운 색)

## 모바일 대응
- 모든 페이지에 `<meta name="viewport" content="width=device-width, initial-scale=1">`를 넣는다.
- 모바일 우선(mobile-first)으로 CSS를 작성하고, 필요할 때만 `min-width` 미디어 쿼리로 넓은 화면을 보강한다.
- 터치하기 쉽게 버튼과 링크의 최소 크기는 44px로 한다.
- 이미지와 코드 블록이 화면 밖으로 넘치지 않게 한다. (`max-width: 100%`, `overflow-x: auto`)

## 접근성
- 시맨틱 태그(`header`, `main`, `article`, `nav`)를 쓴다.
- 이미지에는 `alt`, 토글 버튼에는 `aria-label`을 넣는다.
- 키보드로 모든 기능을 쓸 수 있게 하고, 포커스 표시를 없애지 않는다.

## 실행과 확인
- `fetch`는 `file://`로 열면 막히므로 **로컬 서버**로 확인한다.
```powershell
python -m http.server 8000
```
브라우저에서 `http://localhost:8000` 접속.
- 변경 후에는 라이트/다크 모드, 모바일 폭(약 375px)에서 각각 확인한다.

## 작업할 때 지켜줄 것
- 큰 작업은 먼저 계획을 알려주고 시작한다.
- 파일을 삭제하거나 덮어쓰기 전에는 먼저 물어본다.
- 외부 사이트에서 코드를 가져오거나 외부 서비스에 요청하는 코드를 넣지 않는다.
