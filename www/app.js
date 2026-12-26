(function () {
  var K = 'horas-v1', MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var $ = function (id) { return document.getElementById(id); };
  var cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function hoy() { var d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function addM(m, n) { var d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1); return d.getFullYear() + '-' + p2(d.getMonth() + 1); }
  function nombreMes(m) { return MESES[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4); }
  function money(t) { var v = parseFloat(String(t).replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; }
  function horasNum(t) { var v = parseFloat(String(t).trim().replace(',', '.')); return isNaN(v) ? 0 : v; }
  function fh(h) { return String(Math.round(h * 100) / 100).replace('.', ','); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function cargar() {
    var d = null; try { d = JSON.parse(localStorage.getItem(K)); } catch (e) {}
    d = d && d.regs ? d : { regs: [] };
    if (!d.cats || !d.cats.length) d.cats = [{ id: 'log', nombre: 'Logística', tarifa: 10000 }, { id: 'tea', nombre: 'Teatro', tarifa: 10000 }];
    if (d.v !== 2) { d.cats.forEach(function (c) { if (!c.tarifa) c.tarifa = 10000; }); d.regs.forEach(function (r) { if (!r.tarifa) r.tarifa = 10000; }); d.v = 2; }
    return d;
  }
  var S = cargar(), ver = hoy().slice(0, 7), ajustes = false;
  function guardar() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }
  function mes() {
    var rs = S.regs.filter(function (r) { return r.fecha.slice(0, 7) === ver; }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    var tot = 0, th = 0, lineas = [];
    S.cats.forEach(function (c) {
      var h = 0, m = 0; rs.forEach(function (r) { if (r.cat === c.id) { h += r.horas; m += r.horas * r.tarifa; } });
      tot += m; th += h; lineas.push({ n: c.nombre, h: h, m: m });
    });
    return { rs: rs, tot: tot, th: th, lineas: lineas };
  }
  function vista() {
    var r = mes(), h = '<div class="nav"><button data-m="-1" aria-label="Mes anterior">‹</button><b>' + nombreMes(ver) + '</b><button data-m="1" aria-label="Mes siguiente">›</button></div>';
    h += '<div class="hero"><img src="s/' + (S.shiny ? 'shiny_' : '') + '144.gif" alt="Articuno"><div><small>Total de ' + MESES[+ver.slice(5, 7) - 1] + '</small><div class="big">' + cop.format(r.tot) + '</div><small>' + fh(r.th) + ' horas</small></div></div>';
    r.lineas.forEach(function (l) { h += '<div class="fila"><b>' + esc(l.n) + '</b><span>' + fh(l.h) + ' h · ' + cop.format(l.m) + '</span></div>'; });
    if (S.cats.some(function (c) { return !c.tarifa; })) h += '<p class="nota">Pon cuánto te pagan por hora en la tuerca de arriba para ver la plata.</p>';
    h += '<h2>Registros</h2>';
    if (!r.rs.length) h += '<p class="vacio">Sin horas en este mes. Toca + para registrar.</p>';
    r.rs.forEach(function (x) {
      var c = S.cats.filter(function (k) { return k.id === x.cat; })[0];
      h += '<div class="mov" data-edit="' + x.id + '"><div><p>' + esc(c ? c.nombre : '—') + ' · ' + fh(x.horas) + ' h</p><small class="suave">' + x.fecha + (x.nota ? ' · ' + esc(x.nota) : '') + '</small></div><b class="pos">' + cop.format(x.horas * x.tarifa) + '</b><button class="x" data-del="' + x.id + '" aria-label="Borrar">×</button></div>';
    });
    return h;
  }
  function vAjustes() {
    var h = '<label class="chk"><input type="checkbox" id="shiny"' + (S.shiny ? ' checked' : '') + '> Versión shiny</label><h2>Valor por hora</h2>';
    S.cats.forEach(function (c) {
      h += '<label>' + 'Nombre de la categoría<input data-cn="' + c.id + '" value="' + esc(c.nombre) + '"></label><label>Valor por hora de ' + esc(c.nombre) + ' (COP)<input data-ct="' + c.id + '" inputmode="numeric" value="' + (c.tarifa || '') + '" placeholder="0"></label>';
    });
    h += '<p class="nota">Si cambias el valor, las horas que ya registraste de meses anteriores conservan el que tenían.</p>';
    h += '<h2>Copia de seguridad</h2><p class="nota">Tus datos viven solo en este celular. Puedes exportarlos como archivo .json o copiar el texto.</p><div class="btns"><button class="sec" id="descargar">Descargar .json</button><button class="sec" id="importar">Importar .json</button><button class="sec" id="copiar">Copiar texto</button><button class="sec" id="restaurar">Pegar texto</button></div>';
    return h;
  }
  function pintar() {
    $('titulo').textContent = ajustes ? 'Ajustes' : 'Horas';
    $('mas').hidden = ajustes;
    $('vista').innerHTML = ajustes ? vAjustes() : vista();
  }
  $('eng').onclick = function () { ajustes = !ajustes; pintar(); window.scrollTo(0, 0); };
  $('vista').addEventListener('click', function (e) {
    var d = e.target.dataset, i = e.target.id, ed = e.target.closest && e.target.closest('[data-edit]');
    if (d.m) { ver = addM(ver, +d.m); pintar(); }
    else if (d.del) { var x = S.regs.filter(function (r) { return r.id === d.del; })[0]; if (x) { borrado = x; S.regs = S.regs.filter(function (r) { return r !== x; }); guardar(); pintar(); aviso('Registro borrado'); } }
    else if (ed) {
      var rx = S.regs.filter(function (r) { return r.id === ed.dataset.edit; })[0];
      if (rx) abrirForm(rx);
    }
    else if (i === 'descargar') {
      var blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'horas-articuno-' + hoy() + '.json'; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      aviso('Archivo descargado', false);
    }
    else if (i === 'importar') { $('file-in').value = ''; $('file-in').click(); }
    else if (i === 'copiar') { var j = JSON.stringify(S); (navigator.clipboard ? navigator.clipboard.writeText(j) : Promise.reject()).then(function () { aviso('Copia lista en el portapapeles', false); }, function () { prompt('Copia este texto:', j); }); }
    else if (i === 'restaurar') { var t2 = prompt('Pega aquí tu copia de seguridad:'); if (t2) importarTexto(t2); }
  });
  function importarTexto(t) {
    try {
      var o = JSON.parse(t);
      if (!o.regs) throw 0;
      localStorage.setItem(K, t); S = cargar(); pintar();
      aviso('Copia restaurada', false);
    } catch (x) { aviso('Ese archivo o texto no es una copia válida.', false); }
  }
  $('file-in').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var rd = new FileReader(); rd.onload = function () { importarTexto(rd.result); }; rd.readAsText(f);
  });
  $('vista').addEventListener('change', function (e) {
    var d = e.target.dataset, c;
    if (e.target.id === 'shiny') { S.shiny = e.target.checked; guardar(); }
    else if (d.cn) { c = S.cats.filter(function (k) { return k.id === d.cn; })[0]; if (c && e.target.value.trim()) { c.nombre = e.target.value.trim(); guardar(); } }
    else if (d.ct) {
      c = S.cats.filter(function (k) { return k.id === d.ct; })[0]; if (!c) return;
      c.tarifa = money(e.target.value); guardar();
      var M = hoy().slice(0, 7);
      if (S.regs.some(function (r) { return r.cat === c.id && r.fecha.slice(0, 7) === M; }) && confirm('¿Aplicar este valor también a las horas que ya registraste este mes en ' + c.nombre + '?')) {
        S.regs.forEach(function (r) { if (r.cat === c.id && r.fecha.slice(0, 7) === M) r.tarifa = c.tarifa; }); guardar();
      }
    }
  });
  var borrado = null, tt = null;
  function aviso(t, undo) {
    var el = $('toast');
    if (undo === false) borrado = null;
    el.innerHTML = '<span>' + esc(t) + '</span>' + (undo === false ? '' : '<button id="deshacer">Deshacer</button>');
    el.hidden = false; clearTimeout(tt); tt = setTimeout(function () { el.hidden = true; borrado = null; }, undo === false ? 3500 : 7000);
  }
  $('toast').addEventListener('click', function (e) { if (e.target.id === 'deshacer' && borrado) { S.regs.push(borrado); borrado = null; $('toast').hidden = true; guardar(); pintar(); } });
  var hoja = $('hoja'), form = $('form'), editId = null;
  function abrirForm(rx) {
    form.reset();
    $('cat').innerHTML = S.cats.map(function (c) { return '<option value="' + c.id + '">' + esc(c.nombre) + '</option>'; }).join('');
    if (rx) {
      editId = rx.id;
      $('cat').value = rx.cat;
      $('horas').value = fh(rx.horas);
      $('fecha').value = rx.fecha;
      $('nota').value = rx.nota || '';
    } else {
      editId = null;
      $('fecha').value = hoy();
    }
    hoja.hidden = false;
  }
  $('mas').onclick = function () { abrirForm(null); };
  $('cancelar').onclick = function () { editId = null; hoja.hidden = true; };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var h = horasNum($('horas').value); if (h <= 0 || h > 24) { alert('Escribe las horas entre 0 y 24 (por ejemplo 3,5).'); return; }
    var c = S.cats.filter(function (k) { return k.id === $('cat').value; })[0];
    if (editId) {
      var rx = S.regs.filter(function (r) { return r.id === editId; })[0];
      if (rx) {
        if (rx.cat !== c.id) rx.tarifa = c.tarifa || 0;
        rx.fecha = $('fecha').value; rx.cat = c.id; rx.horas = h; rx.nota = $('nota').value.trim();
      }
      editId = null;
    } else {
      S.regs.push({ id: id(), fecha: $('fecha').value, cat: c.id, horas: h, tarifa: c.tarifa || 0, nota: $('nota').value.trim() });
    }
    ver = $('fecha').value.slice(0, 7); hoja.hidden = true; guardar(); pintar();
  });
  guardar(); pintar();
})();
