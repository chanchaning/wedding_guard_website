# Wedding Guard - 순수 HTML 뷰어

React 없이 **HTML + CSS + JavaScript**만으로 동작하는 웹 뷰어입니다.

## 사용 방법

1. `index.html`을 브라우저에서 열거나, 로컬 서버로 제공합니다.
2. **파일 선택**으로 모바일 앱에서 내보낸 `.wguard` 파일을 선택합니다.
3. 대시보드에서 예산·지출·체크리스트·축의금을 확인하고, PDF/Excel로 내보낼 수 있습니다.

## 로컬에서 열기

- **방법 1**: `index.html`을 더블클릭하여 브라우저에서 직접 열기 (일부 환경에서 파일 선택 시 제한이 있을 수 있음)
- **방법 2**: 로컬 서버 실행
  ```bash
  # Python 3
  python -m http.server 8080 --directory website

  # 또는 npx
  npx serve website -p 8080
  ```
  브라우저에서 `http://localhost:8080` 접속

## 파일 구성

- `index.html` - 페이지 구조 및 파일 업로드
- `style.css` - 스타일
- `app.js` - 데이터 파싱, 화면 렌더링, PDF/Excel 내보내기 (jspdf, xlsx는 CDN 사용)

## 배포

`website` 폴더 전체를 GitHub Pages, Netlify, Vercel 등 정적 호스팅에 올리면 됩니다. 빌드 없이 그대로 업로드하면 동작합니다.
