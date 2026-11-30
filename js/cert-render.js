/* ============================================================
   js/cert-render.js — ตัวประกอบวุฒิบัตร (ใช้ร่วมกันระหว่าง certificate.html
   ของแอดมิน และ exam-student.html ของผู้เข้าอบรม)
   ------------------------------------------------------------
   วุฒิบัตร = HTML ขนาดคงที่ 1123 x 793 px (A4 แนวนอน @96dpi)
   ทุกบล็อกวางด้วยพิกัด % (ศูนย์กลางบล็อก) จึงขยาย/ย่อด้วย transform ได้โดยไม่เพี้ยน
   ไม่มีการเก็บไฟล์รายคน — ประกอบสดจากข้อมูลที่ cert_get() คืนมา
   ============================================================ */
(function () {
  const W = 1123, H = 793;

  /* ===== รูปเริ่มต้น (hardcode) — แก้ URL ตรงนี้ได้เลยเมื่อต้องการเปลี่ยน =====
     ถ้าในหน้า certificate.html (แท็บออกแบบ/ตั้งค่า) มีการกรอก URL ไว้ จะใช้ค่าที่กรอกก่อน
     ถ้าช่องนั้นว่าง จะใช้ค่าเริ่มต้นด้านล่างนี้ (ลายเซ็นปล่อยว่างไว้ก่อน ใส่ URL ได้ที่นี่เมื่อพร้อม) */
  const ASSET_DEFAULTS = {
    bg_url:   'https://res.cloudinary.com/daytjjgll/image/upload/v1795876179/gfr1/2570/abzpdnroispp5hjqkm5c.png',
    logo_url: 'https://res.cloudinary.com/daytjjgll/image/upload/v1795876181/gfr1/2570/zkwn19fegnbqh6rqnjzt.png',
    sign_url: 'https://res.cloudinary.com/daytjjgll/image/upload/v1796010333/ypk7c3gplsfpmpwy4zpt.png',
  };

  /* บล็อกเริ่มต้น (ตามภาพตัวอย่าง) — แก้ได้ในหน้า certificate.html แล้วบันทึกลง cert_settings.layout
     type 'text': text/size(px บนฐาน 1123)/color/weight/font/align/x/y/w
     type 'img'  : src = 'logo' | 'sign', h = ความสูง % ของใบ
     ตัวแปรในข้อความ: {name} {course} {batch} {course_batch} {dates} {given} {cert_no} */
  const DEFAULT_LAYOUT = [
    { id: 'cert_no',  type: 'text', label: 'เลขที่',            text: 'เลขที่ {cert_no}', x: 80, y: 10,   w: 30, size: 20, color: '#1a4a8a', weight: 400, font: 'Prompt', align: 'right' },
    { id: 'logo',     type: 'img',  label: 'โลโก้',             src: 'logo', x: 50, y: 18, h: 26 },
    { id: 'org',      type: 'text', label: 'หัวเรื่อง',          text: 'การประปาส่วนภูมิภาค', x: 50, y: 29.5, w: 90, size: 54, color: '#123f7d', weight: 700, font: 'Prompt', align: 'center' },
    { id: 'intro',    type: 'text', label: 'ข้อความนำ',         text: 'มอบวุฒิบัตรฉบับนี้ไว้เพื่อแสดงว่า', x: 50, y: 36.5, w: 90, size: 24, color: '#111111', weight: 600, font: 'Prompt', align: 'center' },
    { id: 'name',     type: 'text', label: 'ชื่อ-นามสกุล',       text: '{name}', x: 50, y: 43.5, w: 90, size: 50, color: '#123f7d', weight: 700, font: 'Prompt', align: 'center' },
    { id: 'passed',   type: 'text', label: 'ข้อความก่อนชื่อหลักสูตร', text: 'ได้ผ่านการฝึกอบรมหลักสูตร', x: 50, y: 51, w: 90, size: 24, color: '#111111', weight: 600, font: 'Prompt', align: 'center' },
    { id: 'course',   type: 'text', label: 'ชื่อหลักสูตร + รุ่น', text: '{course_batch}', x: 50, y: 57.5, w: 88, size: 34, color: '#123f7d', weight: 700, font: 'Prompt', align: 'center' },
    { id: 'dates',    type: 'text', label: 'ระหว่างวันที่',      text: 'ระหว่างวันที่ {dates}', x: 50, y: 65, w: 90, size: 22, color: '#111111', weight: 600, font: 'Prompt', align: 'center' },
    { id: 'organizer',type: 'text', label: 'จัดโดย',            text: 'จัดโดย ฝ่ายพัฒนาทรัพยากรบุคคลและนวัตกรรม (กองฝึกอบรมภูมิภาค 1)', x: 50, y: 69.8, w: 92, size: 22, color: '#111111', weight: 600, font: 'Prompt', align: 'center' },
    { id: 'given',    type: 'text', label: 'ให้ไว้ ณ วันที่',     text: 'ให้ไว้ ณ วันที่ {given}', x: 50, y: 74.6, w: 90, size: 22, color: '#111111', weight: 600, font: 'Prompt', align: 'center' },
    { id: 'sign',     type: 'img',  label: 'ลายเซ็น',           src: 'sign', x: 50, y: 83, h: 11 },
    { id: 'signer',   type: 'text', label: 'ชื่อผู้ว่าการ',       text: '(นายจักรพงษ์ คำจันทร์)', x: 50, y: 89.6, w: 60, size: 20, color: '#111111', weight: 600, font: 'Prompt', align: 'center' },
    { id: 'signerPos',type: 'text', label: 'ตำแหน่ง',           text: 'ผู้ว่าการการประปาส่วนภูมิภาค', x: 50, y: 93.3, w: 60, size: 20, color: '#111111', weight: 600, font: 'Prompt', align: 'center' },
  ];

  const FONTS = ['Prompt', 'Sarabun', 'Kanit', 'Mitr', 'Pridi'];
  const FONT_LINK = 'https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&family=Sarabun:wght@300;400;500;600;700&family=Kanit:wght@300;400;500;600;700&family=Mitr:wght@300;400;500;600;700&family=Pridi:wght@300;400;500;600;700&display=swap';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* เอา layout ที่บันทึกไว้มารวมกับค่าเริ่มต้น (กันกรณีเพิ่มบล็อกใหม่ในอนาคตแล้วของเก่าไม่มี) */
  function mergeLayout(saved) {
    const arr = Array.isArray(saved) ? saved : [];
    return DEFAULT_LAYOUT.map(d => Object.assign({}, d, arr.find(b => b && b.id === d.id) || {}));
  }

  function fill(text, d) {
    const batch = d.batch ? String(d.batch).trim() : '';
    const map = {
      name: d.name, course: d.course, batch,
      course_batch: (d.course || '') + (batch ? ' รุ่นที่ ' + batch : ''),
      dates: d.dates, given: d.given, cert_no: d.cert_no,
    };
    return String(text || '').replace(/\{(\w+)\}/g, (m, k) => (k in map ? (map[k] == null ? '' : map[k]) : m));
  }

  /* คืน HTML ของวุฒิบัตรหนึ่งใบ (กล่อง .cert ขนาด 1123x793) */
  function certHTML(d, opts) {
    opts = opts || {};
    d = Object.assign({}, d, {
      bg_url: d.bg_url || ASSET_DEFAULTS.bg_url, logo_url: d.logo_url || ASSET_DEFAULTS.logo_url, sign_url: d.sign_url || ASSET_DEFAULTS.sign_url });
    const layout = mergeLayout(d.layout);
    const sel = opts.selectedId || '';
    let h = `<div class="cert" style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#fff;">`;
    if (d.bg_url) h += `<img src="${esc(d.bg_url)}" crossorigin="anonymous" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;" alt="">`;
    layout.forEach(b => {
      const ring = sel === b.id ? 'outline:2px dashed #e8a020;outline-offset:3px;' : '';
      const data = opts.editable ? ` data-bid="${esc(b.id)}"` : '';
      if (b.type === 'img') {
        const src = b.src === 'sign' ? d.sign_url : d.logo_url;
        if (!src) {
          if (opts.editable) h += `<div${data} style="position:absolute;left:${b.x}%;top:${b.y}%;transform:translate(-50%,-50%);padding:6px 12px;border:1px dashed #999;color:#999;font:14px Prompt,sans-serif;cursor:pointer;${ring}">[${esc(b.label)} — ยังไม่มีรูป]</div>`;
          return;
        }
        h += `<img${data} src="${esc(src)}" crossorigin="anonymous" style="position:absolute;left:${b.x}%;top:${b.y}%;height:${b.h}%;width:auto;transform:translate(-50%,-50%);${opts.editable ? 'cursor:pointer;' : ''}${ring}" alt="">`;
        return;
      }
      const txt = fill(b.text, d);
      if (!txt.trim() && !opts.editable) return;
      const align = b.align || 'center';
      const w = b.w || 90;
      /* ตำแหน่งแนวนอน: center = กึ่งกลางที่ x, right = ขอบขวาอยู่ที่ x+w/2 ... ใช้กล่องกว้าง w% วางกึ่งกลางที่ x เสมอ แล้วจัด text-align */
      h += `<div${data} style="position:absolute;left:${b.x}%;top:${b.y}%;width:${w}%;transform:translate(-50%,-50%);text-align:${align};` +
        `font-family:'${esc(b.font || 'Prompt')}',sans-serif;font-size:${b.size || 24}px;font-weight:${b.weight || 400};color:${esc(b.color || '#111')};` +
        `line-height:1.25;white-space:pre-wrap;${opts.editable ? 'cursor:pointer;' : ''}${ring}">${esc(txt) || '&nbsp;'}</div>`;
    });
    return h + '</div>';
  }

  /* ย่อ/ขยายให้พอดีความกว้างของกล่องแม่ (เรียกซ้ำเมื่อ resize) */
  function fitCert(wrapEl) {
    const cert = wrapEl && wrapEl.querySelector('.cert');
    if (!cert) return;
    const avail = wrapEl.clientWidth || W;
    const s = Math.min(1, avail / W);
    cert.style.transformOrigin = 'top left';
    cert.style.transform = `scale(${s})`;
    wrapEl.style.height = Math.round(H * s) + 'px';
  }

  window.CertRender = { ASSET_DEFAULTS, W, H, DEFAULT_LAYOUT, FONTS, FONT_LINK, mergeLayout, fill, certHTML, fitCert, esc };
})();
