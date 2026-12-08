# 전북대학교 블록체인 학력증명 (웹프로그래밍 기말과제)

서버와 DB 없이 Ganache 로컬 체인과 스마트 컨트랙트만으로 동작하는 학력증명 웹앱입니다.
과제 시연용 데모이며, 실제 전북대학교 증명서가 아닙니다.

## 실행

```bash
npm install
npm run dev        # http://localhost:5173
```

처음에는 `src/config.js`의 `DEMO: true`로 되어 있어서, 컨트랙트 없이 샘플 데이터로 모든 화면을 확인할 수 있습니다.

| 아이디 | 역할 | 비밀번호 |
|---|---|---|
| jbnu | 전북대학교 (Ganache #0) | demo1234 |
| 202312345 | 김민지 · 재학 (#2) | demo1234 |
| 202354321 | 이도윤 · 재학 (#3) | demo1234 |
| 202198765 | 박서연 · 졸업 (#4) | demo1234 |
| 202534567 | 최하준 · 재학 (#5) | demo1234 |

데모 데이터는 메모리에만 있어서 새로고침하면 처음 상태로 돌아갑니다.

## 폴더 구조

```
src/
  main.js          해시 라우터 (#/login, #/student, #/cert/<id>, #/admin, #/verify)
  config.js        RPC 주소, 컨트랙트 주소, ABI, DEMO 스위치
  ui.js            헤더, 토스트, 버튼 로딩, HTML 이스케이프
  style.css
  views/           화면 6개 (완성)
  lib/
    format.js      날짜·평점·라벨 유틸 (완성)
    qr.js          QR 생성·스캔 (완성)
    api.js         화면이 부르는 함수 목록 → chain/auth/vc 연결 (완성)
    demo.js        데모 모드 가짜 API (반환 모양의 참고용)
    chain.js       ★ 컨트랙트 호출 — 직접 작성
    auth.js        ★ 회원가입·로그인(키스토어) — 직접 작성
    vc.js          ★ 해시 계산·QR 검증 — 직접 작성
```

## 직접 작성할 부분 (TODO)

각 함수에 JSDoc으로 인자, 반환 모양, 힌트를 적어 두었습니다. 아직 안 만든 함수를 부르면
화면에 "아직 구현되지 않은 기능이에요: …" 가 뜹니다.

1. **Remix에서 컨트랙트 3개 배포** (StudentRegistry → AccountRegistry, CredentialRegistry 순서, Ganache #0 계정)
2. **`src/config.js`** — `ADDRESSES`에 배포 주소, `ABI`에 Remix의 ABI 붙여넣기, `DEMO: false`
3. **`chain.js`** — getContracts, getStudent, getUniversityAddress, listStudents, listFreeAccounts, addStudent, graduate, issueCredential, getCredential, getCredentialsOf, listAllCredentials, revokeCredential
4. **`auth.js`** — detectRole, signup, login
5. **`vc.js`** — computeHash (컨트랙트의 `abi.encode` 순서·타입과 똑같이), verifyQr (3단계)

추천 순서: `getContracts` → `getStudent` → `login` → 학적 관리 화면 → 발급 → 검증.

## Ganache 설정

- RPC: `http://127.0.0.1:7545`, Chain ID `1337`
- 데모 데이터 주소는 Hardhat 기본 니모닉 기준입니다. 본인 Ganache 주소는 다를 수 있으니
  실제 모드에서는 학적 관리 화면에서 직접 등록하면 됩니다.
