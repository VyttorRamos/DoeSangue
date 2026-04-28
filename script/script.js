// DADOS FOCADOS: Apenas os Hemocentros Principais de Taubaté e SJC
const pontos = [
  {
    id:1, regiao:"taubate", cidade:"Taubaté — SP",
    nome:"Hemonúcleo de Taubaté — USP",
    icone:"<i class='ph-fill ph-drop'></i>", iconeBg:"#FDEAEA", catColor:"#B22222", catNome:"Hemocentro Regional",
    coords:[-23.0395,-45.5710],
    descBreve:"Principal banco de sangue de Taubaté, vinculado à USP. Abastece hospitais de 39 cidades da região.",
    descFull:"O Hemonúcleo de Taubaté é a unidade regional do Hemocentro de Ribeirão Preto – USP. É o principal banco de sangue do Vale do Paraíba, responsável por coletar, processar e distribuir sangue para dezenas de municípios. O agendamento é opcional, mas recomendado.",
    endereco:"Av. Inglaterra, 190 — Jardim das Nações, Taubaté – SP",
    horario:"Seg–Sex: 7h–16h | Sáb: consulte redes sociais",
    telefone:"(12) 3624-1273", whatsapp:"—",
    site:"https://www.hemocentro.fmrp.usp.br/taubate/", instagram:"@HemocentroTaubate",
    obs:"Próximo ao Estádio do Joaquinzão.", urgencia:"alta"
  },
  {
    id:2, regiao:"sjc", cidade:"São José dos Campos — SP",
    nome:"Banco de Sangue SJC — SHH",
    icone:"<i class='ph-fill ph-drop'></i>", iconeBg:"#E3F2FD", catColor:"#1A5276", catNome:"Hemocentro",
    coords:[-23.1796,-45.8872],
    descBreve:"Principal banco de sangue de SJC. Atendendo mais de 30 hospitais em todo o Vale do Paraíba.",
    descFull:"O Serviço de Hematologia e Hemoterapia de São José dos Campos (SHH) é um centro de excelência médica. Realiza coletas e transfusões abastecendo as maiores redes da cidade e região. Estacionamento gratuito ao lado e não necessita agendamento.",
    endereco:"R. Antônio Saes, 425 — Centro, SJC – SP (ao lado da Santa Casa)",
    horario:"Seg–Sex: 7h–16h",
    telefone:"(12) 4009-1800", whatsapp:"(12) 98136-0011",
    site:"https://www.shhsjc.com.br", instagram:"@bancodesanguedesjc",
    obs:"Estacionamento gratuito para doadores.", urgencia:"media"
  }
];

// Lógica de UI e Mapas
const urgLabel={alta:"⚠️ Estoque crítico",media:"🟡 Estoque moderado",ok:"🟢 Estoque estável"};
const urgClass={alta:"urg-alta",media:"urg-media",ok:"urg-ok"};
let filtroAtivo="todos", termoBusca="";

function pontosVisiveis(){
  return pontos.filter(p=>{
    const regOk = filtroAtivo==="todos"||p.regiao===filtroAtivo;
    const busca = termoBusca===""||p.nome.toLowerCase().includes(termoBusca)||p.cidade.toLowerCase().includes(termoBusca)||p.endereco.toLowerCase().includes(termoBusca);
    return regOk&&busca;
  });
}

// Configuração Leaflet - Centralizado perfeitamente entre SJC e Taubaté (Zoom 10)
const map=L.map('map').setView([-23.1095, -45.7291], 10);
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',{attribution:'© OpenStreetMap',maxZoom:19}).addTo(map);

const regColors={taubate:'#B22222',sjc:'#1A5276'};
function mkIcon(cor){
  return L.divIcon({className:'',html:`<div style="width:16px;height:16px;background:${cor};border-radius:50%;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.45)"></div>`,iconSize:[16,16],iconAnchor:[8,8]});
}

const leafletMarkers=[];
pontos.forEach(p=>{
  const cor=regColors[p.regiao]||'#B22222';
  const mk=L.marker(p.coords,{icon:mkIcon(cor)})
    .bindPopup(`<div class="popup-title">${p.nome}</div><div class="popup-city"><i class="ph-fill ph-map-pin"></i> ${p.cidade}</div><div class="popup-horario"><i class="ph ph-clock"></i> ${p.horario.split('|')[0]}</div><div class="popup-tel"><i class="ph ph-phone"></i> ${p.telefone}</div>`)
    .addTo(map);
  leafletMarkers.push({mk,regiao:p.regiao});
});

