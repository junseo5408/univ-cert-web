// 앱 전체 설정. 컨트랙트를 배포하면 주소와 ABI를 여기에 채운다.

export const CONFIG = {
  // true: 샘플 데이터로 화면만 확인 (컨트랙트 불필요)
  // false: Ganache의 실제 컨트랙트와 연동 (chain.js / auth.js / vc.js 의 TODO를 채워야 함)
  DEMO: true,

  RPC_URL: 'http://127.0.0.1:7545',
  CHAIN_ID: 1337,

  // Remix에서 배포한 뒤 "Deployed Contracts"의 주소를 복사해 넣기
  ADDRESSES: {
    student: '',     // StudentRegistry
    account: '',     // AccountRegistry
    credential: '',  // CredentialRegistry
  },

  // 데모 계정 공통 비밀번호 (로그인 화면 안내용)
  DEMO_PASSWORD: 'demo1234',
};

// Remix의 Compile 탭 → ABI 복사 → 각 배열에 붙여넣기
export const ABI = {
  student: [],
  account: [],
  credential: [],
};
