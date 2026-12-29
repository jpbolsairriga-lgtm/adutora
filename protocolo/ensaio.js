/* Protocolo de Projetos — MODO ENSAIO (v1.30)
   Abra protocolo.html?ensaio — o app inteiro funciona, mas NADA vai para a planilha real nem para o Drive:
   o próprio planilha-apps-script.gs roda aqui no navegador, com uma réplica da planilha e do Drive guardada
   só neste aparelho (IndexedDB). Já vem com clientes fictícios em todas as etapas, usuários de ensaio (PIN 1234)
   e um roteiro de missões por perfil que se marca sozinho. "Recomeçar" volta tudo ao início. */
(function(){
'use strict';
const ATIVO = /[?&]ensaio\b/.test(location.search);
window.ENSAIO = ATIVO;
if(!ATIVO) return;

/* v1.32: o modo ensaio é só do Admin — abre apenas num aparelho onde o Admin já entrou no app de verdade */
{ let adm=false;
  try{
    const ls=window.localStorage, cons=JSON.parse(ls.getItem('protocolo_bi_consultores')||'[]');
    const ehAdm=c=>!!c && cons.some(x=>x.codigo===c && x.perfil==='Admin'), cods=[ls.getItem('protocolo_bi_eu')];
    try{ const a=JSON.parse(sessionStorage.getItem('protocolo_bi_adm')||'null'); if(a) cods.push(a.codigo); }catch(e){}
    try{ const s=JSON.parse(ls.getItem('protocolo_bi_sim')||'null'); if(s) cods.push(s.adm); }catch(e){}
    for(let i=0;i<ls.length;i++){ const k=ls.key(i); if(k && k.indexOf('protocolo_bi_pin_')===0 && ls.getItem(k)) cods.push(k.slice(17)); }
    adm=cods.some(ehAdm);
  }catch(e){}
  if(!adm){ window.ENSAIO=false; alert('O Modo Ensaio é restrito ao administrador.'); location.replace(location.pathname); return; }
}

/* ---------- 1. armazenamento separado: tudo do ensaio ganha o prefixo ENSAIO_ (não mistura com o uso real) ---------- */
const PRE = 'ENSAIO_', SP = Storage.prototype, _g = SP.getItem, _s = SP.setItem, _r = SP.removeItem, _k = SP.key;
SP.getItem = function(k){ return _g.call(this, PRE + k); };
SP.setItem = function(k, v){ return _s.call(this, PRE + k, v); };
SP.removeItem = function(k){ return _r.call(this, PRE + k); };
SP.key = function(i){ const k = _k.call(this, i); return k && k.indexOf(PRE) === 0 ? k.slice(PRE.length) : null; };
SP.clear = function(){ const ks = []; for(let i = 0; i < this.length; i++){ const k = _k.call(this, i); if(k && k.indexOf(PRE) === 0) ks.push(k); } ks.forEach(k => _r.call(this, k)); };

const PIN = '1234';
const PESSOAS = [
  ['01', 'João Paulo', 'Admin', 'Gerente de engenharia — valida orçamentos e contratos, faz o executivo'],
  ['02', 'Demilson Pereira', 'Consultor', 'Consultor comercial'],
  ['03', 'Cleiton Passo', 'Consultor', 'Consultor comercial'],
  ['04', 'Talita Toscano', 'Projetista', 'Projetista — faz os orçamentos'],
  ['05', 'Lívia', 'Contratos', 'Supervisora ADM — contratos'],
  ['06', 'Lucas', 'Expedição', 'Expedição e estoque da loja'],
  ['07', 'Diretoria', 'Gestor', 'Acompanha indicadores na Gestão']];
localStorage.setItem('protocolo_bi_planilha', 'ensaio://planilha');
if(!PESSOAS.some(p => p[0] === localStorage.getItem('protocolo_bi_eu'))) localStorage.setItem('protocolo_bi_eu', '01');
{ const eu = localStorage.getItem('protocolo_bi_eu');                 // só o usuário da vez fica "logado" (novidades e PIN dele)
  PESSOAS.forEach(p => { if(p[0] === eu) localStorage.setItem('protocolo_bi_pin_' + p[0], PIN); else localStorage.removeItem('protocolo_bi_pin_' + p[0]); }); }

/* ---------- 2. bytes, base64, gzip (sem compressão) ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
const u8de = a => a instanceof Uint8Array ? a : Uint8Array.from(a || [], x => x & 255);
const sgn = u => Array.from(u, x => x > 127 ? x - 256 : x);
function b64(u){ let s = ''; for(let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
const deB64 = s => Uint8Array.from(atob(String(s || '').replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const CRC = (() => { const t = new Uint32Array(256); for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u){ let c = 0xFFFFFFFF; for(let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function gzip(u){                                   // gzip válido com blocos "stored" (o DecompressionStream do app lê)
  const out = [0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 255];
  let i = 0; do { const n = Math.min(65535, u.length - i), fim = i + n >= u.length ? 1 : 0;
    out.push(fim, n & 255, n >> 8, ~n & 255, (~n >> 8) & 255); for(let j = 0; j < n; j++) out.push(u[i + j]); i += n; } while(i < u.length);
  const c = crc32(u), L = u.length; out.push(c & 255, c >> 8 & 255, c >> 16 & 255, c >>> 24, L & 255, L >> 8 & 255, L >> 16 & 255, L >>> 24 & 255);
  return Uint8Array.from(out);
}
function gunzip(u){
  if(u[0] !== 0x1f || u[1] !== 0x8b) throw new Error('não é gzip');
  let p = 10; const fl = u[3]; if(fl & 4) p += 2 + (u[p] | u[p + 1] << 8); if(fl & 8){ while(u[p++]); } if(fl & 16){ while(u[p++]); } if(fl & 2) p += 2;
  const out = []; for(;;){ const h = u[p++]; if((h >> 1 & 3) !== 0) throw new Error('gzip comprimido não suportado no ensaio');
    const n = u[p] | u[p + 1] << 8; p += 4; for(let j = 0; j < n; j++) out.push(u[p + j]); p += n; if(h & 1) break; }
  return Uint8Array.from(out);
}

/* ---------- 3. réplica do Google (planilha + Drive) sobre um "estado" serializável ---------- */
let E = null;                                       // {abas:{nome:[linhas]}, pastas:{}, arquivos:{}, props:{}, nid, seed:{}}
const pad = n => String(n).padStart(2, '0');
const iter = a => { let i = 0; return {hasNext:() => i < a.length, next:() => a[i++]}; };
function blob(bytes, type, name){ const b = {bytes:u8de(bytes), type:type || 'application/octet-stream', name:name || ''};
  return {_b:b, getBytes:() => sgn(b.bytes), getDataAsString:() => dec.decode(b.bytes), setContentType(t){ b.type = t; return this; },
    getContentType:() => b.type, getName:() => b.name, setName(n){ b.name = n; return this; }}; }
function sheet(nome){ const rows = E.abas[nome]; const get = (r, c) => (rows[r - 1] && rows[r - 1][c - 1] != null) ? rows[r - 1][c - 1] : '';
  const sh = {getLastRow:() => rows.length, getLastColumn:() => Math.max(0, ...rows.map(r => r.length)), getName:() => nome,
    appendRow:r => { rows.push(r.map(v => String(v))); }, setFrozenRows(){}, deleteRow:r => { rows.splice(r - 1, 1); }, deleteRows:(r, n) => { rows.splice(r - 1, n); }, getMaxColumns:() => 26, hideSheet(){},
    getRange(a, b, c, d){ if(typeof a === 'string') return {setNumberFormat(){ return this; }, setDataValidation(){ return this; }}; c = c || 1; d = d || 1;
      const R = {getDisplayValue:() => String(get(a, b)), getValue:() => get(a, b),
        setValue(v){ while(rows.length < a) rows.push([]); rows[a - 1][b - 1] = String(v); return R; },
        getValues(){ const o = []; for(let i = 0; i < c; i++){ const row = []; for(let j = 0; j < d; j++) row.push(get(a + i, b + j)); o.push(row); } return o; },
        getDisplayValues(){ return R.getValues().map(r => r.map(String)); },
        setValues(v){ v.forEach((row, i) => row.forEach((x, j) => { while(rows.length < a + i) rows.push([]); rows[a + i - 1][b + j - 1] = String(x); })); return R; },
        setNumberFormat(){ return R; }, setDataValidation(){ return R; },
        clearContent(){ for(let i = 0; i < c; i++) for(let j = 0; j < d; j++){ if(rows[a - 1 + i]) rows[a - 1 + i][b - 1 + j] = ''; } return R; }};
      return R; },
    getDataRange(){ return sh.getRange(1, 1, rows.length, Math.max(1, sh.getLastColumn())); }};
  return sh; }
const novoId = p => p + (++E.nid);
function pasta(id){ const f = E.pastas[id]; if(!f) throw new Error('pasta inexistente');
  return {getId:() => id, getName:() => f.nome, getUrl:() => 'https://drive.google.com/ensaio/' + id, isTrashed:() => f.trashed, setTrashed:t => { f.trashed = t; },
    getFoldersByName:n => iter(Object.values(E.pastas).filter(x => x.pai === id && x.nome === n && !x.trashed).map(x => pasta(x.id))),
    getFolders:() => iter(Object.values(E.pastas).filter(x => x.pai === id && !x.trashed).map(x => pasta(x.id))),
    createFolder:n => novaPasta(n, id), createFile:b => novoArq(b._b.name, b._b, id),
    getFiles:() => iter(Object.values(E.arquivos).filter(x => x.pai === id && !x.trashed).map(x => arq(x.id))),
    getFilesByName:n => iter(Object.values(E.arquivos).filter(x => x.pai === id && !x.trashed && x.nome === n).map(x => arq(x.id))),
    getParents:() => iter(f.pai ? [pasta(f.pai)] : []),
    getEditors:() => (f.editores || []).map(e => ({getEmail:() => e})), addEditor:e => { (f.editores = f.editores || []).push(e); },
    removeEditor:e => { f.editores = (f.editores || []).filter(x => x !== e); }}; }
function novaPasta(nome, pai){ const id = novoId('P'); E.pastas[id] = {id, nome, pai, trashed:false}; return pasta(id); }
function arq(id){ const f = E.arquivos[id]; if(!f) throw new Error('arquivo inexistente ' + id);
  return {getId:() => id, getName:() => f.nome, setName:n => { f.nome = n; }, getUrl:() => 'https://drive.google.com/ensaio/' + id,
    getBlob:() => blob(f.bytes, f.type, f.nome), getParents:() => iter([pasta(f.pai)]), getDateCreated:() => new Date(f.criado), getLastUpdated:() => new Date(f.mod),
    getSize:() => f.bytes.length, getMimeType:() => f.type, isTrashed:() => f.trashed, setTrashed:t => { f.trashed = t; },
    makeCopy:(n, p) => novoArq(n, {bytes:f.bytes, type:f.type}, p.getId())}; }
function novoArq(nome, b, pai){ const id = novoId('F'), t = Date.now(); E.arquivos[id] = {id, nome, pai, trashed:false, criado:t, mod:t, type:b.type || 'application/octet-stream', bytes:u8de(b.bytes)}; return arq(id); }

function servicos(){
  const ss = {getId:() => E.ssId, getName:() => 'Protocolos Bolsa Irriga (ENSAIO)', getUrl:() => '#ensaio',
    getSheetByName:n => E.abas[n] ? sheet(n) : null, insertSheet:n => { E.abas[n] = []; return sheet(n); }};
  return {
    SpreadsheetApp:{getActive:() => ss, flush(){}, newDataValidation:() => { const v = {requireValueInList:() => v, setAllowInvalid:() => v, build:() => ({})}; return v; }},
    DriveApp:{getFileById:id => arq(id), getFolderById:id => pasta(id), getRootFolder:() => pasta(E.raiz)},
    PropertiesService:{getScriptProperties:() => ({getProperty:k => E.props[k] || null, setProperty:(k, v) => { E.props[k] = String(v); }, setProperties:o => { Object.assign(E.props, o); }, deleteProperty:k => { delete E.props[k]; }})},
    ScriptApp:{getProjectTriggers:() => [], deleteTrigger(){}, WeekDay:{MONDAY:'MON'},
      newTrigger:() => { const c = {timeBased:() => c, everyWeeks:() => c, everyDays:() => c, onWeekDay:() => c, atHour:() => c, create(){}}; return c; }},
    LockService:{getScriptLock:() => ({waitLock(){}, releaseLock(){}})}, Session:{getScriptTimeZone:() => 'America/Sao_Paulo'},
    Logger:{log(){}},
    Utilities:{
      formatDate:(d, tz, f) => f === 'yyMM' ? String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) : f === 'yyyy-MM-dd' ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
        : f === 'yyyy-MM-dd HH:mm' ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
        : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
      newBlob:(data, type, name) => blob(data === undefined ? new Uint8Array(0) : typeof data === 'string' ? enc.encode(data) : u8de(data), type, name),
      base64Decode:s => sgn(deB64(s)), base64Encode:b => b64(u8de(b)), base64EncodeWebSafe:b => b64(u8de(b)).replace(/\+/g, '-').replace(/\//g, '_'),
      gzip:(b, name) => blob(gzip(b._b.bytes), 'application/x-gzip', name), ungzip:b => blob(gunzip(b._b.bytes), 'application/octet-stream', 'x'),
      getUuid:() => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)),
      DigestAlgorithm:{SHA_256:'sha256'}, MacAlgorithm:{HMAC_SHA_256:'sha256'},
      computeDigest(){ throw new Error('indisponível no ensaio'); }, computeHmacSignature(){ throw new Error('indisponível no ensaio'); }},
    ContentService:{MimeType:{JSON:'json'}, createTextOutput:s => ({s, setMimeType(){ return this; }})},
    CacheService:{getScriptCache:() => { const c = E.cache || (E.cache = {}); return {get:k => c[k] || null, put:(k, v) => { c[k] = v; }, remove:k => { delete c[k]; }}; }},
    UrlFetchApp:{fetch:() => ({getResponseCode:() => 200}), fetchAll:r => r.map(() => ({getResponseCode:() => 201}))}};
}
let FN = null;                                      // funções do script carregado
const NOMES = ['SpreadsheetApp','DriveApp','PropertiesService','ScriptApp','LockService','Session','Logger','Utilities','ContentService','CacheService','UrlFetchApp'];
async function carregarScript(){
  const v = (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '') + Date.now().toString(36).slice(-3);
  const src = await (await fetch('planilha-apps-script.gs?v=' + v, {cache:'no-store'})).text();
  const S = servicos();
  FN = new Function(...NOMES, src + '\n;return {doGet:doGet, doPost:doPost, configurar:configurar, alertasDiarios:alertasDiarios};')(...NOMES.map(n => S[n]));
}
function estadoVazio(){
  E = {abas:{}, pastas:{}, arquivos:{}, props:{PUSH_PUB:'', PUSH_PRIV:''}, nid:0, seed:null, criado:new Date().toISOString()};
  const raiz = novaPasta('Meu Drive', null).getId(), base = novaPasta('Protocolo (ENSAIO)', raiz).getId();
  E.raiz = raiz; E.ssId = novoArq('Protocolos Bolsa Irriga (ENSAIO)', {bytes:enc.encode('ss')}, base).getId();
}
const chamar = o => JSON.parse(FN.doPost({postData:{contents:JSON.stringify(o)}}).s);

