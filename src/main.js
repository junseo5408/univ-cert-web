// 한 페이지 앱(SPA) 라우터. 주소의 #/... 부분만 바꿔서 화면을 갈아 끼운다.
// 페이지를 새로 불러오지 않으므로 로그인한 지갑(메모리)이 유지된다.

import { CONFIG } from './config.js';
import { realApi } from './lib/api.js';
import { demoApi } from './lib/demo.js';
import { renderHeader, toast } from './ui.js';
import * as loginView from './views/login.js';
import * as signupView from './views/signup.js';
import * as studentView from './views/student.js';
import * as certView from './views/cert.js';
import * as adminView from './views/admin.js';
import * as verifyView from './views/verify.js';

const api = CONFIG.DEMO ? demoApi : realApi;

// 경로 → 화면, 필요한 역할 (null 이면 누구나)
const ROUTES = {
  login: { view: loginView, role: null },
  signup: { view: signupView, role: null },
  student: { view: studentView, role: 'student' },
  cert: { view: certView, role: 'student', nav: 'cert' },
  admin: { view: adminView, role: 'univ' },
  verify: { view: verifyView, role: null },
};

const root = document.getElementById('view');
let cleanup = null;

function go(hash, replace = false) {
  if (replace) history.replaceState(null, '', hash);
  else location.hash = hash;
  if (replace) route();
}

function home(session) {
  if (!session) return '#/login';
  return session.role === 'univ' ? '#/admin' : '#/student';
}

async function route() {
  const [name, ...params] = location.hash.replace(/^#\/?/, '').split('/');
  const session = api.session();

  const r = ROUTES[name];
  if (!r) { go(home(session), true); return; }
  if (r.role && (!session || session.role !== r.role)) {
    if (session) toast('이 화면에 접근할 권한이 없어요', true);
    go(home(session), true);
    return;
  }

  if (typeof cleanup === 'function') cleanup();
  cleanup = null;

  renderHeader(session, r.nav || name, () => { api.logout(); go('#/login'); });
  window.scrollTo(0, 0);
  try {
    cleanup = await r.view.render(root, { api, go, params });
  } catch (e) {
    console.error(e);
    root.innerHTML = `<div class="page"><p class="notice bad">${e.message.startsWith('[TODO]') ? '아직 구현되지 않은 기능이에요: ' : '오류: '}${e.message.replace(/[<>&]/g, '')}</p></div>`;
  }
}

window.addEventListener('hashchange', route);
route();
