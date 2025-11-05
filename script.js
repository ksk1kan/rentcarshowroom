
(() => {
  const PHONE='905362271000'; const ADMIN_PASS='flovers'; const STORE='cars_flat_store';
  const $ = (id)=>document.getElementById(id);

  const I18N={
    tr:{doors:'Kapı',seats:'Kişi',fuel_gasoline:'Benzin',fuel_diesel:'Dizel',fuel_hybrid:'Hibrit',fuel_electric:'Elektrik',gear_manual:'Manuel',gear_auto:'Otomatik',info:'Bilgi Al',l_small:'Küçük Valiz',l_med:'Orta Valiz',l_big:'Büyük Valiz',msg:(b,m,f,g)=>`${b} ${m} ${f} ${g} hakkında bilgi alabilir miyim?`},
    en:{doors:'Doors',seats:'Seats',fuel_gasoline:'Gasoline',fuel_diesel:'Diesel',fuel_hybrid:'Hybrid',fuel_electric:'Electric',gear_manual:'Manual',gear_auto:'Automatic',info:'Get Info',l_small:'Small luggage',l_med:'Medium luggage',l_big:'Large luggage',msg:(b,m,f,g)=>`Could I get information about ${b} ${m} ${f} ${g}?`},
    de:{doors:'Türen',seats:'Sitze',fuel_gasoline:'Benzin',fuel_diesel:'Diesel',fuel_hybrid:'Hybrid',fuel_electric:'Elektrisch',gear_manual:'Schaltgetriebe',gear_auto:'Automatik',info:'Info',l_small:'Kleiner Koffer',l_med:'Mittelgroßer Koffer',l_big:'Großer Koffer',msg:(b,m,f,g)=>`Kann ich Informationen zu ${b} ${m} ${f} ${g} bekommen?`},
    ru:{doors:'Двери',seats:'Места',fuel_gasoline:'Бензин',fuel_diesel:'Дизель',fuel_hybrid:'Гибрид',fuel_electric:'Электро',gear_manual:'Механика',gear_auto:'Автомат',info:'Инфо',l_small:'Мал. чемодан',l_med:'Средн. чемодан',l_big:'Больш. чемодан',msg:(b,m,f,g)=>`Можно получить информацию о ${b} ${m} ${f} ${g}?`},
    ar:{doors:'الأبواب',seats:'المقاعد',fuel_gasoline:'بنزين',fuel_diesel:'ديزل',fuel_hybrid:'هجين',fuel_electric:'كهرباء',gear_manual:'عادي',gear_auto:'أوتوماتيك',info:'اطلب معلومات',l_small:'حقائب صغيرة',l_med:'حقائب متوسطة',l_big:'حقائب كبيرة',msg:(b,m,f,g)=>`هل يمكنني الحصول على معلومات عن ${b} ${m} ${f} ${g}؟`}
  };
  const lang = ()=>localStorage.getItem('lang')||'tr';
  const t = (k)=> (I18N[lang()]&&I18N[lang()][k]) || (I18N.en[k]||k);
  const fl = (v)=> ({gasoline:t('fuel_gasoline'),diesel:t('fuel_diesel'),hybrid:t('fuel_hybrid'),electric:t('fuel_electric')})[v]||v;
  const gl = (v)=> ({manual:t('gear_manual'),automatic:t('gear_auto')})[v]||v;
  const buildMsg = (c)=> I18N[lang()].msg(c.brand,c.model,fl(c.fuel),gl(c.gearbox));

  function sanitize(list){
    return (list || []).map(c => {
      const gear = (c.gearbox || c.gear || '').toString().toLowerCase();
      const fuel = (c.fuel || '').toString().toLowerCase();
      const gearNorm = /auto|otomatik/.test(gear) ? 'automatic' : 'manual';
      const fuelNorm = /dizel|diesel/.test(fuel) ? 'diesel'
                      : /benzin|gas|gasoline/.test(fuel) ? 'gasoline'
                      : /hybrid/.test(fuel) ? 'hybrid'
                      : /electric/.test(fuel) ? 'electric' : 'gasoline';
      return {
        id: c.id || crypto.randomUUID(),
        brand: c.brand || '',
        model: c.model || '',
        color: c.color || '',
        doors: Number(c.doors || 4),
        seats: Number(c.seats || 5),
        fuel: fuelNorm,
        gearbox: gearNorm,
        luggage_small: Number(c.luggage_small || 0),
        luggage_medium: Number(c.luggage_medium || 0),
        luggage_large: Number(c.luggage_large || 0),
        hero: c.hero || '',
        gallery: Array.isArray(c.gallery) ? c.gallery.slice(0,3) : []
      };
    });
  }

  async function loadCars(){
    // 1) Try network JSON
    try{
      const res = await fetch('cars-export.json', {cache:'no-store'});
      if(res.ok){
        const data = await res.json();
        if(Array.isArray(data) && data.length>0){
          const cars = sanitize(data);
          localStorage.setItem(STORE, JSON.stringify(cars));
          return cars;
        }
      }
    }catch{}
    // 2) LocalStorage
    try{
      const fromStore = JSON.parse(localStorage.getItem(STORE) || 'null');
      if(Array.isArray(fromStore) && fromStore.length>0){
        return sanitize(fromStore);
      }
    }catch{}
    // 3) Embedded fallback
    try{
      const embedded = JSON.parse(document.getElementById('__CARS__').textContent || '[]');
      const cars = sanitize(embedded);
      localStorage.setItem(STORE, JSON.stringify(cars));
      return cars;
    }catch{}
    return [];
  }

  const specLine = (c)=> `${c.seats} ${t('seats')} • ${c.doors} ${t('doors')} • ${fl(c.fuel)} • ${gl(c.gearbox)}`;
  const luggageLine = (c)=> `${t('l_small')}: ${c.luggage_small||0} • ${t('l_med')}: ${c.luggage_medium||0} • ${t('l_big')}: ${c.luggage_large||0}`;

  function bindGrid(cars){
    const wrap = $('carGrid'); if(!wrap) return;
    wrap.innerHTML = cars.map((c,i)=>`
      <div class="card" data-i="${i}">
        <img src="${c.hero}" alt="${c.brand} ${c.model}">
        <div class="card-info">
          <h3>${c.brand} ${c.model}</h3>
          <div class="specline">${specLine(c)}</div>
          <div class="specline">${luggageLine(c)}</div>
          <button class="btn primary" data-wa="${i}">${t('info')}</button>
        </div>
      </div>`).join('');
    wrap.querySelectorAll('[data-wa]').forEach(btn=>btn.addEventListener('click',e=>{
      e.stopPropagation();
      const c = cars[+btn.getAttribute('data-wa')];
      window.open('https://wa.me/905362271000?text='+encodeURIComponent(buildMsg(c)),'_blank');
    }));
    wrap.querySelectorAll('.card').forEach(el=>el.addEventListener('click',e=>{
      if(e.target.closest('[data-wa]')) return;
      openModal(cars, +el.getAttribute('data-i'));
    }));
  }

  // Modal
  let ci=0, gi=0;
  const imgsFor = (cars,i)=>{ const c=cars[i]; return [c.hero, ...(c.gallery||[])]; };
  function openModal(cars,i){ ci=i; gi=0; updateModal(cars); $('modal').classList.remove('hidden'); }
  function closeModal(){ $('modal').classList.add('hidden'); }
  function updateModal(cars){
    const c = cars[ci]; const imgs = imgsFor(cars,ci);
    $('mTitle').textContent = c.brand+' '+c.model;
    $('mImg').src = imgs[gi];
    $('mSpecs').innerHTML = `<div>${specLine(c)}</div><div>${luggageLine(c)}</div>`;
    $('mWa').href = 'https://wa.me/905362271000?text='+encodeURIComponent(buildMsg(c));
    const tmb = $('mThumbs');
    tmb.innerHTML = imgs.slice(1).map((src,idx)=>`<img src="${src}" class="${idx+1===gi?'active':''}" data-i="${idx+1}">`).join('');
    tmb.querySelectorAll('img').forEach(img=>img.addEventListener('click',()=>{ gi=+img.getAttribute('data-i'); updateModal(cars); }));
    $('mPrev').onclick = ()=>{ const L=imgs.length; gi=(gi-1+L)%L; updateModal(cars); };
    $('mNext').onclick = ()=>{ const L=imgs.length; gi=(gi+1)%L; updateModal(cars); };
    $('modalClose').onclick = closeModal; $('mBg').onclick = closeModal;
  }

  // Lang/Theme
  const sel=$('langSelect'); sel.value = lang();
  sel.addEventListener('change',()=>{ localStorage.setItem('lang', sel.value); location.reload(); });
  const tt=$('themeToggle');
  tt.addEventListener('click',()=>{ const isLight=document.documentElement.classList.toggle('light'); localStorage.setItem('theme', isLight?'light':'dark'); $('themeLabel').textContent=isLight?'🌙':'☀️'; });
  if(localStorage.getItem('theme')==='light'){ document.documentElement.classList.add('light'); $('themeLabel').textContent='🌙'; }

  // Admin
  function openAdmin(cars){ $('adminPanel').classList.remove('hidden'); renderList(cars); resetForm(); }
  function closeAdmin(){ $('adminPanel').classList.add('hidden'); }
  window.addEventListener('keydown',(e)=>{ if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==='a'){ const pass=prompt('Admin passcode:'); if(pass===ADMIN_PASS) openAdmin(state.cars); } });
  $('adminClose').addEventListener('click', closeAdmin);

  function formToCar(){
    return {
      id: $('carId').value || crypto.randomUUID(),
      brand: $('brand').value.trim(),
      model: $('model').value.trim(),
      color: $('color').value.trim(),
      doors: parseInt($('doors').value||'4'),
      seats: parseInt($('seats').value||'5'),
      fuel: $('fuel').value,
      gearbox: $('gearbox').value,
      luggage_small: parseInt($('luggage_small').value||'0'),
      luggage_medium: parseInt($('luggage_medium').value||'0'),
      luggage_large: parseInt($('luggage_large').value||'0'),
      hero: $('hero').value.trim(),
      gallery: $('gallery').value.split(',').map(s=>s.trim()).filter(Boolean).slice(0,3)
    };
  }
  function fillForm(c){
    $('carId').value=c.id; $('brand').value=c.brand; $('model').value=c.model;
    $('color').value=c.color||''; $('doors').value=c.doors; $('seats').value=c.seats;
    $('fuel').value=c.fuel; $('gearbox').value=c.gearbox;
    $('luggage_small').value=c.luggage_small||0; $('luggage_medium').value=c.luggage_medium||0; $('luggage_large').value=c.luggage_large||0;
    $('hero').value=c.hero||''; $('gallery').value=(c.gallery||[]).join(', ');
  }
  function resetForm(){ $('carForm').reset(); $('carId').value=''; }

  function renderList(cars){
    const list = $('carList');
    list.innerHTML = cars.map(c=>`
      <div class="cardline">
        <div class="meta"><strong>${c.brand} ${c.model}</strong><span>${c.seats} ${t('seats')} • ${c.doors} ${t('doors')} • ${fl(c.fuel)} • ${gl(c.gearbox)}</span></div>
        <div class="actions"><button class="btn" data-edit="${c.id}">✎</button></div>
      </div>`).join('');
    list.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>{
      const c = cars.find(x=>x.id===b.getAttribute('data-edit')); if(c) fillForm(c);
    }));
  }

  // Form events
  document.getElementById('carForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const c = formToCar();
    const idx = state.cars.findIndex(x=>x.id===c.id);
    if(idx>=0) state.cars[idx]=c; else state.cars.push(c);
    localStorage.setItem(STORE, JSON.stringify(state.cars));
    renderList(state.cars);
    bindGrid(state.cars);
    alert('Kaydedildi.');
  });
  document.getElementById('resetForm').addEventListener('click', resetForm);
  document.getElementById('deleteCar').addEventListener('click', ()=>{
    const id = $('carId').value;
    if(!id) return;
    state.cars = state.cars.filter(x=>x.id!==id);
    localStorage.setItem(STORE, JSON.stringify(state.cars));
    renderList(state.cars); bindGrid(state.cars); resetForm();
  });
  document.getElementById('exportJson').addEventListener('click', ()=>{
    const data = new Blob([JSON.stringify(state.cars, null, 2)], {type:'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download='cars-export.json'; a.click(); URL.revokeObjectURL(a.href);
  });
  document.getElementById('importJson').addEventListener('change', async (e)=>{
    const file = e.target.files[0]; if(!file) return;
    const text = await file.text();
    try{
      const incoming = JSON.parse(text);
      state.cars = sanitize(incoming);
      localStorage.setItem(STORE, JSON.stringify(state.cars));
      renderList(state.cars); bindGrid(state.cars);
      alert('Import tamam.');
    }catch{ alert('Import başarısız: JSON formatı hatalı.'); }
  });

  const state = { cars: [] };
  loadCars().then(cs => { state.cars = cs; bindGrid(state.cars); });
})();
