// 데모 모드: 컨트랙트 없이 화면 흐름을 확인하기 위한 가짜 API.
// realApi 와 똑같은 함수 이름과 반환 모양을 가진다. 실제 구현 때 참고용 "정답 모양"이기도 하다.
// (해시는 진짜 컨트랙트와 다른 방식이니 그대로 가져다 쓰지 말 것)

import { ethers } from 'ethers';
import { CONFIG } from '../config.js';
import { STATUS, KIND, calcGradDate, todayStr } from './format.js';
import { buildPayload, encodeQr, decodeQr } from './vc.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const GANACHE = [
  '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
  '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
  '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
  '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
  '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
  '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc',
  '0x976EA74026E726554dB657fA54763abd0C3a0aa9',
  '0x14dC79964da2C08b23698B3D3cc7Ca32193d9955',
];
const UNIVERSITY = GANACHE[0];

const students = new Map(); // address -> student
function seedStudent(address, studentId, name, major, grade, gpa, admitDate, status) {
  students.set(address, { address, studentId, name, major, grade, gpa, admitDate, gradDate: calcGradDate(admitDate), status });
}
seedStudent(GANACHE[2], '202312345', '김민지', '소프트웨어공학과', 4, 382, '2023-03-02', STATUS.Enrolled);
seedStudent(GANACHE[3], '202354321', '이도윤', '컴퓨터공학과', 4, 345, '2023-03-02', STATUS.Enrolled);
seedStudent(GANACHE[4], '202198765', '박서연', '전자공학과', 4, 396, '2021-03-02', STATUS.Graduated);
seedStudent(GANACHE[5], '202534567', '최하준', '소프트웨어공학과', 2, 412, '2025-03-02', STATUS.Enrolled);

// 아이디 -> { address, password }
const accounts = new Map([
  ['jbnu', { address: UNIVERSITY, password: CONFIG.DEMO_PASSWORD }],
  ['202312345', { address: GANACHE[2], password: CONFIG.DEMO_PASSWORD }],
  ['202354321', { address: GANACHE[3], password: CONFIG.DEMO_PASSWORD }],
  ['202198765', { address: GANACHE[4], password: CONFIG.DEMO_PASSWORD }],
  ['202534567', { address: GANACHE[5], password: CONFIG.DEMO_PASSWORD }],
]);

const credentials = new Map(); // id -> credential
let counter = 0;

function demoHash(payload) {
  // 데모 전용: 필드를 고정 순서로 이어 붙여 해시. 실제는 vc.computeHash (abi.encode) 를 써야 한다.
  const keys = ['kind', 'holder', 'studentId', 'name', 'major', 'grade', 'gpa', 'admitDate', 'gradDate', 'status', 'issuedAt'];
  return ethers.id(keys.map((k) => String(payload[k])).join('|'));
}

function createCredential(holder, kind, issuedAt) {
  const s = students.get(holder);
  const { address, ...snapshot } = s;
  void address;
  const id = ethers.id(`${holder}:${kind}:${issuedAt}:${counter++}`);
  const cred = { id, holder, kind, issuedAt, revoked: false, snapshot, hash: '' };
  cred.hash = demoHash(buildPayload(cred));
  credentials.set(id, cred);
  return cred;
}
createCredential(GANACHE[2], KIND.Transcript, '2026-12-01');
createCredential(GANACHE[4], KIND.Graduation, '2026-11-28').revoked = true;

let current = null;

function requireRole(role) {
  if (!current) throw new Error('로그인이 필요합니다');
  if (role && current.role !== role) throw new Error('권한이 없습니다');
}

export const demoApi = {
  async signup({ id, privateKey, password }) {
    await sleep(400);
    let wallet;
    try { wallet = new ethers.Wallet(privateKey); } catch { throw new Error('개인키 형식이 올바르지 않습니다'); }
    const s = students.get(wallet.address);
    if (!s) throw new Error('학적에 없는 주소입니다. 학교에 학적 등록을 요청하세요');
    if (s.studentId !== id) throw new Error('아이디가 이 주소의 학번과 다릅니다');
    accounts.set(id, { address: wallet.address, password });
    return { address: wallet.address };
  },

  async login({ id, password }) {
    await sleep(500);
    const acc = accounts.get(id);
    if (!acc) throw new Error('가입되지 않은 아이디입니다');
    if (acc.password !== password) throw new Error('비밀번호가 틀렸습니다');
    const isUniv = acc.address === UNIVERSITY;
    const s = students.get(acc.address);
    current = { address: acc.address, role: isUniv ? 'univ' : 'student', name: isUniv ? '전북대학교' : s.name };
    return { ...current };
  },

  logout() { current = null; },
  session() { return current ? { ...current } : null; },

  async getMyProfile() {
    requireRole('student');
    return { ...students.get(current.address) };
  },

  async listStudents() {
    return [...students.values()].map((s) => ({ ...s }));
  },

  async listFreeAccounts() {
    return GANACHE.map((address, index) => ({ index, address }))
      .filter((a) => a.index > 1 && !students.has(a.address));
  },

  async addStudent(s) {
    requireRole('univ');
    await sleep(400);
    if (students.has(s.address)) throw new Error('이미 학적이 있는 주소입니다');
    seedStudent(s.address, s.studentId, s.name, s.major, s.grade, s.gpa, s.admitDate, STATUS.Enrolled);
  },

  async graduate(address) {
    requireRole('univ');
    await sleep(300);
    students.get(address).status = STATUS.Graduated;
  },

  async issue(kind) {
    requireRole('student');
    await sleep(500);
    const s = students.get(current.address);
    if (kind === KIND.Enrollment && s.status !== STATUS.Enrolled) throw new Error('재학 중일 때만 재학증명서를 발급할 수 있습니다');
    if (kind === KIND.Graduation && s.status !== STATUS.Graduated) throw new Error('졸업 후에만 졸업증명서를 발급할 수 있습니다');
    return createCredential(current.address, kind, todayStr()).id;
  },

  async myCredentials() {
    requireRole('student');
    return [...credentials.values()].filter((c) => c.holder === current.address).map((c) => ({ ...c }));
  },

  async allCredentials() {
    return [...credentials.values()].map((c) => ({ ...c }));
  },

  async revoke(id) {
    requireRole('univ');
    await sleep(300);
    credentials.get(id).revoked = true;
  },

  async getCertificate(id) {
    const credential = credentials.get(id);
    if (!credential) throw new Error('증명서를 찾을 수 없습니다');
    const payload = buildPayload(credential);
    return { credential: { ...credential }, payload, qrText: encodeQr(payload) };
  },

  async verifyQr(text) {
    await sleep(400);
    const payload = decodeQr(text);
    const steps = [];
    const cred = credentials.get(payload.id);
    steps.push({ title: '체인에 발급 기록이 있음', detail: cred ? `CredentialRegistry.getCredential() → ${cred.issuedAt} 자동 발급` : '이 ID로 발급된 기록이 없습니다', ok: !!cred });
    if (!cred) return { ok: false, payload, steps };
    const same = demoHash(payload) === cred.hash;
    steps.push({ title: '내용이 변조되지 않음', detail: same ? 'QR 내용 해시 = 체인에 기록된 해시' : 'QR 내용 해시가 체인 기록과 다릅니다', ok: same });
    if (!same) return { ok: false, payload, steps };
    steps.push({ title: '폐기되지 않음', detail: cred.revoked ? '대학이 폐기한 증명서입니다' : 'CredentialRegistry 상태: 유효', ok: !cred.revoked });
    return { ok: !cred.revoked, payload, steps };
  },
};
