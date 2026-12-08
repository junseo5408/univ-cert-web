import { esc, withBusy, toast } from '../ui.js';
import { KIND, KIND_LABEL, STATUS, STATUS_LABEL, gpaText } from '../lib/format.js';

export async function render(root, { api, go }) {
  root.innerHTML = '<div class="page"><p class="muted">불러오는 중…</p></div>';
  const [s, creds] = await Promise.all([api.getMyProfile(), api.myCredentials()]);
  if (!s) { root.innerHTML = '<div class="page"><p class="notice bad">학적 정보를 찾을 수 없습니다.</p></div>'; return; }

  const enrolled = s.status === STATUS.Enrolled;
  const canIssue = { [KIND.Enrollment]: enrolled, [KIND.Transcript]: true, [KIND.Graduation]: !enrolled };
  const firstKind = enrolled ? KIND.Enrollment : KIND.Transcript;
  const sorted = [...creds].sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));

  root.innerHTML = `
  <div class="page">
    <div class="page-title"><h1>학생 정보</h1><p>학교가 StudentRegistry에 등록한 학적입니다. 수정은 학교만 할 수 있어요.</p></div>
    <div class="row">
      <section class="card side">
        <div class="profile-head">
          <span class="avatar">${esc(s.name.slice(0, 1))}</span>
          <div class="who"><b>${esc(s.name)}</b><span class="mono muted" style="font-size:14px">${esc(s.studentId)}</span></div>
          <span class="badge ${enrolled ? 'ok' : 'warn'}">${STATUS_LABEL[s.status]}${enrolled ? ' 중' : ''}</span>
        </div>
        <dl class="info">
          <dt>소속</dt><dd>전북대학교</dd>
          <dt>전공</dt><dd>${esc(s.major)}</dd>
          <dt>학년</dt><dd>${esc(s.grade)}학년</dd>
          <dt>평점평균</dt><dd>${gpaText(s.gpa)} / 4.5</dd>
          <dt>입학일</dt><dd>${esc(s.admitDate)}</dd>
          <dt>${enrolled ? '졸업 예정일' : '졸업일'}</dt><dd>${esc(s.gradDate)}</dd>
          <dt>지갑 주소</dt><dd class="mono" style="font-size:13px">${esc(s.address)}</dd>
        </dl>
      </section>
      <section class="card grow">
        <div><h2>증명서 발급</h2><p class="sub">컨트랙트가 학적을 확인해 바로 발급합니다.</p></div>
        <fieldset class="kinds">
          <legend class="sr-only">증명서 종류</legend>
          ${[KIND.Enrollment, KIND.Transcript, KIND.Graduation].map((k) => `
            <label class="kind"><input type="radio" name="kind" value="${k}" ${k === firstKind ? 'checked' : ''} ${canIssue[k] ? '' : 'disabled'}>${KIND_LABEL[k]}</label>`).join('')}
        </fieldset>
        <button class="btn" id="issue-btn" style="align-self:flex-start">${KIND_LABEL[firstKind]} 발급받기</button>
      </section>
    </div>
    <section class="card">
      <h2>발급 내역</h2>
      ${sorted.length ? `<div class="table-wrap"><table>
        <thead><tr><th>발급일</th><th>종류</th><th>상태</th><th></th></tr></thead>
        <tbody>${sorted.map((c) => `<tr>
          <td>${esc(c.issuedAt)}</td><td>${KIND_LABEL[c.kind]}</td>
          <td><span class="badge ${c.revoked ? 'bad' : 'ok'}">${c.revoked ? '폐기됨' : '유효'}</span></td>
          <td class="right"><a href="#/cert/${esc(c.id)}">증명서 보기</a></td></tr>`).join('')}</tbody>
      </table></div>` : '<p class="empty">아직 발급받은 증명서가 없어요.</p>'}
    </section>
  </div>`;

  const btn = root.querySelector('#issue-btn');
  const selected = () => Number(root.querySelector('input[name=kind]:checked').value);
  root.querySelectorAll('input[name=kind]').forEach((r) => r.addEventListener('change', () => {
    btn.textContent = `${KIND_LABEL[selected()]} 발급받기`;
  }));
  btn.addEventListener('click', async () => {
    const kind = selected();
    const id = await withBusy(btn, '체인에 기록 중…', () => api.issue(kind));
    if (!id) return;
    toast(`${KIND_LABEL[kind]}가 발급됐어요`);
    go(`#/cert/${id}`);
  });
}
