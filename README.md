# 우리집 할 일 점수 (PWA)

## 폴더 구성
- index.html : 앱 본체 (첨부해 주신 버전 + PWA 기능)
- manifest.webmanifest : 앱 이름, 아이콘, 가로 화면, 전체 화면 설정
- sw.js : 서비스 워커 (인터넷이 없어도 앱이 열리게 함)
- icons/ : 홈 화면 아이콘 (apple-touch-icon 180px, 192px, 512px, maskable 512px)

## 4단계: GitHub Pages에 올리기
1. github.com 가입 → 오른쪽 위 + → New repository
2. 이름 예: family-todo / Public 선택 → Create repository
3. "uploading an existing file" 클릭 → 이 폴더 안의 파일과 icons 폴더를 통째로 끌어다 놓기 → Commit changes
   (zip 파일 자체가 아니라, 압축을 푼 내용물을 올려야 합니다. index.html이 저장소 맨 위에 있어야 합니다.)
4. Settings → Pages → Branch: main, 폴더: / (root) → Save
5. 1~2분 뒤 https://아이디.github.io/family-todo/ 주소가 생깁니다.

## 5단계: 아이패드에 설치
1. 아이패드 Safari로 위 주소 접속
2. 공유 버튼(□↑) → "홈 화면에 추가" → 추가
3. 홈 화면 아이콘으로 실행 → 처음 설정(아이 이름, PIN 입력)
   ※ Safari 탭에서 설정한 데이터와 홈 화면 앱의 데이터는 따로 저장됩니다. 꼭 홈 화면 앱에서 설정하세요.

## 앱을 고친 뒤 다시 올릴 때
1. GitHub에서 index.html을 새 파일로 교체
2. sw.js 맨 위의 VERSION 숫자를 올리기 (예: 1.0.0 → 1.0.1)
3. 아이패드에서 앱을 완전히 닫았다가 두 번 정도 다시 열면 새 버전이 적용됩니다.
   데이터(점수 기록)는 그대로 유지됩니다.

## 백업
부모 모드 → ⚙️ 설정 → 📤 백업 내보내기 → "파일에 저장"
한 달에 한 번 정도 백업해 두세요. 아이패드를 바꾸면 📥 백업 불러오기로 옮길 수 있습니다.
