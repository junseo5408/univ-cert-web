import { LOGO, withBusy, toast } from '../ui.js';
import { checkPassword, isPasswordOk } from '../lib/format.js';

const RULES = [['length', '8자 이상'], ['letter', '영문 포함'], ['digit', '숫자 포함'], ['match', '두 칸 일치']];

export function render(root, { api, go }) {
  root.innerHTML = `
  <div class="auth-wrap">
    <section class="card auth-card narrow">
      <a href="#/login" style="font-size:14px;text-decoration:none">← 로그인으로</a>
      <div class="logo">${LOGO}<b>전북대학교</b><span>블록체인 학력증명</span></div>
      <div>
        <h1 style="margin:0 0 8px;font-size:26px;font-weight:600">회원가입</h1>
        <p class="muted" style="margin:0;font-size:15px;line-height:1.6">학교가 지정해 준 Ganache 계정의 개인키를 내 비밀번호로 암호화해 체인에 저장합니다. 다음부터는 아이디와 비밀번호만으로 로그인해요.</p>
      </div>
      <form id="signup-form" style="display:flex;flex-direction:column;gap:16px" novalidate>
        <label class="field">아이디 (학번)<input name="id" autocomplete="username" required></label>
        <label class="field">Ganache 개인키 (학교에서 받은 것)<input name="privateKey" type="password" autocomplete="off" class="mono" placeholder="0x…" required></label>
        <div class="grid2">
          <label class="field">비밀번호<input name="password" type="password" autocomplete="new-password" required></label>
          <label class="field">비밀번호 확인<input name="password2" type="password" autocomplete="new-password" required></label>
        </div>
        <ul class="checks" id="pw-checks">${RULES.map(([k, t]) => `<li data-k="${k}">✓ ${t}</li>`).join('')}</ul>
        <p class="err" id="signup-err"></p>
        <button class="btn block" type="submit">가입하기</button>
      </form>
      <ul class="muted" style="margin:0;padding-left:18px;font-size:13px;line-height:1.8">
        <li>암호화된 키만 AccountRegistry에 기록돼요 (트랜잭션 1회).</li>
        <li>이미 쓰는 아이디거나 학적의 주소와 다르면 가입이 거절됩니다.</li>
      </ul>
    </section>
  </div>`;

  const form = root.querySelector('#signup-form');
  const err = root.querySelector('#signup-err');
  const checks = root.querySelectorAll('#pw-checks li');

  const refresh = () => {
    const r = checkPassword(form.password.value, form.password2.value);
    checks.forEach((li) => li.classList.toggle('on', r[li.dataset.k]));
    return r;
  };
  form.password.addEventListener('input', refresh);
  form.password2.addEventListener('input', refresh);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.textContent = '';
    const id = form.id.value.trim();
    const privateKey = form.privateKey.value.trim();
    const password = form.password.value;
    if (!id || !privateKey) { err.textContent = '아이디와 개인키를 입력하세요'; return; }
    if (!isPasswordOk(refresh())) { err.textContent = '비밀번호 규칙을 모두 만족해야 해요'; return; }
    const btn = form.querySelector('button[type=submit]');
    const done = await withBusy(btn, '암호화하고 체인에 기록 중…', () => api.signup({ id, privateKey, password }));
    if (!done) return;
    toast('가입 완료! 이제 아이디와 비밀번호로 로그인하세요');
    go('#/login');
  });
}
