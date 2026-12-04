# 공용 캘린더 (하루·루나)

- 화면: public/index.html (월별 달력 하나 + 선택한 날 일정 목록)
- 저장: netlify/functions/data.mjs (Netlify Blobs, 일정 한 건당 하나씩 저장)
- 로컬 미리보기: `node dev-server.mjs` → http://localhost:5180 (가짜 데이터, 껐다 켜면 초기화)
- 배포: GitHub push → Netlify 자동 배포 (아직 안 함)
- 암호(선택): Netlify 환경변수 CAL_CODE를 넣으면 처음 열 때 암호를 물어봄
