const app = document.querySelector('#app');
const choices = designs.map(d => d.layers.map(layer => layer[2]));
const cache = new Map();
let active = 0;

// 一度読み込んだ透過PNGは、次回から再利用します。
function load(path) {
  if (!cache.has(path)) {
    const img = new Image();
    img.src = window.embedded?.[path] || path;
    cache.set(path, img.decode().then(() => img).catch(() => {
      cache.delete(path);
      throw Error(path + ' を読み込めません。');
    }));
  }
  return cache.get(path);
}

// 同時に色が変更された場合は最後の操作だけを反映します。
async function paint(canvas, id) {
  const ticket = Symbol();
  canvas.ticket = ticket;
  const save = app.querySelector('#save');
  if (save) save.disabled = true;
  const error = canvas.closest('.pic').querySelector('.error');
  error.textContent = '';
  const paths = designs[id].layers.map(([part],i) =>
    'images/' + part + '-' + choices[id][i] + '.png').filter(path => !path.endsWith('-none.png'));
  try {
    const images = await Promise.all(['images/board-white.png', ...paths].map(load));
    if (canvas.ticket !== ticket) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,800,800);
    for (const img of images) ctx.drawImage(img,0,0,800,800);
    if (save) save.disabled = false;
  } catch (e) {
    if (canvas.ticket === ticket) {
      canvas.getContext('2d').clearRect(0,0,800,800);
      error.textContent = e.message;
    }
  }
}
const preview = '<canvas width="800" height="800"></canvas><div class="error" role="alert"></div>';
function show(step) {
  document.querySelectorAll('nav span').forEach((el,i) => {
    if (i+1 === step) el.setAttribute('aria-current','step');
    else el.removeAttribute('aria-current');
  });
  app.innerHTML = '<small>STEP 0'+step+'</small><h1 tabindex="-1">'+
    ['デザインを選ぶ','パーツの色を選ぶ','完成イメージ'][step-1]+'</h1>';
  if (step === 1) {
    const grid = document.createElement('div');
    grid.className = 'grid';
    app.append(grid);
    designs.forEach((design,id) => {
      const card = document.createElement('button');
      card.className = 'card';
      card.innerHTML = '<div class="pic">'+preview+'</div><b>'+design.name+'</b>';
      grid.append(card);
      paint(card.querySelector('canvas'),id);
      card.onclick = () => { active = id; show(2); };
    });
  } else {
    const design = designs[active];
    const editing = step === 2;
    app.insertAdjacentHTML('beforeend','<div class="work"><figure class="pic">'+preview+
      '<figcaption>'+design.name+'</figcaption></figure><div class="panel"></div></div>');
    const panel = app.querySelector('.panel');
    const canvas = app.querySelector('canvas');
    design.layers.forEach(([part,label],i) => {
      if (!label) return;
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = '<b>'+label+'</b>';
      panel.append(row);
      const selected = choices[active][i];
      if (!editing) {
        const [name,tint] = selected === "none" ? ["指定なし","#eee"] : colors[selected];
        row.insertAdjacentHTML('beforeend','<div><em style="background:'+tint+'"></em>　'+name+'</div>');
        return;
      }
      const group = document.createElement('div');
      group.className = 'choices';
      group.setAttribute('role','group');
      group.setAttribute('aria-label',label);
      row.append(group);
      const options = part === "bow" ? {...colors, none:["指定なし","#eee"]} : colors;
      for (const [key,[name,tint]] of Object.entries(options)) {
        const button = document.createElement('button');
        button.innerHTML = '<em style="background:'+tint+'"></em>'+name;
        button.setAttribute('aria-pressed',selected === key);
        button.onclick = () => {
          choices[active][i] = key;
          for (const other of group.children) other.setAttribute('aria-pressed',other === button);
          paint(canvas,active);
        };
        group.append(button);
      }
    });
    panel.insertAdjacentHTML('beforeend','<div class="actions"><button id="back">‹ '+
      (editing?'デザインに戻る':'色選びに戻る')+'</button>'+
      (editing?'<button class="primary">完成を確認する →</button>':'<button class="primary" id="save">画像を保存 ↓</button>')+'</div>');
    panel.querySelector('#back').onclick = () => show(step-1);
    panel.querySelector('.primary').onclick = editing ? () => show(3) : () => {
      const link = document.createElement('a');
      link.download = design.name+'.png';
      try {
        link.href = canvas.toDataURL('image/png');
        link.click();
      } catch {
        app.querySelector('.error').textContent = '端末から直接開く場合は、同梱の CakePalette-v2.html をご利用ください。';
      }
    };
    if (!editing) {
      // 全デザイン共通のBASE商品ページ
      const productUrl = 'https://meril.buyshop.jp/items/166031073?fbclid=PAVERFWAWjLf9leHRuA2FlbQIxMABwZG9mAmZkaWQWUVJfr0bKqvdNjzCefA59aMssWtqyi3NydGMGYXBwX2lkDzEyNDAyNDU3NDI4NzQxNAABp8WpzXIy1NaeHKKOROq-oiLFaxzygs4x6SR4fSvlw8nfeRHSJMOaSgvMtKUg_aem_JSeGAcmku6hOyWXVvwF4Qg';
      const imageLink = document.createElement('a');
      imageLink.href = productUrl;
      imageLink.setAttribute('aria-label', design.name + 'の注文ページを開く');
      canvas.replaceWith(imageLink);
      imageLink.append(canvas);

      const order = document.createElement('a');
      order.href = productUrl;
      order.className = 'order';
      order.textContent = 'このケーキを注文する';
      panel.append(order);
    }
    paint(canvas,active);
  }
  app.querySelector('h1').focus({preventScroll:true});
  scrollTo(0,0);
}
show(1);