function atualizarMapa(){
  const vis=pontosVisiveis();
  const ids=vis.map(p=>p.id);
  leafletMarkers.forEach((lm,i)=>{
    const p=pontos[i];
    if(ids.includes(p.id)){if(!map.hasLayer(lm.mk))map.addLayer(lm.mk);}
    else{if(map.hasLayer(lm.mk))map.removeLayer(lm.mk);}
  });
}

function renderCards(){
  const lista=document.getElementById('lista');
  lista.innerHTML='';
  const vis=pontosVisiveis();
  document.getElementById('contagem').textContent=`Exibindo ${vis.length} hemocentro${vis.length!==1?'s':''} no Vale do Paraíba`;
  vis.forEach((p,i)=>{
    lista.innerHTML+=`
      <div class="card" style="animation-delay:${i*.06}s" onclick="abrirModal(${p.id})">
        <div class="card-top">
          <div class="card-icon-wrap" style="background:${p.iconeBg}; color:${p.catColor}">${p.icone}</div>
          <div class="card-head">
            <span class="card-cat-pill" style="background:${p.catColor}">${p.catNome}</span>
            <h3>${p.nome}</h3>
            <div class="card-city"><i class="ph-fill ph-map-pin"></i> ${p.cidade}</div>
          </div>
        </div>
        <div class="card-body"><p>${p.descBreve}</p></div>
        <div class="card-info">
          <div class="card-info-row"><i class="ph ph-clock"></i><span>${p.horario.split('|')[0]}</span></div>
          <div class="card-info-row"><i class="ph ph-phone"></i><span>${p.telefone}</span></div>
        </div>
        <div class="card-footer">
          <div class="urg-badge ${urgClass[p.urgencia]}">
            <div class="urg-dot"></div>${urgLabel[p.urgencia].split('—')[0]?.trim()||urgLabel[p.urgencia]}
          </div>
          <span class="card-btn">Detalhes <i class="ph ph-arrow-right"></i></span>
        </div>
      </div>`;
  });
  atualizarMapa();
}

window.filtrar=function(cat,btn){
  document.querySelectorAll('.filtros button').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  filtroAtivo=cat;
  renderCards();
};

window.buscar=function(){
  termoBusca=document.getElementById('buscaInput').value.toLowerCase().trim();
  renderCards();
};

window.abrirModal=function(id){
  const p=pontos.find(x=>x.id===id);if(!p)return;
  document.getElementById('modalHead').innerHTML=`
    <div class="modal-icon" style="background:${p.iconeBg}; color:${p.catColor}">${p.icone}</div>
    <div class="modal-head-text">
      <span class="modal-cat" style="background:${p.catColor}">${p.catNome}</span>
      <h2>${p.nome}</h2>
      <div class="modal-city-tag"><i class="ph-fill ph-map-pin"></i> ${p.cidade}</div>
      <div class="modal-urg ${urgClass[p.urgencia]}"><div class="urg-dot"></div>${urgLabel[p.urgencia]}</div>
    </div>`;
  document.getElementById('modalDesc').textContent=p.descFull;
  document.getElementById('modalGrid').innerHTML=`
    <div class="modal-item"><div class="lbl"><i class="ph ph-map-pin"></i> Endereço</div><div class="val">${p.endereco}</div></div>
    <div class="modal-item"><div class="lbl"><i class="ph ph-clock"></i> Horário</div><div class="val">${p.horario}</div></div>
    <div class="modal-item"><div class="lbl"><i class="ph ph-phone"></i> Telefone</div><div class="val">${p.telefone}</div></div>
    <div class="modal-item"><div class="lbl"><i class="ph ph-whatsapp-logo"></i> WhatsApp</div><div class="val">${p.whatsapp}</div></div>`;
  const acts=[];
  if(p.site&&p.site!=='—') acts.push(`<a href="${p.site}" target="_blank" class="btn-primary"><i class="ph ph-globe"></i> Site oficial</a>`);
  acts.push(`<a href="https://www.google.com/maps/search/${encodeURIComponent(p.endereco)}" target="_blank" class="btn-secondary"><i class="ph ph-map-trifold"></i> Rota</a>`);
  document.getElementById('modalActions').innerHTML=acts.join('');
  document.getElementById('modalOverlay').classList.add('open');
};

window.fecharModal=function(){
  document.getElementById('modalOverlay').classList.remove('open');
};

document.getElementById('darkModeToggle').onclick=()=>{
  document.body.classList.toggle('dark');
  const icon = document.getElementById('darkModeToggle').querySelector('i');
  if(document.body.classList.contains('dark')){
    icon.classList.remove('ph-moon');
    icon.classList.add('ph-sun');
  } else {
    icon.classList.remove('ph-sun');
    icon.classList.add('ph-moon');
  }
};

renderCards();