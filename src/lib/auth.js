// 아이디·비밀번호 로그인. 개인키는 비밀번호로 암호화해 AccountRegistry 에 저장하고,
// 로그인할 때 체인에서 읽어 브라우저 메모리에서만 복호화한다.

import { ethers } from 'ethers';
import { getProvider, getContracts, getStudent, getUniversityAddress } from './chain.js';
import { todo } from './todo.js';

// [완성] 로그인 상태는 이 탭의 메모리에만 둔다. 새로고침하면 사라진다 (개인키를 저장소에 남기지 않기 위해).
let current = null; // { wallet, address, role, name }

export function getSession() {
  return current ? { address: current.address, role: current.role, name: current.name } : null;
}

/** 트랜잭션을 보낼 지갑. 로그인 안 했으면 에러. */
export function getSigner() {
  if (!current) throw new Error('로그인이 필요합니다');
  return current.wallet;
}

export function logout() {
  current = null;
}

/**
 * 주소로 역할을 판단한다.
 * @returns {Promise<{ role: 'univ' | 'student' | null, name: string }>}
 *
 * 힌트: getUniversityAddress() 와 같으면 'univ' (name: '전북대학교'),
 *       getStudent(address) 가 있으면 'student' (name: 학생 이름), 둘 다 아니면 null.
 *       주소 비교는 대소문자가 섞여 있으니 toLowerCase() 로 맞춰서.
 */
export async function detectRole(address) {
  void getStudent; void getUniversityAddress;
  return todo('auth.detectRole');
}

/**
 * 회원가입: 개인키를 비밀번호로 암호화해 체인에 등록한다.
 * @param {{ id: string, privateKey: string, password: string }} input
 * @returns {Promise<{ address: string }>}
 *
 * 순서
 *  1. wallet = new ethers.Wallet(privateKey, getProvider())
 *  2. (학생이면) getStudent(wallet.address) 의 학번이 id 와 같은지 확인
 *  3. keystore = await wallet.encrypt(password)   ※ 데모는 { scrypt: { N: 2 ** 14 } } 로 빠르게 해도 됨
 *  4. getContracts(wallet).account.register(id, keystore) → tx.wait()
 */
export async function signup({ id, privateKey, password }) {
  void ethers; void getProvider; void getContracts;
  return todo('auth.signup');
}

/**
 * 로그인: 체인에서 키스토어를 읽어 비밀번호로 복호화한다.
 * @returns {Promise<{ address, role, name }>}
 *
 * 순서
 *  1. keystore = await getContracts().account.getKeystore(id)  (비어 있으면 '가입되지 않은 아이디')
 *  2. wallet = (await ethers.Wallet.fromEncryptedJson(keystore, password)).connect(getProvider())
 *     → 실패하면 '비밀번호가 틀렸습니다'
 *  3. { role, name } = await detectRole(wallet.address)
 *  4. current = { wallet, address: wallet.address, role, name } 저장 후 getSession() 반환
 */
export async function login({ id, password }) {
  return todo('auth.login');
}
