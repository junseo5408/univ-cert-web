// 화면 공통 도우미: HTML 이스케이프, 토스트, 버튼 로딩 상태, 헤더.

const LOGO = `<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect x="1" y="1" width="26" height="26" rx="7" fill="#16213A"/><path d="M8 14.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export { LOGO };

// 사용자 입력을 HTML에 넣을 때는 반드시 esc() 를 거친다 (XSS 방지).
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

let toastTimer;
export function toast(message, bad = false) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.className = `toast show${bad ? ' bad' : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast'; }, 3200);
}

// 버튼을 누르는 동안 비활성화하고 문구를 바꾼 뒤, 에러는 토스트로 보여준다.
export async function withBusy(button, busyText, task) {
  const original = button.textContent;
  button.disabled = true;
  button.textContent = busyText;
  try {
    return await task();
  } catch (e) {
    console.error(e);
    toast(e.shortMessage || e.reason || e.message, true);
    return undefined;
  } finally {
    button.disabled = false;
    button.textContent = original;
  }
}

const NAV = [
  { hash: '#/student', label: '학생 정보', key: 'student', for: ['student'] },
  { hash: '#/cert', label: '내 증명서', key: 'cert', for: ['student'] },
  { hash: '#/admin', label: '학적 관리', key: 'admin', for: ['univ'] },
  { hash: '#/verify', label: '증명서 검증', key: 'verify', for: ['univ', 'guest'] },
];

export function renderHeader(session, activeKey, onLogout) {
  const el = document.getElementById('app-header');
  if (activeKey === 'login' || activeKey === 'signup') { el.innerHTML = ''; return; }
  const who = session ? session.role : 'guest';
  const nav = NAV.filter((n) => n.for.includes(who))
    .map((n) => `<a href="${n.hash}" class="${n.key === activeKey ? 'on' : ''}" ${n.key === activeKey ? 'aria-current="page"' : ''}>${n.label}</a>`)
    .join('');
  const right = session
    ? `<span class="chip me">${esc(session.name)} · <span class="mono">${esc(session.address.slice(0, 6))}…${esc(session.address.slice(-4))}</span></span><button class="linkbtn" id="logout">로그아웃</button>`
    : `<span class="chip guest">로그인 없이 조회 중</span><a href="#/login" style="font-size:13px">로그인</a>`;
  el.innerHTML = `
    <div class="header"><div class="header-inner">
      <a class="brand" href="#/">${LOGO}<b>전북대학교</b><span>블록체인 학력증명</span></a>
      <nav class="nav" aria-label="페이지">${nav}</nav>
      <div class="chips"><span class="chip">Ganache · 1337</span>${right}</div>
    </div></div>`;
  const btn = document.getElementById('logout');
  if (btn) btn.addEventListener('click', onLogout);
}
