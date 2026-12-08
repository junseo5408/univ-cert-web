// 증명서(VC) 데이터: QR에 담을 내용, 해시 계산, 검증.
// 해시 계산은 컨트랙트와 "같은 순서·같은 타입"이어야 검증에서 값이 맞는다.

import { ethers } from 'ethers';
import { getCredential } from './chain.js';
import { todo } from './todo.js';

const QR_PREFIX = 'JBNU-CERT:';

/**
 * [완성] 증명서 → QR에 넣을 내용. 화면에 보여줄 값과 해시 재계산에 필요한 값을 모두 담는다.
 */
export function buildPayload(credential) {
  return {
    v: 1,
    id: credential.id,
    holder: credential.holder,
    kind: credential.kind,
    issuedAt: credential.issuedAt,
    ...credential.snapshot,
  };
}

// [완성] QR 문자열 ↔ 객체
export function encodeQr(payload) {
  return QR_PREFIX + JSON.stringify(payload);
}

export function decodeQr(text) {
  if (!text || !text.startsWith(QR_PREFIX)) throw new Error('이 시스템에서 만든 증명서 QR이 아닙니다');
  return JSON.parse(text.slice(QR_PREFIX.length));
}

/**
 * 증명서 내용의 해시. 컨트랙트 issue() 안의 keccak256(abi.encode(...)) 와 똑같이 계산해야 한다.
 * @returns {string} bytes32 hex
 *
 * 힌트: ethers.AbiCoder.defaultAbiCoder().encode([타입들], [값들]) → ethers.keccak256(...)
 *       타입 예: ['uint8','address','string','string','string','uint8','uint16','uint32','uint32','uint8','uint32']
 *       값 예:   [kind, holder, studentId, name, major, grade, gpa, admitDate숫자, gradDate숫자, status, issuedAt숫자]
 *       날짜는 format.js 의 toDateNum 으로 숫자 변환. 순서가 하나라도 다르면 해시가 달라진다!
 */
export function computeHash(payload) {
  void ethers;
  return todo('vc.computeHash');
}

/**
 * QR 문자열을 검증한다 (로그인 불필요).
 * @returns {Promise<{ ok: boolean, payload: object|null, steps: Array<{ title, detail, ok }> }>}
 *
 * 단계 (실패하면 그 뒤 단계는 건너뛴다)
 *  1. 체인에 발급 기록이 있는가   → getCredential(payload.id) 가 null 이 아님
 *  2. 내용이 변조되지 않았는가   → computeHash(payload) === 기록된 hash
 *  3. 폐기되지 않았는가          → !credential.revoked
 *
 * 화면은 steps 배열을 그대로 그린다. 예: { title: '체인에 발급 기록이 있음', detail: '...', ok: true }
 */
export async function verifyQr(text) {
  void getCredential;
  return todo('vc.verifyQr');
}
