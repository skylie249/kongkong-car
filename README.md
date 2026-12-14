# 콩콩펫 붕붕카

콩콩펫런 친구가 작은 붕붕카를 몰고 언덕, 출렁다리, 시소를 넘어 친구 집까지 가는 물리 자동차 게임이에요.
인터넷 없이도 되는 웹 앱(PWA)이라 태블릿·휴대폰·PC 브라우저에서 홈 화면에 추가해 쓸 수 있어요.

## 놀이 방법
- ▶ 앞으로, ◀ 뒤로 (키보드: → / D, ← / A). 공중에서는 같은 단추로 몸을 기울여요.
- 운전하는 친구 머리가 땅에 닿거나 물에 떨어지면 다시 해요. R 다시 하기, P 또는 Esc 멈춤.
- 스테이지마다 간식 🍪 3개. 간식을 모아 차고에서 새 차(통통 버기, 영차 트럭, 슝슝 로켓카)를 사고 색칠해요.
- 월드 4개 × 8스테이지: 꽃 언덕, 출렁다리 계곡, 시소 놀이터, 눈송이 산.

## 만들기
- 소스: `build-src/` (page.html, chars.js 콩콩펫 공용 그림, physics.js 물리, stages.js 스테이지, game.js, eyecare.html 눈 지킴이)
- `python3 build-src/build.py` → `index.html` 한 파일로 합쳐져요.
- 게임을 고치면 `sw.js`의 VERSION을 올려야 새 버전이 받아져요.
- 저장: localStorage `kongCar.save` (DATA_VER로 부분별 형식 관리, 새 버전이 나와도 진행은 유지), `kongCar.opt`.

## 배포
GitHub Pages (main 브랜치, 루트 폴더): https://skylie249.github.io/kongkong-car/