/* ---------- 4. IndexedDB ---------- */
const DB = 'protocolo-ensaio';
function idb(){ return new Promise((res, rej) => { const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore('e'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function ler(){ const d = await idb(); return new Promise(res => { const q = d.transaction('e').objectStore('e').get('estado'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); }
let fila = Promise.resolve();
function gravar(){ fila = fila.then(async () => { const d = await idb(); await new Promise(res => { const t = d.transaction('e', 'readwrite'); t.objectStore('e').put(E, 'estado'); t.oncomplete = res; t.onerror = res; }); }).catch(() => {}); return fila; }
async function apagar(){ const d = await idb(); await new Promise(res => { const t = d.transaction('e', 'readwrite'); t.objectStore('e').delete('estado'); t.oncomplete = res; t.onerror = res; }); }

/* ---------- 5. arquivos de exemplo ---------- */
function pdf(titulo, linhas){
  try{ const doc = new window.jspdf.jsPDF({unit:'mm', format:'a4'});
    doc.setFillColor(0, 90, 156); doc.rect(0, 0, 210, 18, 'F'); doc.setTextColor(255); doc.setFontSize(14); doc.text('Bolsa Irriga — ' + titulo, 12, 12);
    doc.setTextColor(200, 0, 0); doc.setFontSize(11); doc.text('ARQUIVO DE ENSAIO — dados fictícios', 12, 26);
    doc.setTextColor(30); doc.setFontSize(11); let y = 36; (linhas || []).forEach(l => { doc.text(String(l), 12, y); y += 7; });
    return new Uint8Array(doc.output('arraybuffer')); }
  catch(e){ return enc.encode('%PDF-1.1 ensaio ' + titulo); }
}
const csv = linhas => enc.encode('﻿' + linhas.map(l => l.join(';')).join('\r\n'));
const ORC = cli => csv([['ORÇAMENTO (ENSAIO) — ' + cli], ['Item','Descrição','Qtd','Un'], ['1','Tubo PVC PN80 DN100','420','m'], ['2','Tubo PVC PN40 DN50','1800','m'],
  ['3','Conjunto motobomba 15 cv','1','un'], ['4','Filtro de disco 2"','2','un'], ['5','Gotejador 1,6 L/h','24000','un'], ['6','Conexões diversas','1','vb']]);
const LISTA = cli => csv([['LISTA FINAL DE MATERIAIS (ENSAIO) — ' + cli], ['Grupo','Item','Qtd','Un'], ['PVC primário','Tubo PVC PN80 DN100','432','m'], ['PVC secundário','Tubo PVC PN40 DN50','1860','m'],
  ['Bombas','Conjunto motobomba 15 cv','1','un'], ['Conexões','Te, curva, luva, registro','1','kit'], ['Emissores','Gotejador 1,6 L/h','24500','un'], ['Filtros e cabeçal','Filtro de disco 2" + manômetros','1','cj']]);

/* ---------- 6. clientes fictícios em todas as etapas ---------- */
const CADEIA = ['Enviado à engenharia','Em orçamento','Aguardando validação','Liberado ao consultor','Proposta enviada','Venda fechada','Pedido para contrato',
  'Contrato em validação','Contrato validado','Contrato assinado','Projeto executivo','Em expedição','Expedição parcial','Material enviado'];
const RAMO = {'Pendência com consultor':['Em orçamento'], 'Ajustes solicitados':['Aguardando validação'], 'Perdido':['Proposta enviada']};
const CLIENTES = [
  ['Antônio Ferreira', 'Fazenda Água Limpa', 'Franca - SP', '42', '02', 'Enviado à engenharia', 'Café'],
  ['Maria Aparecida Souza', 'Sítio Bela Vista', 'Patrocínio Paulista - SP', '18', '03', 'Em orçamento', 'Café'],
  ['José Roberto Lima', 'Fazenda Esperança', 'Ibiraci - MG', '65', '02', 'Pendência com consultor', 'Café', 6],
  ['Paulo César Martins', 'Fazenda Recanto', 'Cristais Paulista - SP', '30', '03', 'Aguardando validação', 'Citros'],
  ['Luiz Carlos Batista', 'Fazenda Três Irmãos', 'Claraval - MG', '55', '02', 'Ajustes solicitados', 'Café'],
  ['Ana Lúcia Prado', 'Sítio São Bento', 'Franca - SP', '12', '02', 'Liberado ao consultor', 'Hortaliças'],
  ['Ricardo Alves', 'Fazenda Santa Rita', 'Pedregulho - SP', '80', '03', 'Proposta enviada', 'Cana'],
  ['Sebastião Rocha', 'Fazenda Boa Sorte', 'Capetinga - MG', '38', '02', 'Venda fechada', 'Café', 6],
  ['Agropecuária Ribeirão Ltda', 'Agropecuária Ribeirão', 'Restinga - SP', '120', '03', 'Pedido para contrato', 'Soja'],
  ['Marcos Vinícius Teixeira', 'Fazenda Santa Clara', 'Ibiraci - MG', '47', '02', 'Contrato em validação', 'Café'],
  ['Helena Duarte', 'Fazenda Monte Alegre', 'Itirapuã - SP', '26', '03', 'Contrato validado', 'Café'],
  ['Geraldo Nunes', 'Fazenda Boa Esperança', 'Franca - SP', '60', '02', 'Contrato assinado', 'Café'],
  ['Cooperativa Serra Azul', 'Fazenda Serra Azul', 'Claraval - MG', '90', '03', 'Projeto executivo', 'Café'],
  ['Fernando Castro', 'Café Vale Verde', 'Cássia - MG', '35', '02', 'Em expedição', 'Café'],
  ['Rosana Pires', 'Fazenda Primavera', 'Patrocínio Paulista - SP', '22', '03', 'Material enviado', 'Café'],
  ['Valdir Moreira', 'Sítio Pedra Branca', 'Restinga - SP', '15', '02', 'Perdido', 'Milho']];
function semear(){
  const P = (cod, o) => { const r = chamar({...o, codigo:cod, pin:PIN}); if(!r.ok) throw new Error((o.acao === 'fluxoAcao' ? o.tipo : o.acao) + ': ' + r.erro); return r; };
  const C = E.abas['Consultores']; C.splice(1); PESSOAS.forEach(p => C.push([p[1], p[0], PIN, 'Sim', '', p[2]]));
  E.seed = {clientes:{}};
  CLIENTES.forEach(([cli, prop, mun, area, cons, alvo, cultura, dias]) => {
    const dados = JSON.stringify({v:2, form:{data:new Date().toISOString().slice(0, 10), consultor:PESSOAS.find(p => p[0] === cons)[1], nome:cli, propriedade:prop, municipio:mun,
      area, tipoOrc:'Orçamento', modalidade:'Gotejamento', cultura, sistema:'Fixo'}, items:[]});
    const N = P(cons, {acao:'salvar', numero:'', hash:'h' + Math.random().toString(36).slice(2), fmt:'json', dados,
      resumo:{consultor:PESSOAS.find(p => p[0] === cons)[1], cliente:cli, propriedade:prop, municipio:mun, area, tipo:'Orçamento', modalidade:'Gotejamento', cultura, sistema:'Fixo'}}).numero;
    E.seed.clientes[N] = {cliente:cli, propriedade:prop, inicio:alvo, consultor:cons};
    const up = (cod, dest, nome, bytes, mime) => P(cod, {acao:'upload', numero:N, destino:dest, nome, mime:mime || '', b64:b64(bytes)}).arquivo.id;
    const A = (cod, tipo, o) => P(cod, {acao:'fluxoAcao', numero:N, tipo, ...(o || {})});
    const passos = RAMO[alvo] ? CADEIA.slice(0, CADEIA.indexOf(RAMO[alvo][0]) + 1).concat([alvo]) : CADEIA.slice(0, CADEIA.indexOf(alvo) + 1);
    passos.forEach(st => {
      switch(st){
        case 'Enviado à engenharia':
          P(cons, {acao:'enviarEng', numero:N, arquivos:[up(cons, 'consultor', N + '.pdf', pdf('Protocolo ' + N, ['Cliente: ' + cli, 'Propriedade: ' + prop, 'Município: ' + mun, 'Área: ' + area + ' ha', 'Cultura: ' + cultura]), 'application/pdf'),
            up(cons, 'consultor', N + '.kml', enc.encode('<?xml version="1.0"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>' + N + ' (ensaio)</name></Document></kml>'))], texto:'Cliente quer a proposta em até 10 dias.'}); break;
        case 'Em orçamento': A('04', 'assumir'); break;
        case 'Pendência com consultor': A('04', 'pedirInfo', {texto:'Qual a vazão do poço e a distância até a lavoura? Se puder, mande foto da bomba atual.'}); break;
        case 'Aguardando validação': A('04', 'enviarValidacao', {arquivos:[up('04', 'trabalho', 'Orçamento.csv', ORC(cli), 'text/csv')], texto:'Considerei filtro de disco e bomba de 15 cv.'}); break;
        case 'Ajustes solicitados': A('01', 'devolver', {texto:'Aba Tubulação: trocar o PVC DN75 por DN100 na linha principal.'}); break;
        case 'Liberado ao consultor': A('01', 'aprovar', {arquivos:[up('01', 'liberado', 'Proposta técnica.pdf', pdf('Proposta técnica', ['Cliente: ' + cli, 'Sistema: gotejamento', 'Área: ' + area + ' ha', 'Validade: 15 dias']), 'application/pdf')], texto:'Pode mandar ao cliente.'}); break;
        case 'Proposta enviada': A(cons, 'proposta', {texto:'Apresentada ao cliente na fazenda.'}); break;
        case 'Venda fechada': A(cons, 'resultado', {resultado:'Venda fechada', texto:'Fechou com entrada de 30%.'}); break;
        case 'Perdido': A(cons, 'resultado', {resultado:'Perdido', texto:'Cliente achou caro, vai esperar a próxima safra.'}); break;
        case 'Pedido para contrato': A(cons, 'enviarPedido', {arquivos:[up(cons, 'pedido', 'Pedido assinado.pdf', pdf('Pedido de venda', ['Cliente: ' + cli, 'Entrada: 30%', 'Saldo: 3 parcelas']), 'application/pdf')], texto:'Entrega prevista para março.'}); break;
        case 'Contrato em validação': A('05', 'enviarContrato', {arquivos:[up('05', 'contrato', 'Contrato ' + prop + '.pdf', pdf('Contrato (minuta)', ['Contratante: ' + cli, 'Objeto: sistema de irrigação', 'Prazo: 60 dias']), 'application/pdf')]}); break;
        case 'Contrato validado': A('01', 'aprovarContrato', {texto:'Pode colher as assinaturas.'}); break;
        case 'Contrato assinado': A('05', 'concluirContrato', {texto:'Assinado pelo cliente.'}); break;
        case 'Projeto executivo': A('01', 'iniciarExecutivo'); up('01', 'executivo', 'Lista final de materiais.csv', LISTA(cli), 'text/csv'); break;
        case 'Em expedição': { const L = Object.values(E.arquivos).find(a => a.nome === 'Lista final de materiais.csv' && !a.trashed && E.pastas[a.pai] && E.pastas[a.pai].nome === '07 Executivo' && caminho(a.pai).indexOf(N) >= 0);
          A('01', 'enviarExpedicao', {arquivos:[L.id], texto:'Entregar na fazenda; frete CIF.'}); break; }
        case 'Expedição parcial': A('06', 'registrarExpedicao', {itens:{pvcPri:{st:'ok'}, pvcSec:{st:'ok'}, bombas:{st:'parc', obs:'bomba chega na sexta'}, outros:{st:'na'}}, texto:'Primeiro caminhão saiu hoje.'}); break;
        case 'Material enviado': A('06', 'confirmarExpedicao', {itens:{bombas:{st:'ok'}, conexoes:{st:'ok'}, emissores:{st:'ok'}, filtros:{st:'ok'}}, texto:'Tudo entregue na fazenda.'}); break;
      }
    });
    if(dias) envelhecerNum(N, dias);
  });
  try{ FN.alertasDiarios(); }catch(e){}
}
function caminho(id){ const n = []; let p = E.pastas[id]; for(let i = 0; p && i < 12; i++){ n.unshift(p.nome); p = E.pastas[p.pai]; } return n.join('/'); }
const menosDias = (s, d) => { const m = /^(\d{4})-(\d{2})-(\d{2})(.*)$/.exec(String(s || '')); if(!m) return s;
  const x = new Date(+m[1], +m[2] - 1, +m[3]); x.setDate(x.getDate() - d); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}${m[4]}`; };
function envelhecerNum(N, d){
  (E.abas['Andamento'] || []).forEach((r, i) => { if(i && (!N || r[0] === N)) r[3] = menosDias(r[3], d); });
  (E.abas['Linha do tempo'] || []).forEach((r, i) => { if(i && (!N || r[0] === N)) r[1] = menosDias(r[1], d); });
  (E.abas['Fluxo'] || []).forEach((r, i) => { if(i && (!N || r[0] === N)){ r[4] = menosDias(r[4], d); r[5] = menosDias(r[5], d); r[7] = menosDias(r[7], d); } });
}

/* ---------- 7. API que o app usa no lugar do fetch ---------- */
let pronto = null;
async function iniciar(){
  await carregarScript();
  E = await ler();
  if(!E || !E.seed){ estadoVazio(); FN.configurar(); semear(); await gravar();
    const ult = (E.abas['Linha do tempo'] || []).reduce((m, r, i) => i && r[1] > m ? r[1] : m, '');   // o que já veio pronto não aparece como "novidade"
    PESSOAS.forEach(p => localStorage.setItem('protocolo_bi_visto_' + p[0], ult)); }
}
window.Ensaio = {
  ativo:true, PIN, PESSOAS,
  async api(params){ await (pronto = pronto || iniciar()); const j = chamar(params); gravar(); if(!j.ok) throw new Error(j.erro || 'erro no ensaio'); return j; },
  async recomecar(){ await apagar(); SP.clear.call(localStorage); SP.clear.call(sessionStorage); location.href = location.pathname + '?ensaio'; },
  sair(){ location.href = location.pathname; },
  async passarDias(d){ await (pronto = pronto || iniciar()); envelhecerNum('', d); let n = 0; try{ n = FN.alertasDiarios(); }catch(e){} await gravar(); return n; },
  situacoes(){ const m = {}; (E && E.abas['Andamento'] || []).forEach((r, i) => { if(i) m[r[0]] = r[1]; }); return m; },
  estado:() => E, pronto:() => (pronto = pronto || iniciar())
};

/* ---------- 8. barra do ensaio + roteiro de missões ---------- */
const MISSOES = [
  {q:'02', t:'Criar um projeto novo', d:'Novo Projeto → dados do cliente → Finalizar e enviar à engenharia.', ir:'novo', ok:() => contaProt('02') > base('02')},
  {q:'04', st:'Enviado à engenharia', t:'Assumir um orçamento da fila', d:'Abra o protocolo e toque em "Assumir o orçamento".'},
  {q:'02', st:'Pendência com consultor', t:'Responder uma pendência', d:'A projetista fez uma pergunta: toque em "Responder ao projetista".'},
  {q:'04', st:'Em orçamento', t:'Enviar um orçamento para validação', d:'Envie um arquivo para 02 Trabalho e toque em "Enviar para validação".'},
  {q:'01', st:'Aguardando validação', t:'Validar um orçamento', d:'"Aprovar e liberar ao consultor" (escolha o PDF) ou "Devolver com ajustes".'},
  {q:'04', st:'Ajustes solicitados', t:'Corrigir e reenviar (V2)', d:'Leia o motivo na linha do tempo e envie a nova versão.'},
  {q:'02', st:'Liberado ao consultor', t:'Marcar a proposta como enviada', d:'Baixe o PDF liberado e toque em "Marcar proposta enviada".'},
  {q:'03', st:'Proposta enviada', t:'Registrar o resultado', d:'"Venda fechada / Perdido".'},
  {q:'02', st:'Venda fechada', t:'Anexar o pedido para contrato', d:'"Anexar pedido e enviar para contrato" com um PDF ou foto.'},
  {q:'05', st:'Pedido para contrato', t:'Fazer o contrato', d:'Baixe o pedido, envie o contrato e toque em "Enviar contrato para validação".'},
  {q:'01', st:'Contrato em validação', t:'Validar o contrato', d:'"Validar contrato" ou "Devolver contrato com ajustes".'},
  {q:'05', st:'Contrato validado', t:'Concluir o contrato assinado', d:'"Contrato assinado" (anexe o contrato assinado, se quiser).'},
  {q:'01', st:'Contrato assinado', t:'Iniciar o projeto executivo', d:'"Iniciar projeto executivo": cria a pasta 07 Executivo com a versão final.'},
  {q:'01', st:'Projeto executivo', t:'Enviar a lista final à expedição', d:'"Enviar lista para a expedição" com a lista em Excel.'},
  {q:'06', st:'Em expedição', t:'Registrar a expedição', d:'Marque os itens enviados ("Registrar andamento") e depois "Confirmar: todo o material enviado".'},
  {q:'07', t:'Ver os indicadores na Gestão', d:'Tela inicial → Gestão (PIN ' + PIN + '). Veja o funil e a planilha de projetos.', ir:'gestao', ok:() => localStorage.getItem('ens_gestao') === '1'},
  {q:'01', t:'Ver os alertas de atraso', d:'Toque em "⏰ +3 dias úteis" na barra: os parados ficam em vermelho e chega o alerta.', ok:() => (E && (E.abas['Linha do tempo'] || []).filter(r => r[4] === 'alerta').length > (E.seed.alertas0 || 0))}];
const contaProt = c => (E && E.abas['Protocolos'] || []).filter((r, i) => i && r[4] === c && r[1] === '0').length;
const base = c => (E && E.seed && E.seed.base && E.seed.base[c]) || 0;
function numDe(st){ return E && E.seed ? Object.keys(E.seed.clientes).find(n => E.seed.clientes[n].inicio === st) : ''; }
function feita(m){ if(m.ok) return !!m.ok(); const n = numDe(m.st); return !!n && Ensaio.situacoes()[n] !== m.st; }
const nomeDe = c => (PESSOAS.find(p => p[0] === c) || [])[1] || c;
const perfilDe = c => (PESSOAS.find(p => p[0] === c) || [])[2] || '';
function trocar(cod, destino){
  localStorage.setItem('protocolo_bi_eu', cod); sessionStorage.removeItem('protocolo_bi_adm');
  if(destino) sessionStorage.setItem('ens_ir', destino); else sessionStorage.removeItem('ens_ir');
  history.replaceState(null, '', location.pathname + '?ensaio' + (destino && destino[0] === '#' ? destino : ''));
  location.reload();
}
const CSS = `#ensBar{position:sticky;top:0;z-index:900;background:repeating-linear-gradient(45deg,#fff3cd,#fff3cd 14px,#ffe8a1 14px,#ffe8a1 28px);border-bottom:2px solid #f0b400;
  display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 12px;font-size:.84rem;color:#5d4300}
#ensBar b.t{font-size:.9rem;letter-spacing:.02em}#ensBar select{font:inherit;padding:4px 6px;border-radius:8px;border:1px solid #d9a800;background:#fff;max-width:260px}
#ensBar button{font:inherit;font-weight:700;border:1px solid #d9a800;background:#fff;border-radius:8px;padding:4px 10px;cursor:pointer;color:#5d4300}
#ensBar button:hover{background:#fffaf0}#ensBar .sp{flex:1}#ensBar small{color:#7a5c00}
#ensRot{position:fixed;right:12px;top:112px;width:min(430px,calc(100vw - 24px));max-height:calc(100vh - 130px);overflow:auto;background:#fff;border:2px solid #f0b400;border-radius:14px;
  box-shadow:0 10px 30px rgba(0,0,0,.25);z-index:950;padding:12px 14px;display:none}#ensRot.on{display:block}
#ensRot h3{font-size:1rem;color:#5d4300;display:flex;align-items:center;gap:8px}#ensRot h3 .x{margin-left:auto;border:0;background:none;font-size:1.1rem;cursor:pointer}
.ensM{display:grid;grid-template-columns:24px minmax(0,1fr) auto;gap:4px 8px;align-items:start;padding:8px 0;border-top:1px solid #f3e6c0;font-size:.83rem}
.ensM .ck{font-size:1rem;line-height:1.2}.ensM b{display:block}.ensM small{color:#6b5a2e;display:block}.ensM .qm{font-size:.72rem;font-weight:800;color:#fff;border-radius:9px;padding:1px 7px;display:inline-block;margin-bottom:2px}
.ensM.ok{opacity:.55}.ensM button{font:inherit;font-size:.78rem;font-weight:700;border:1px solid #d9a800;background:#fffaf0;border-radius:8px;padding:4px 9px;cursor:pointer;white-space:nowrap}
.ensProg{height:8px;background:#f3e6c0;border-radius:5px;overflow:hidden;margin:8px 0 2px}.ensProg i{display:block;height:100%;background:#2e7d32}`;
const COR = {Admin:'#6a1b9a', Consultor:'#1565c0', Projetista:'#e65100', Contratos:'#00796b', 'Expedição':'#8d6e00', Gestor:'#455a64'};
function montarBarra(){
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const eu = localStorage.getItem('protocolo_bi_eu') || '01';
  const bar = document.createElement('div'); bar.id = 'ensBar';
  bar.innerHTML = `<b class="t">&#129514; MODO ENSAIO</b><small>nada vai para a planilha real · PIN de todos: <b>${PIN}</b></small>
    <span class="sp"></span><label>Você está como <select id="ensEu">${PESSOAS.map(p => `<option value="${p[0]}"${p[0] === eu ? ' selected' : ''}>${p[1]} — ${p[2]}</option>`).join('')}</select></label>
    <button id="ensRotB">&#128203; Roteiro <span id="ensCnt"></span></button><button id="ensDias" title="Simula 3 dias úteis sem ninguém agir: os parados ficam em vermelho e o alerta diário roda">&#9200; +3 dias úteis</button>
    <button id="ensReset" title="Apaga o ensaio e começa de novo com os clientes fictícios">&#8634; Recomeçar</button><button id="ensSair">Sair do ensaio</button>`;
  const hd = document.querySelector('header'); hd.parentNode.insertBefore(bar, hd.nextSibling);
  const rot = document.createElement('div'); rot.id = 'ensRot'; document.body.appendChild(rot);
  document.getElementById('ensEu').onchange = e => trocar(e.target.value);
  document.getElementById('ensRotB').onclick = () => { rot.classList.toggle('on'); if(rot.classList.contains('on')) desenharRoteiro(); };
  document.getElementById('ensReset').onclick = () => { if(confirm('Recomeçar o ensaio?\n\nTudo o que você fez no ensaio é apagado e os clientes fictícios voltam ao início.')) Ensaio.recomecar(); };
  document.getElementById('ensSair').onclick = () => Ensaio.sair();
  document.getElementById('ensDias').onclick = async () => { const n = await Ensaio.passarDias(5);
    alert(n ? `Passaram 3 dias úteis. ${n} alerta(s) de etapa parada foram enviados.` : 'Passaram 3 dias úteis. Os projetos parados aparecem em vermelho.' + ([0, 6].includes(new Date().getDay()) ? '\n(Hoje é fim de semana: o alerta diário só roda em dias úteis.)' : ''));
    location.reload(); };
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href*="drive.google.com/ensaio"]'); if(a){ e.preventDefault();
    alert('No ensaio não existe pasta no Google Drive: os arquivos ficam guardados só neste aparelho.\nUse os botões ⬇ para baixar.'); } }, true);
  Ensaio.pronto().then(() => { if(E.seed && !E.seed.base){ E.seed.base = {}; PESSOAS.forEach(p => { E.seed.base[p[0]] = contaProt(p[0]); }); E.seed.alertas0 = (E.abas['Linha do tempo'] || []).filter(r => r[4] === 'alerta').length; gravar(); } contar(); });
}
function contar(){ const n = MISSOES.filter(feita).length, el = document.getElementById('ensCnt'); if(el) el.textContent = `(${n}/${MISSOES.length})`; return n; }
function desenharRoteiro(){
  const rot = document.getElementById('ensRot'), n = contar();
  rot.innerHTML = `<h3>&#128203; Roteiro do ensaio <button class="x" title="Fechar">&#10005;</button></h3>
    <div class="ensProg"><i style="width:${Math.round(n / MISSOES.length * 100)}%"></i></div><small>${n} de ${MISSOES.length} missões feitas · cada missão já tem um cliente fictício esperando na etapa certa</small>
    ${MISSOES.map((m, i) => { const ok = feita(m), num = m.st ? numDe(m.st) : '', cli = num ? E.seed.clientes[num] : null;
      return `<div class="ensM${ok ? ' ok' : ''}"><span class="ck">${ok ? '&#9989;' : '&#11036;'}</span><div><span class="qm" style="background:${COR[perfilDe(m.q)]}">${nomeDe(m.q)} · ${perfilDe(m.q)}</span>
        <b>${i + 1}. ${m.t}</b>${cli ? `<small>${num} — ${cli.propriedade} (${cli.cliente})</small>` : ''}<small>${m.d}</small></div>
        <button data-i="${i}">${ok ? 'Ver' : 'Fazer'} &rsaquo;</button></div>`; }).join('')}`;
  rot.querySelector('.x').onclick = () => rot.classList.remove('on');
  rot.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { const m = MISSOES[+b.dataset.i], num = m.st ? numDe(m.st) : '';
    trocar(m.q, num ? '#p=' + encodeURIComponent(num) : m.ir || ''); });
}
function aoCarregar(){
  montarBarra();
  if(typeof window.irPara === 'function'){ const ir0 = window.irPara; window.irPara = function(v){ if(v === 'gestao') localStorage.setItem('ens_gestao', '1'); return ir0.apply(this, arguments); }; }
  const ir = sessionStorage.getItem('ens_ir'); sessionStorage.removeItem('ens_ir');
  if(ir === 'novo') setTimeout(() => { try{ hNovo(); }catch(e){} }, 900);
  if(ir === 'gestao') setTimeout(() => { try{ hGestao(); }catch(e){} }, 900);
  setInterval(contar, 4000);
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aoCarregar); else aoCarregar();
})();
