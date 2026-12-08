import { esc, withBusy, toast } from '../ui.js';
import { KIND_LABEL, STATUS, STATUS_LABEL, calcGradDate, randomGpa, gpaText, shortAddr } from '../lib/format.js';

export async function render(root, ctx) {
  const { api } = ctx;
  root.innerHTML = '<div class="page"><p class="muted">불러오는 중…</p></div>';
  const [free, students, creds] = await Promise.all([api.listFreeAccounts(), api.listStudents(), api.allCredentials()]);
  const year = new Date().getFullYear();
  let gpa = randomGpa();
  const sortedCreds = [...creds].sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));

  root.innerHTML = `
  <div class="page">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px">
      <div class="page-title"><h1>학적 관리</h1><p>학적을 등록하고 졸업을 처리합니다. 증명서는 학생이 요청하면 컨트랙트가 자동으로 발급해요.</p></div>
      <span class="chip" style="background:#fff;font-size:14px;padding:8px 14px;border-radius:8px">운영 기관 <b style="font-weight:600;color:var(--ink)">전북대학교</b> · 배포 계정</span>
    </div>
    <div class="row">
      <section class="card grow">
        <div><h2>학적 등록</h2><p class="sub">비어 있는 Ganache 계정 하나를 학생 지갑으로 지정합니다. 학생은 그 개인키로 회원가입해요.</p></div>
        <form id="add-form" class="grid2" novalidate>
          <label class="field full">학생 지갑 주소
            <select name="address" class="mono" ${free.length ? '' : 'disabled'}>
              ${free.length ? free.map((a) => `<option value="${esc(a.address)}">Ganache #${a.index} · ${esc(a.address)}</option>`).join('') : '<option>남은 Ganache 계정이 없어요</option>'}
            </select>
          </label>
          <label class="field">학번<input name="studentId" inputmode="numeric" placeholder="예: ${year}11111" required></label>
          <label class="field">이름<input name="name" required></label>
          <label class="field">전공<input name="major" placeholder="예: 소프트웨어공학과" required></label>
          <label class="field">학년<select name="grade">${[1, 2, 3, 4].map((g) => `<option value="${g}">${g}학년</option>`).join('')}</select></label>
          <label class="field">입학일<input name="admitDate" type="date" value="${year}-03-02" required></label>
          <div class="field">졸업 예정일 (자동)<div class="fake"><span id="grad-preview">${calcGradDate(`${year}-03-02`)}</span><small>입학 연도 + 4년, 2월 1일</small></div></div>
          <div class="field">평점평균 (자동)<div class="fake"><span id="gpa-preview">${gpaText(gpa)} / 4.5</span><small>3.3~4.5 무작위</small><button type="button" class="linkbtn" id="reroll" style="margin-left:auto">다시 뽑기</button></div></div>
          <div class="field">상태<div class="fake">재학<small>등록 시 기본값</small></div></div>
          <p class="err full" id="add-err"></p>
          <button class="btn dark" type="submit" style="justify-self:start" ${free.length ? '' : 'disabled'}>학적 등록</button>
        </form>
      </section>
      <section class="card side" style="padding:24px;gap:12px">
        <h2 style="font-size:16px">등록된 학생 <span class="muted" style="font-weight:400;font-size:14px">${students.length}명</span></h2>
        <ul class="student-list">
          ${students.map((s) => `<li>
            <span>${esc(s.name)} <span class="muted" style="font-size:13px">${esc(s.grade)}학년 · ${STATUS_LABEL[s.status]} · ${gpaText(s.gpa)}</span></span>
            ${s.status === STATUS.Enrolled
              ? `<button class="btn ghost sm" data-grad="${esc(s.address)}">졸업 처리</button>`
              : `<span class="muted" style="font-size:13px">${esc(s.gradDate)} 졸업</span>`}
          </li>`).join('') || '<li class="empty">등록된 학생이 없어요</li>'}
        </ul>
      </section>
    </div>
    <section class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <h2>발급 내역</h2><span class="muted" style="font-size:13px">모두 컨트랙트 자동 발급</span>
      </div>
      ${sortedCreds.length ? `<div class="table-wrap"><table>
        <thead><tr><th>증명서 ID</th><th>학생</th><th>종류</th><th>발급일</th><th>상태</th><th></th></tr></thead>
        <tbody>${sortedCreds.map((c) => `<tr>
          <td class="mono">${esc(shortAddr(c.id))}</td><td>${esc(c.snapshot.name)}</td><td>${KIND_LABEL[c.kind]}</td><td>${esc(c.issuedAt)}</td>
          <td><span class="badge ${c.revoked ? 'bad' : 'ok'}">${c.revoked ? '폐기됨' : '유효'}</span></td>
          <td class="right">${c.revoked ? '' : `<button class="btn danger sm" data-revoke="${esc(c.id)}">폐기</button>`}</td></tr>`).join('')}</tbody>
      </table></div>` : '<p class="empty">아직 발급된 증명서가 없어요.</p>'}
    </section>
  </div>`;

  const form = root.querySelector('#add-form');
  const err = root.querySelector('#add-err');
  form.admitDate.addEventListener('input', () => {
    if (form.admitDate.value) root.querySelector('#grad-preview').textContent = calcGradDate(form.admitDate.value);
  });
  root.querySelector('#reroll').addEventListener('click', () => {
    gpa = randomGpa();
    root.querySelector('#gpa-preview').textContent = `${gpaText(gpa)} / 4.5`;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.textContent = '';
    const s = {
      address: form.address.value,
      studentId: form.studentId.value.trim(),
      name: form.name.value.trim(),
      major: form.major.value.trim(),
      grade: Number(form.grade.value),
      admitDate: form.admitDate.value,
      gpa,
    };
    if (!s.studentId || !s.name || !s.major || !s.admitDate) { err.textContent = '모든 칸을 채워 주세요'; return; }
    if (!/^\d{9}$/.test(s.studentId)) { err.textContent = '학번은 숫자 9자리예요'; return; }
    const ok = await withBusy(form.querySelector('button[type=submit]'), '체인에 기록 중…', async () => { await api.addStudent(s); return true; });
    if (!ok) return;
    toast(`${s.name} 학적을 등록했어요`);
    render(root, ctx);
  });

  root.querySelectorAll('[data-grad]').forEach((b) => b.addEventListener('click', async () => {
    const ok = await withBusy(b, '처리 중…', async () => { await api.graduate(b.dataset.grad); return true; });
    if (ok) { toast('졸업 처리했어요'); render(root, ctx); }
  }));

  root.querySelectorAll('[data-revoke]').forEach((b) => b.addEventListener('click', async () => {
    if (!window.confirm('이 증명서를 폐기할까요? 폐기 후에는 검증에서 실패합니다.')) return;
    const ok = await withBusy(b, '폐기 중…', async () => { await api.revoke(b.dataset.revoke); return true; });
    if (ok) { toast('폐기했어요'); render(root, ctx); }
  }));
}
