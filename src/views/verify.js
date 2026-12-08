import { esc, withBusy, toast } from '../ui.js';
import { KIND_LABEL, gpaText } from '../lib/format.js';
import { startCamera, scanFile } from '../lib/qr.js';

function resultHtml(result) {
  const { ok, steps, payload } = result;
  const total = 3;
  const rows = [];
  for (let i = 0; i < total; i += 1) {
    const s = steps[i];
    const cls = s ? (s.ok ? 'ok' : 'bad') : 'skip';
    rows.push(`<li class="${cls}"><span class="n">${i + 1}</span><div class="t"><b>${esc(s ? s.title : ['체인에 발급 기록이 있음', '내용이 변조되지 않음', '폐기되지 않음'][i])}</b><small>${esc(s ? s.detail : '앞 단계 실패로 건너뜀')}</small></div><span class="r">${s ? (s.ok ? '통과' : '실패') : '—'}</span></li>`);
  }
  const p = payload || {};
  return `
    <div class="banner ${ok ? 'ok' : 'bad'}"><span class="icon">${ok ? '✓' : '!'}</span>
      <div><b>${ok ? '진본 확인됨' : '검증 실패'}</b><span style="font-size:14px">${ok ? '3개 검증 항목을 모두 통과했습니다. 아래 내용을 실물 증명서와 대조하세요.' : '실패한 단계를 확인하세요. 이 증명서는 믿을 수 없습니다.'}</span></div>
    </div>
    ${payload ? `<div class="compare">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:12px"><b style="font-weight:600">실물 증명서와 대조하세요</b><span class="muted" style="font-size:13px">QR 안의 내용</span></div>
      <dl>
        <div><dt>종류</dt><dd>${KIND_LABEL[p.kind] ?? '-'}</dd></div>
        <div><dt>발급 기관</dt><dd>전북대학교</dd></div>
        <div><dt>성명 · 학번</dt><dd>${esc(p.name)} · ${esc(p.studentId)}</dd></div>
        <div><dt>전공</dt><dd>${esc(p.major)}</dd></div>
        <div><dt>학년 · 평점평균</dt><dd>${esc(p.grade)}학년 · ${p.gpa != null ? gpaText(p.gpa) : '-'} / 4.5</dd></div>
        <div><dt>발급일</dt><dd>${esc(p.issuedAt)}</dd></div>
      </dl></div>` : ''}
    <ol class="steps">${rows.join('')}</ol>
    <p class="muted" style="margin:0;font-size:13px;line-height:1.6">본인 여부는 이 화면이 아니라, 증명서의 성명·학번을 지원자의 신분증과 대조해 확인합니다.</p>`;
}

export function render(root, { api }) {
  root.innerHTML = `
  <div class="page">
    <div class="page-title"><h1>증명서 검증</h1><p>로그인 없이 누구나 쓸 수 있어요. 체인 기록만 읽어서 진위를 확인하므로 가스도 들지 않습니다.</p></div>
    <div class="row">
      <section class="card side">
        <h2>증명서 QR 스캔</h2>
        <div id="scanner" class="scanner">카메라를 켜거나 QR 이미지를 올려 주세요</div>
        <div class="btn-row">
          <button class="btn" id="cam-btn">카메라로 스캔</button>
          <label class="btn ghost" style="display:flex;align-items:center;justify-content:center;cursor:pointer">QR 이미지 올리기<input type="file" id="file" accept="image/*" class="sr-only"></label>
        </div>
        <details>
          <summary style="cursor:pointer;font-size:14px;color:var(--ink-2)">QR 내용 붙여넣기 (테스트용)</summary>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
            <textarea id="qr-text" class="qr-text" placeholder="JBNU-CERT:{...}"></textarea>
            <button class="btn ghost" id="paste-btn">이 내용으로 검증</button>
          </div>
        </details>
      </section>
      <section class="card grow" id="result" aria-live="polite">
        <p class="empty" style="margin:0">QR을 스캔하면 여기에 결과가 나와요.</p>
      </section>
    </div>
  </div>`;

  const resultEl = root.querySelector('#result');
  let stopCamera = null;

  async function verify(text, button) {
    const run = async () => {
      resultEl.innerHTML = '<p class="muted" style="margin:0">체인 기록과 대조하는 중…</p>';
      const r = await api.verifyQr(text);
      resultEl.innerHTML = resultHtml(r);
      return true;
    };
    const ok = button ? await withBusy(button, '검증 중…', run) : await run().catch((e) => { toast(e.message, true); });
    if (!ok) resultEl.innerHTML = '<p class="notice bad" style="margin:0">QR을 읽지 못했거나 검증 중 오류가 났어요.</p>';
  }

  root.querySelector('#cam-btn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (stopCamera) { await stopCamera(); stopCamera = null; btn.textContent = '카메라로 스캔'; return; }
    try {
      root.querySelector('#scanner').textContent = '';
      stopCamera = await startCamera('scanner', (text) => {
        stopCamera = null; btn.textContent = '카메라로 스캔';
        verify(text);
      });
      btn.textContent = '카메라 끄기';
    } catch (err) {
      console.error(err);
      toast('카메라를 열 수 없어요. QR 이미지 올리기를 써 보세요', true);
    }
  });

  root.querySelector('#file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await scanFile('scanner', file);
      verify(text);
    } catch {
      toast('이미지에서 QR을 찾지 못했어요', true);
    }
    e.target.value = '';
  });

  root.querySelector('#paste-btn').addEventListener('click', (e) => {
    const text = root.querySelector('#qr-text').value.trim();
    if (!text) { toast('QR 내용을 붙여 넣으세요', true); return; }
    verify(text, e.currentTarget);
  });

  // 화면을 떠날 때 카메라 끄기
  return () => { if (stopCamera) stopCamera(); };
}
