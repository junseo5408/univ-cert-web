// 화면이 쓰는 기능 목록. 실제 체인 연동 버전.
// 화면(main.js)은 이 객체만 보고, 데모 모드에서는 같은 모양의 demo.js 로 갈아 끼운다.
// 여기 함수들은 chain / auth / vc 의 함수를 이어 붙이기만 하므로 따로 고칠 필요는 거의 없다.

import * as chain from './chain.js';
import * as auth from './auth.js';
import * as vc from './vc.js';

function me() {
  const s = auth.getSession();
  if (!s) throw new Error('로그인이 필요합니다');
  return s;
}

export const realApi = {
  // 계정
  signup: (input) => auth.signup(input),
  login: (input) => auth.login(input),
  logout: () => auth.logout(),
  session: () => auth.getSession(),

  // 학적
  getMyProfile: () => chain.getStudent(me().address),
  listStudents: () => chain.listStudents(),
  listFreeAccounts: () => chain.listFreeAccounts(),
  addStudent: (s) => chain.addStudent(auth.getSigner(), s),
  graduate: (address) => chain.graduate(auth.getSigner(), address),

  // 증명서
  issue: (kind) => chain.issueCredential(auth.getSigner(), kind),
  myCredentials: () => chain.getCredentialsOf(me().address),
  allCredentials: () => chain.listAllCredentials(),
  revoke: (id) => chain.revokeCredential(auth.getSigner(), id),
  async getCertificate(id) {
    const credential = await chain.getCredential(id);
    if (!credential) throw new Error('증명서를 찾을 수 없습니다');
    const payload = vc.buildPayload(credential);
    return { credential, payload, qrText: vc.encodeQr(payload) };
  },

  // 검증 (로그인 불필요)
  verifyQr: (text) => vc.verifyQr(text),
};
