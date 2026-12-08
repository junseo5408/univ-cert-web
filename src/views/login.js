import { CONFIG } from '../config.js';
import { LOGO, esc, withBusy } from '../ui.js';

const DEMO_ACCOUNTS = [
  ['전북대학교', '#0 · 대학(배포자)', 'jbnu'],
  ['외부 계정', '#1 · 위조 시연용', null],
  ['김민지', '#2 · 4학년 재학', '202312345'],
  ['이도윤', '#3 · 4학년 재학', '202354321'],
  ['박서연', '#4 · 졸업', '202198765'],
  ['최하준', '#5 · 2학년 재학', '202534567'],
];

export function render(root, { api, go }) {
  root.innerHTML = `
  <div class="auth-wrap"><div class="auth-row">
    <section class="card auth-card">
      <div class="logo">${LOGO}<b>전북대학교</b><span>블록체인 학력증명</span></div>
      <div>
        <h1 style="margin:0 0 8px;font-size:26px;font-weight:600">로그인</h1>
        <p class="muted" style="margin:0;font-size:15px;line-height:1.6">체인에 저장된 암호화 키를 비밀번호로 풀어 로그인합니다. 비밀번호와 개인키는 어디에도 저장되지 않아요.</p>
      </div>
      <form id="login-form" style="display:flex;flex-direction:column;gap:16px" novalidate>
        <label class="field">아이디 (학번)<input name="id" autocomplete="username" required></label>
        <label class="field">비밀번호<input name="password" type="password" autocomplete="current-password" required></label>
        <p class="err" id="login-err"></p>
        <button class="btn block" type="submit">로그인</button>
      </form>
      <p class="muted" style="margin:0;font-size:13px">키를 푸는 데 1~3초 걸려요. 주소의 역할(대학·학생)에 맞는 화면으로 이동합니다.</p>
      <div class="links"><a href="#/signup">처음이세요? 회원가입</a><a href="#/verify">증명서 검증은 로그인 없이 →</a></div>
    </section>
    <section class="card side">
      <div>
        <h2>데모 계정</h2>
        <p class="sub">배포 스크립트가 미리 가입시켜 둔 계정이에요. 비밀번호는 모두 ${esc(CONFIG.DEMO_PASSWORD)}. 아이디를 누르면 채워집니다.</p>
      </div>
      <ul class="demo-list">
        ${DEMO_ACCOUNTS.map(([name, desc, id]) => `<li><span><b style="font-weight:500">${name}</b> <span class="muted">${desc}</span></span>${id ? `<button type="button" data-id="${id}">${id}</button>` : '<span class="muted" style="font-size:13px">가입 안 함</span>'}</li>`).join('')}
      </ul>
      ${CONFIG.DEMO ? '<p class="notice ok" style="margin:0">지금은 데모 모드예요. 컨트랙트 없이 샘플 데이터로 동작합니다.</p>' : ''}
    </section>
  </div></div>`;

  const form = root.querySelector('#login-form');
  const err = root.querySelector('#login-err');

  root.querySelectorAll('.demo-list button').forEach((b) => b.addEventListener('click', () => {
    form.id.value = b.dataset.id;
    form.password.value = CONFIG.DEMO_PASSWORD;
  }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.textContent = '';
    const id = form.id.value.trim();
    const password = form.password.value;
    if (!id || !password) { err.textContent = '아이디와 비밀번호를 입력하세요'; return; }
    const btn = form.querySelector('button[type=submit]');
    const session = await withBusy(btn, '키 복호화 중…', () => api.login({ id, password }));
    if (!session) return;
    if (!session.role) { api.logout(); err.textContent = '학적이나 대학 권한이 없는 주소입니다'; return; }
    go(session.role === 'univ' ? '#/admin' : '#/student');
  });
}
