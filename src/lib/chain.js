// 체인 연결과 컨트랙트 호출을 모아 두는 곳.
// 화면 코드는 이 파일의 함수만 부르고, ethers 세부 사항은 여기 안에 숨긴다.

import { ethers } from 'ethers';
import { CONFIG, ABI } from '../config.js';
import { todo } from './todo.js';

let provider = null;

// [완성] Ganache에 읽기 전용으로 연결 (검증 화면처럼 로그인 없이 쓰는 곳에서 사용)
export function getProvider() {
  if (!provider) provider = new ethers.JsonRpcProvider(CONFIG.RPC_URL);
  return provider;
}

/**
 * 컨트랙트 객체 3개를 만든다.
 * @param {ethers.ContractRunner} runner 읽기만 하면 provider, 트랜잭션을 보내려면 로그인한 wallet
 * @returns {{ student: ethers.Contract, account: ethers.Contract, credential: ethers.Contract }}
 *
 * 힌트: new ethers.Contract(주소, ABI, runner) 를 세 번. 주소와 ABI는 CONFIG.ADDRESSES / ABI 에 있다.
 */
export function getContracts(runner = getProvider()) {
  void ABI;
  return todo('chain.getContracts');
}

/* ───────── StudentRegistry ───────── */

/**
 * 주소의 학적을 읽는다. 학적이 없으면 null.
 * @returns {Promise<null | {address, studentId, name, major, grade, gpa, admitDate, gradDate, status}>}
 *   admitDate / gradDate 는 'YYYY-MM-DD' 문자열, gpa 는 ×100 정수, status 는 0(재학) / 1(졸업)
 *
 * 힌트: student.getStudent(addr) 결과의 숫자(BigInt)는 Number()로 바꾸고, 날짜는 format.js 의 fromDateNum 사용.
 *       학번이 빈 문자열이면 등록 안 된 주소로 판단.
 */
export async function getStudent(address) {
  return todo('chain.getStudent');
}

/**
 * 대학 주소를 읽는다 (StudentRegistry.university).
 * @returns {Promise<string>}
 */
export async function getUniversityAddress() {
  return todo('chain.getUniversityAddress');
}

/**
 * 등록된 학생 전체 목록 (학적 관리 화면용).
 * 힌트: 컨트랙트에 주소 배열(getAllStudents 같은 view)을 두거나, StudentAdded 이벤트를 queryFilter 로 모은 뒤 getStudent 로 채운다.
 * @returns {Promise<Array>}
 */
export async function listStudents() {
  return todo('chain.listStudents');
}

/**
 * 아직 학적이 없는 Ganache 계정 목록 (학적 등록 폼의 선택지).
 * 힌트: provider.listAccounts() 로 Ganache 계정을 받고, getStudent 가 null 이고 대학 주소가 아닌 것만 남긴다.
 * @returns {Promise<Array<{ index: number, address: string }>>}
 */
export async function listFreeAccounts() {
  return todo('chain.listFreeAccounts');
}

/**
 * 학적 등록 (대학만). 졸업 예정일은 컨트랙트가 입학일로 계산한다.
 * @param {ethers.Wallet} signer 로그인한 대학 지갑
 * @param {{ address, studentId, name, major, grade, admitDate, gpa }} s admitDate 는 'YYYY-MM-DD'
 *
 * 힌트: student.connect(signer) 또는 getContracts(signer) 로 쓰기용 객체를 만들고,
 *       tx = await ...addStudent(...); await tx.wait();
 */
export async function addStudent(signer, s) {
  return todo('chain.addStudent');
}

/** 졸업 처리 (대학만). */
export async function graduate(signer, address) {
  return todo('chain.graduate');
}

/* ───────── CredentialRegistry ───────── */

/**
 * 증명서 발급 (학생). 컨트랙트가 조건 검사와 해시 계산을 하고 기록한다.
 * @returns {Promise<string>} 새 증명서 ID (bytes32 hex)
 *
 * 힌트: receipt = await (await credential.issue(kind)).wait();
 *       ID 는 receipt.logs 에서 Issued 이벤트를 찾아 꺼낸다 (credential.interface.parseLog 사용).
 */
export async function issueCredential(signer, kind) {
  return todo('chain.issueCredential');
}

/**
 * 증명서 하나를 읽는다. 없으면 null.
 * @returns {Promise<null | {id, holder, kind, issuedAt, revoked, hash, snapshot}>}
 *   snapshot = 발급 당시 학적 { studentId, name, major, grade, gpa, admitDate, gradDate, status }
 *
 * 참고: 증명서 내용을 다시 보여주려면 발급 당시 학적(snapshot)이 어딘가 있어야 한다.
 *       DB가 없으니 Credential 구조체에 snapshot 필드를 함께 저장하는 걸 추천.
 */
export async function getCredential(id) {
  return todo('chain.getCredential');
}

/** 한 학생의 증명서 ID 목록 → getCredential 로 채워서 반환. */
export async function getCredentialsOf(holder) {
  return todo('chain.getCredentialsOf');
}

/**
 * 발급된 전체 증명서 (학적 관리 화면의 발급 내역).
 * 힌트: credential.queryFilter(credential.filters.Issued()) 로 이벤트를 모아 getCredential 로 채운다.
 */
export async function listAllCredentials() {
  return todo('chain.listAllCredentials');
}

/** 폐기 (대학만). */
export async function revokeCredential(signer, id) {
  return todo('chain.revokeCredential');
}
