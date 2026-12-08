// 블록체인과 무관한 공통 유틸. 화면과 연동 코드 양쪽에서 재사용한다.

export const KIND = { Enrollment: 0, Transcript: 1, Graduation: 2 };
export const KIND_LABEL = ['재학증명서', '성적증명서', '졸업증명서'];

export const STATUS = { Enrolled: 0, Graduated: 1 };
export const STATUS_LABEL = ['재학', '졸업'];

// '2023-03-02' -> 20230302 (컨트랙트에 uint32로 저장하는 형식)
export function toDateNum(dateStr) {
  return Number(dateStr.replaceAll('-', ''));
}

// 20230302 -> '2023-03-02'
export function fromDateNum(num) {
  const s = String(num);
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
}

// 졸업 예정일 규칙: 입학 연도 + 4년의 2월 1일
export function calcGradDate(admitDateStr) {
  const year = Number(admitDateStr.slice(0, 4));
  return `${year + 4}-02-01`;
}

// 컨트랙트와 같은 규칙을 숫자로 (참고용): (입학연도 + 4) * 10000 + 201
export function calcGradDateNum(admitDateNum) {
  return (Math.floor(admitDateNum / 10000) + 4) * 10000 + 201;
}

// 평점 3.30 ~ 4.50 무작위, 컨트랙트에는 ×100 정수로 저장 (예: 382)
export function randomGpa() {
  return 330 + Math.floor(Math.random() * 121);
}

export function gpaText(gpa100) {
  return (Number(gpa100) / 100).toFixed(2);
}

export function shortAddr(addr) {
  if (!addr) return '';
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function todayStr() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// 비밀번호 규칙: 8자 이상, 영문과 숫자 포함
export function checkPassword(pw, pw2) {
  return {
    length: pw.length >= 8,
    letter: /[A-Za-z]/.test(pw),
    digit: /[0-9]/.test(pw),
    match: pw.length > 0 && pw === pw2,
  };
}

export function isPasswordOk(result) {
  return Object.values(result).every(Boolean);
}
