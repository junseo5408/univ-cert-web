import { esc, toast } from '../ui.js';
import { KIND, KIND_LABEL, STATUS, gpaText } from '../lib/format.js';
import { drawQr, downloadCanvas } from '../lib/qr.js';

function koreanDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

// 증명서 종류마다 다른 항목과 문구
function body(kind, p) {
  const common = [['성명', p.name], ['학번', p.studentId], ['소속', `전북대학교 ${p.major}`], ['입학일', p.admitDate]];
  if (kind === KIND.Enrollment) {
    return { fields: [...common, ['학년', `${p.grade}학년`], ['학적 상태', '재학']], statement: '위 사람은 본교에 재학 중임을 증명합니다.' };
  }
  if (kind === KIND.Transcript) {
    return { fields: [...common, ['학년', `${p.grade}학년`], ['평점평균', `${gpaText(p.gpa)} / 4.5`]], statement: '위 사람의 학업 성적이 위와 같음을 증명합니다.' };
  }
  return { fields: [...common, ['졸업일', p.gradDate], ['학적 상태', p.status === STATUS.Graduated ? '졸업' : '재학']], statement: '위 사람은 본교를 졸업하였음을 증명합니다.' };
}

export async function render(root, { api, params, go }) {
  root.innerHTML = '<div class="page"><p class="muted">불러오는 중…</p></div>';
  const list = (await api.myCredentials()).sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
  if (!list.length) {
    root.innerHTML = '<div class="page"><div class="page-title"><h1>내 증명서</h1></div><p class="empty">아직 발급받은 증명서가 없어요. <a href="#/student">학생 정보</a>에서 발급받으세요.</p></div>';
    return;
  }
  const id = params[0] || list[0].id;
  if (!params[0]) { go(`#/cert/${id}`, true); return; }
  const { credential: c, payload: p, qrText } = await api.getCertificate(id);
  const { fields, statement } = body(c.kind, p);

  root.innerHTML = `
  <div class="page">
    <div class="no-print" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px">
      <div class="page-title"><h1>내 증명서</h1><p>출력하거나 파일로 보내면 기업이 QR로 진위를 확인합니다.</p></div>
      <div class="pills">${list.map((x) => `<a class="pill ${x.id === id ? 'on' : ''}" href="#/cert/${esc(x.id)}">${KIND_LABEL[x.kind]} · ${esc(x.issuedAt.slice(5))}</a>`).join('')}</div>
    </div>
    <div class="row">
      <article class="doc grow">
        <span class="doc-ribbon">과제 시연용 데모 문서 · 실제 증명서가 아니며 법적 효력이 없습니다</span>
        ${c.revoked ? '<span class="revoked-stamp">폐기됨</span>' : ''}
        <div>
          <div class="doc-no">CERTIFICATE NO. ${esc(c.id.slice(0, 6))}…${esc(c.id.slice(-4))}</div>
          <h2 class="doc-title">${KIND_LABEL[c.kind]}</h2>
        </div>
        <dl class="doc-fields">${fields.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <p class="doc-statement">${statement}<br>${koreanDate(c.issuedAt)}</p>
        <div class="doc-foot">
          <div class="doc-qr"><canvas id="qr" aria-label="증명서 진위 확인 QR"></canvas><p>증명서 검증 화면에서 이 QR을 스캔하면 체인 기록으로 진위를 확인할 수 있습니다.</p></div>
          <div class="doc-issuer"><small>발급 시스템</small><b>전북대학교 블록체인 학력증명 (데모)</b><small class="mono" style="margin-top:4px">체인 발급 기록 · 컨트랙트 자동 발급</small></div>
        </div>
      </article>
      <aside class="side no-print" style="display:flex;flex-direction:column;gap:12px">
        <section class="card" style="padding:20px;gap:10px">
          <button class="btn ghost" id="print-btn">인쇄 / PDF로 저장</button>
          <button class="btn ghost" id="qr-btn">QR 이미지 저장</button>
          <button class="btn ghost" id="copy-btn">QR 내용 복사 (테스트용)</button>
        </section>
      </aside>
    </div>
  </div>`;

  const canvas = root.querySelector('#qr');
  await drawQr(canvas, qrText);
  root.querySelector('#print-btn').addEventListener('click', () => window.print());
  root.querySelector('#qr-btn').addEventListener('click', () => downloadCanvas(canvas, `certificate-${c.id.slice(2, 10)}.png`));
  root.querySelector('#copy-btn').addEventListener('click', async () => {
    await navigator.clipboard.writeText(qrText);
    toast('복사했어요. 검증 화면의 "QR 내용 붙여넣기"에 넣어 보세요');
  });
}
