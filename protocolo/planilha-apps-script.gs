/**
 * Protocolo de Projetos — Bolsa Irriga
 * Planilha online: numeração única de protocolos + histórico de revisões.
 *
 * NÚMERO:  BI-NN-AAMM-SEQ   ex.: BI-01-2612-07
 *          BI = Bolsa Irriga · NN = número do consultor (aba Consultores, 01, 02…) · AAMM = ano/mês
 *          SEQ = sequência do consultor no mês
 * REVISÃO: alterações reenviadas mantêm o número e ganham revisão: BI-01-2612-07 R1, R2…
 * (v3) Códigos antigos em letras (JP, AA…) viram números na ordem da aba Consultores e os protocolos
 *      já gravados são renumerados sozinhos (planilha + nome dos arquivos); o número antigo continua aceito.
 * (v4) PERFIS e ANDAMENTO:
 *  - Aba Consultores ganhou a coluna "Perfil": Consultor (só os próprios protocolos), Gestor (vê o painel de Gestão)
 *    e Admin (Gestão + Gerenciar arquivos: abre/baixa protocolos de todos e muda o andamento).
 *    Na 1ª execução todos viram "Consultor", menos o código 01, que vira "Admin" (se ninguém for Admin ainda).
 *  - Aba "Andamento": histórico de situação de cada protocolo (Recebido → Em projeto → … → Venda fechada/Perdido).
 *    Cada mudança é uma linha nova (nunca apaga) — a situação atual é a última linha do número.
 *  - (v5) O consultor também pode marcar a situação dos próprios protocolos (em "Modificar Existente"); Admin marca de todos.
 *  - (v6) Usuários cadastrados pelo app (tela "Usuários"): Admin cadastra qualquer perfil; Gestor cadastra só Consultor.
 *    O código é gerado sozinho (próximo número livre, nunca reaproveitado). Nome não muda depois (os protocolos usam o nome).
 *  - (v7) Cada usuário troca o próprio PIN no app ("Trocar meu PIN", na tela inicial). O PIN novo continua visível
 *    na coluna PIN da aba Consultores (para o Admin consultar) e a coluna G "PIN trocado em" mostra quando foi trocado.
 *  - (v8) AVISOS: quando outra pessoa (Admin) muda a situação para uma das situações de AVISAR_EMAIL ("Proposta enviada"),
 *    o consultor dono do protocolo recebe um E-MAIL automático (e-mail da aba Consultores, coluna E).
 *    A aba Andamento ganhou a coluna F "Aviso" (e-mail enviado / sem e-mail cadastrado / falha).
 *    No app, a tela inicial mostra as novidades (mudanças feitas por outras pessoas nos protocolos do consultor).
 *    1ª vez: execute a função "testarEmail" no editor para AUTORIZAR o envio de e-mails (manda um teste para você).
 *  - Aba Protocolos ganhou as colunas Modalidade, Cultura e Sistema (preenchidas sozinhas para os já gravados).
 *
 * ARMAZENAMENTO (v2):
 *  - A planilha guarda só o ÍNDICE (uma linha leve por revisão) → continua rápida com o passar dos anos.
 *  - Cada revisão vira um arquivo compactado na pasta "Dados" (ao lado da planilha): "BI-01-2612-07 R1.json.gz".
 *  - Backup automático semanal da planilha na pasta "Backups" (mantém as 12 últimas cópias).
 *  - Protocolos salvos no formato antigo (JSON dentro da planilha) são migrados sozinhos para arquivos.
 *
 * INSTALAÇÃO / ATUALIZAÇÃO (pelo gestor):
 *  1. Extensões → Apps Script na planilha. Apague o conteúdo e cole ESTE arquivo inteiro. SALVE (Ctrl+S).
 *  2. Escolha a função "configurar" e clique em Executar → autorize (inclui acesso ao Drive para criar os arquivos).
 *     Cria/atualiza as abas, as pastas Dados e Backups, migra o formato antigo e liga o backup semanal.
 *  3. Na aba Consultores: Nome, Código (número 01, 02… — único e NUNCA reaproveitado), PIN (4 a 6 dígitos), Ativo (Sim/Não).
 *  4. 1ª vez: Implementar → Nova implementação → App da Web (Executar como: Eu · Quem tem acesso: Qualquer pessoa).
 *     Atualização: Implementar → Gerir implementações → lápis (editar) → Versão: "Nova versão" → Implementar.
 *     (a URL /exec continua a mesma)
 */
const ABA_P = 'Protocolos', ABA_C = 'Consultores';
const ABA_A = 'Andamento';
const CAB_P = ['Número','Revisão','Número completo','Consultor','Código','Cliente','Propriedade','Município','Área (ha)','Tipo','Data do protocolo','Salvo em','Hash','Arquivo (ID)','Arquivo (link)','Modalidade','Cultura','Sistema'];
const CAB_C = ['Nome','Código','PIN','Ativo','E-mail','Perfil'];
const CAB_A = ['Número','Situação','Responsável','Atualizado em','Observação','Aviso'];
const PERFIS = ['Consultor','Gestor','Admin'];
const STATUS = ['Recebido','Em projeto','Projeto concluído','Proposta enviada','Venda fechada','Perdido','Cancelado'];
const N_COLS = CAB_P.length;   // 18 (A..R)
const COL_ARQ = 14;            // coluna N
const N_INDICE = 13;           // colunas A..M = índice
const MANTER_BACKUPS = 12;
/* v8: situações que mandam e-mail ao consultor quando OUTRA pessoa marca (acrescente outras se quiser, ex.: 'Projeto concluído') */
const AVISAR_EMAIL = ['Proposta enviada'];
const APP_URL = 'https://jpbolsairriga-lgtm.github.io/adutora/protocolo/protocolo.html';

/* planilha usada: a do próprio script (Extensões → Apps Script) ou, se o script foi criado solto,
   uma planilha "Protocolos Bolsa Irriga" criada automaticamente no seu Drive. */
function planilha(){
  const a = SpreadsheetApp.getActive(); if(a) return a;
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('PLANILHA_ID');
  if(id){ try{ return SpreadsheetApp.openById(id); }catch(e){} }
  const ss = SpreadsheetApp.create('Protocolos Bolsa Irriga'); props.setProperty('PLANILHA_ID', ss.getId()); return ss;
}
/* pastas "Dados" e "Backups" ficam na mesma pasta da planilha */
function pastaBase(){
  const it = DriveApp.getFileById(planilha().getId()).getParents();
  return it.hasNext() ? it.next() : DriveApp.getRootFolder();
}
function subpasta(nome){
  const props = PropertiesService.getScriptProperties(), k = 'PASTA_' + nome, id = props.getProperty(k);
  if(id){ try{ const f = DriveApp.getFolderById(id); if(!f.isTrashed()) return f; }catch(e){} }
  const base = pastaBase(), it = base.getFoldersByName(nome);
  const f = it.hasNext() ? it.next() : base.createFolder(nome);
  props.setProperty(k, f.getId()); return f;
}

/* ---------- configuração (rodar manualmente uma vez, e a cada atualização do script) ---------- */
function configurar(){
  garantirAbas();
  subpasta('Dados'); subpasta('Backups');
  instalarBackup();
  backupSemanal();
  Logger.log('Planilha pronta: ' + planilha().getUrl());
  Logger.log('Arquivos dos protocolos: ' + subpasta('Dados').getUrl());
  Logger.log('Backups semanais: ' + subpasta('Backups').getUrl());
}
function garantirAbas(){
  const ss = planilha();
  let c = ss.getSheetByName(ABA_C);
  if(!c) c = ss.insertSheet(ABA_C);
  if(c.getLastRow() === 0){
    c.getRange('A:F').setNumberFormat('@');
    c.appendRow(CAB_C); c.appendRow(['Nome do Consultor','01','1234','Sim','','Admin']); c.setFrozenRows(1);
  } else if(c.getRange(1, 6).getDisplayValue() !== 'Perfil'){
    criarPerfis(c);                              // v4: coluna Perfil
  }
  let p = ss.getSheetByName(ABA_P);
  if(!p) p = ss.insertSheet(ABA_P);
  if(p.getLastRow() === 0){
    p.getRange('A:R').setNumberFormat('@');
    p.appendRow(CAB_P); p.setFrozenRows(1);
  } else if(p.getRange(1, COL_ARQ).getDisplayValue() !== CAB_P[COL_ARQ-1]){
    migrar(p);                                   // formato antigo → arquivos
  }
  if(p.getRange(1, 16).getDisplayValue() !== CAB_P[15]) completar(p);   // v4: Modalidade/Cultura/Sistema
  let a = ss.getSheetByName(ABA_A);
  if(!a){ a = ss.insertSheet(ABA_A); a.getRange('A:F').setNumberFormat('@'); a.appendRow(CAB_A); a.setFrozenRows(1); }
  else if(a.getRange(1, 6).getDisplayValue() !== 'Aviso') a.getRange(1, 6).setValue('Aviso');   // v8
  renumerar(c, p);                               // códigos em letras → números (BI-NN-…)
}
/* v4: coluna Perfil (Consultor / Gestor / Admin) com lista suspensa */
function criarPerfis(c){
  c.getRange(1, 6).setValue('Perfil');
  const n = c.getLastRow();
  if(n >= 2){
    const v = c.getRange(2, 1, n-1, 6).getDisplayValues();
    const temAdm = v.some(r => /^adm/i.test(String(r[5]).trim()));
    c.getRange(2, 6, n-1, 1).setValues(v.map(r => [String(r[5]).trim() || (!temAdm && normCod(r[1]) === '01' ? 'Admin' : 'Consultor')]));
  }
  try{ c.getRange('F2:F').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(PERFIS, true).setAllowInvalid(false).build()); }catch(e){}
}
function perfilDe(x){ x = String(x || '').trim(); return /^adm/i.test(x) ? 'Admin' : /^ges/i.test(x) ? 'Gestor' : 'Consultor'; }
/* v4: preenche Modalidade/Cultura/Sistema dos protocolos já gravados lendo os arquivos */
function completar(sh){
  sh.getRange(1, 16, 1, 3).setValues([CAB_P.slice(15)]);
  const n = sh.getLastRow(); if(n < 2) return;
  sh.getRange(2, COL_ARQ, n-1, 1).getDisplayValues().forEach((r, i) => {
    const id = String(r[0] || ''); if(!id || id.charAt(0) === '{') return;
    try{
      const d = JSON.parse(Utilities.ungzip(DriveApp.getFileById(id).getBlob().setContentType('application/x-gzip')).getDataAsString('UTF-8'));
      const f = d.form || {};
      sh.getRange(i+2, 16, 1, 3).setNumberFormat('@').setValues([[f.modalidade || '', f.cultura || '', f.sistema || '']]);
    }catch(e){}
  });
}
/* números de consultor sempre com 2 dígitos: "1" → "01" */
function normCod(x){ const s = String(x == null ? '' : x).trim().toUpperCase(); return /^\d+$/.test(s) ? (s.length < 2 ? '0' + s : s) : s; }
function pad2(n){ const s = String(n); return s.length < 2 ? '0' + s : s; }
/* v3: consultores com código em letras ganham número (ordem da aba) e os protocolos deles são renumerados:
   JP-2611-01 → BI-01-2611-01 (planilha + nome do arquivo). O mapa antigo→novo fica guardado p/ aceitar o número velho. */
function renumerar(c, p){
  const n = c.getLastRow(); if(n < 2) return;
  const cods = c.getRange(2, 2, n-1, 1).getDisplayValues().map(r => String(r[0]).trim().toUpperCase());
  if(!cods.some(x => x && !/^\d+$/.test(x))) return;
  let max = 0; cods.forEach(x => { if(/^\d+$/.test(x)) max = Math.max(max, parseInt(x, 10)); });
  const mapa = {};
  const novos = cods.map(x => { if(!x || /^\d+$/.test(x)) return [x ? normCod(x) : x]; if(!mapa[x]) mapa[x] = pad2(++max); return [mapa[x]]; });
  c.getRange(2, 2, n-1, 1).setNumberFormat('@').setValues(novos);
  const props = PropertiesService.getScriptProperties();
  let renum = {}; try{ renum = JSON.parse(props.getProperty('RENUM') || '{}'); }catch(e){}
  const m = p.getLastRow();
  if(m >= 2){
    const vals = p.getRange(2, 1, m-1, COL_ARQ).getDisplayValues();
    vals.forEach((r, i) => {
      const novo = mapa[String(r[4]).trim().toUpperCase()]; if(!novo) return;
      const g = /^[A-Z]+-(\d{4})-(\d+)$/.exec(String(r[0]).trim());
      const numero = g ? 'BI-' + novo + '-' + g[1] + '-' + pad2(parseInt(g[2], 10)) : r[0];
      if(g) renum[String(r[0]).trim()] = numero;
      const rev = Number(r[1]) || 0, completo = numero + (rev ? ' R' + rev : '');
      p.getRange(i+2, 1, 1, 5).setNumberFormat('@').setValues([[numero, String(rev), completo, r[3], novo]]);
      const arq = String(r[COL_ARQ-1] || '');
      if(arq && arq.charAt(0) !== '{'){ try{ DriveApp.getFileById(arq).setName(completo + '.json.gz'); }catch(e){} }
    });
  }
  props.setProperty('RENUM', JSON.stringify(renum));
  Logger.log('Consultores renumerados: ' + JSON.stringify(mapa) + ' · protocolos: ' + JSON.stringify(renum));
}
/* número no formato antigo (JP-2611-01) → novo (BI-01-2611-01) */
function traduzir(numero){
  numero = String(numero || '').trim(); if(!numero) return numero;
  try{ const r = JSON.parse(PropertiesService.getScriptProperties().getProperty('RENUM') || '{}'); return r[numero] || numero; }catch(e){ return numero; }
}
/* move o JSON que ficava nas colunas N, O, P… para arquivos .json.gz e deixa só o ID/link */
function migrar(sh){
  const n = sh.getLastRow(), lc = Math.max(sh.getLastColumn(), COL_ARQ+1);
  if(n >= 2){
    const vals = sh.getRange(2, 1, n-1, lc).getValues();
    vals.forEach((r, i) => {
      const json = r.slice(COL_ARQ-1).map(String).join('');
      if(!json || json.charAt(0) !== '{') return;
      const f = gravarArquivo(String(r[2] || r[0]), json, 'json');
      sh.getRange(i+2, COL_ARQ, 1, lc-COL_ARQ+1).clearContent();
      sh.getRange(i+2, COL_ARQ, 1, 2).setValues([[f.getId(), f.getUrl()]]);
    });
  }
  sh.getRange(1, 1, 1, 15).setValues([CAB_P.slice(0, 15)]);
}
function gravarArquivo(nome, dados, fmt){
  const pasta = subpasta('Dados'), arq = nome + '.json.gz';
  const blob = fmt === 'gz64'
    ? Utilities.newBlob(Utilities.base64Decode(dados), 'application/gzip', arq)
    : Utilities.gzip(Utilities.newBlob(dados, 'application/json', nome + '.json'), arq);
  return pasta.createFile(blob);
}

/* ---------- backup semanal da planilha (segunda-feira, 3h) ---------- */
function backupSemanal(){
  const ss = planilha(), pasta = subpasta('Backups');
  const nome = ss.getName() + ' - backup ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  DriveApp.getFileById(ss.getId()).makeCopy(nome, pasta);
  const lista = [], it = pasta.getFiles();
  while(it.hasNext()){ const f = it.next(); if(f.getName().indexOf(' - backup ') > 0) lista.push(f); }
  lista.sort((a, b) => b.getDateCreated() - a.getDateCreated());
  lista.slice(MANTER_BACKUPS).forEach(f => f.setTrashed(true));
}
function instalarBackup(){
  ScriptApp.getProjectTriggers().forEach(t => { if(t.getHandlerFunction() === 'backupSemanal') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('backupSemanal').timeBased().everyWeeks(1).onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(3).create();
}

/* ---------- API do app ---------- */
function doGet(e){ return saida(rotear((e && e.parameter) || {})); }
function doPost(e){ let p = {}; try{ p = JSON.parse(e.postData.contents); }catch(err){} return saida(rotear(p)); }
function saida(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function rotear(p){
  try{
    garantirAbas();
    switch(p.acao){
      case 'consultores': return {ok:true, versao:8, status:STATUS, consultores: consultores().filter(c=>c.ativo).map(c=>({nome:c.nome, codigo:c.codigo, perfil:c.perfil}))};
      case 'lista':  autenticar(p); return {ok:true, protocolos: listar(cod(p))};
      case 'abrir':
        if(p.admCodigo){ autenticarPerfil(p, ['Admin']); return abrir(null, traduzir(p.numero), String(p.gz||'') === '1', p.rev); }
        autenticar(p); return abrir(cod(p), traduzir(p.numero), String(p.gz||'') === '1', p.rev);
      case 'salvar':
        if(p.admCodigo) autenticarPerfil(p, ['Admin']); else autenticar(p);
        return salvar(p, !!p.admCodigo);
      case 'trocarPin':     return trocarPin(p, autenticar(p));
      case 'usuarioNovo':   return usuarioNovo(p, autenticarPerfil(p, ['Gestor','Admin']));
      case 'usuarioEditar': return usuarioEditar(p, autenticarPerfil(p, ['Gestor','Admin']));
      case 'painel': return painel(autenticarPerfil(p, ['Gestor','Admin']));
      case 'avisos': return avisos(autenticar(p), p.desde);
      case 'status':
        if(p.admCodigo) return mudarStatus(p, autenticarPerfil(p, ['Admin']));
        { const c = autenticar(p), u = ultimaRevisao(linhas(), traduzir(p.numero));      // v5: consultor marca a situação dos SEUS protocolos
          if(!u) throw new Error('Protocolo ' + p.numero + ' não encontrado');
          if(u.codigo !== c.codigo) throw new Error('Este protocolo pertence a outro consultor');
          return mudarStatus(p, c); }
    }
    return {ok:false, erro:'Ação inválida'};
  }catch(err){ return {ok:false, erro: String((err && err.message) || err)}; }
}
function cod(p){ return normCod(p.codigo); }

function consultores(){
  const sh = planilha().getSheetByName(ABA_C);
  return sh.getDataRange().getDisplayValues().slice(1)
    .filter(r => r[0] && r[1])
    .map(r => ({nome:String(r[0]).trim(), codigo:normCod(r[1]), pin:String(r[2]).trim(), ativo:!/^n/i.test(String(r[3]||'Sim').trim()), email:String(r[4]||'').trim(), perfil:perfilDe(r[5])}));
}
/* v4: acesso de gestão — usuário (admCodigo/admPin) precisa ter um dos perfis */
function autenticarPerfil(p, perfis){
  const c = consultores().find(x => x.codigo === normCod(p.admCodigo));
  if(!c || !c.ativo) throw new Error('Usuário não cadastrado ou inativo na planilha');
  if(!c.pin || c.pin !== String(p.admPin||'').trim()) throw new Error('PIN inválido');
  if(perfis.indexOf(c.perfil) < 0) throw new Error('Acesso restrito ao perfil ' + perfis.join(' ou ') + ' (seu perfil: ' + c.perfil + ')');
  return c;
}
/* v6: cadastro de usuários pelo app. Gestor só cria/altera "Consultor" (não pode se promover nem mexer em Gestor/Admin) */
function validarPin(x){ x = String(x || '').trim(); if(!/^\d{4,6}$/.test(x)) throw new Error('O PIN precisa ter de 4 a 6 números'); return x; }
function validarEmail(x){ x = String(x || '').trim(); if(x && !/^[^\s@=]+@[^\s@]+\.[^\s@]+$/.test(x)) throw new Error('E-mail inválido'); return x; }
function validarPerfil(x, u){
  if(PERFIS.indexOf(x) < 0) throw new Error('Perfil inválido');
  if(u.perfil !== 'Admin' && x !== 'Consultor') throw new Error('Só um Admin pode dar o perfil ' + x);
  return x;
}
function chaveNome(s){ return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }
function usuarioNovo(p, u){
  const nome = String(p.nome || '').replace(/\s+/g, ' ').trim();
  if(nome.length < 3 || nome.length > 60 || !/^[A-Za-z\u00C0-\u00FF]/.test(nome)) throw new Error('Informe o nome do usuário');
  const pin = validarPin(p.novoPin), email = validarEmail(p.email), perfil = validarPerfil(String(p.perfil || 'Consultor'), u);
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const lista = consultores();
    const igual = lista.find(c => chaveNome(c.nome) === chaveNome(nome));
    if(igual) throw new Error('Já existe um usuário com este nome (código ' + igual.codigo + (igual.ativo ? '' : ', inativo') + ')');
    let max = 0;                                   // nunca reaproveita número: olha usuários (ativos ou não) e protocolos gravados
    lista.concat(linhas()).forEach(c => { if(/^\d+$/.test(c.codigo)) max = Math.max(max, parseInt(c.codigo, 10)); });
    const codigo = pad2(max + 1), sh = planilha().getSheetByName(ABA_C);
    sh.getRange(sh.getLastRow() + 1, 1, 1, 6).setNumberFormat('@').setValues([[nome, codigo, pin, 'Sim', email, perfil]]);
    return {ok:true, usuario:{nome:nome, codigo:codigo, ativo:true, perfil:perfil, email:email}};
  } finally { lock.releaseLock(); }
}
function usuarioEditar(p, u){                       // perfil, ativo, e-mail e (se informada) senha nova
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const alvo = normCod(p.codigo), c = consultores().find(x => x.codigo === alvo);
    if(!c) throw new Error('Usuário não encontrado');
    if(u.perfil !== 'Admin' && c.perfil !== 'Consultor') throw new Error('Só um Admin pode alterar um ' + c.perfil);
    const perfil = validarPerfil(String(p.perfil || c.perfil), u), email = validarEmail(p.email), ativo = String(p.ativo) !== 'Não';
    const pin = String(p.novoPin || '').trim() ? validarPin(p.novoPin) : c.pin;
    if(alvo === u.codigo && (!ativo || perfil !== u.perfil)) throw new Error('Você não pode desativar nem mudar o perfil do seu próprio usuário');
    const sh = planilha().getSheetByName(ABA_C);
    const i = sh.getDataRange().getDisplayValues().findIndex((r, k) => k > 0 && r[0] && normCod(r[1]) === alvo);
    sh.getRange(i + 1, 3, 1, 4).setNumberFormat('@').setValues([[pin, ativo ? 'Sim' : 'Não', email, perfil]]);
    return {ok:true, usuario:{nome:c.nome, codigo:alvo, ativo:ativo, perfil:perfil, email:email}};
  } finally { lock.releaseLock(); }
}
/* v7: o próprio usuário troca o PIN (precisa do PIN atual). Fica gravado na coluna PIN, como antes, + data na coluna G */
function trocarPin(p, c){
  const novo = validarPin(p.novoPin);
  if(novo === c.pin) throw new Error('O PIN novo é igual ao atual');
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const sh = planilha().getSheetByName(ABA_C);
    if(sh.getRange(1, 7).getDisplayValue() !== 'PIN trocado em') sh.getRange(1, 7).setValue('PIN trocado em');
    const i = sh.getDataRange().getDisplayValues().findIndex((r, k) => k > 0 && r[0] && normCod(r[1]) === c.codigo);
    const em = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    sh.getRange(i + 1, 3).setNumberFormat('@').setValue(novo);
    sh.getRange(i + 1, 7).setNumberFormat('@').setValue(em);
    return {ok:true, codigo:c.codigo, em:em};
  } finally { lock.releaseLock(); }
}
function autenticar(p){
  const c = consultores().find(x => x.codigo === cod(p));
  if(!c || !c.ativo) throw new Error('Consultor não cadastrado ou inativo na planilha');
  if(!c.pin || c.pin !== String(p.pin||'').trim()) throw new Error('PIN inválido');
  return c;
}
function linhas(){
  const sh = planilha().getSheetByName(ABA_P);
  const n = sh.getLastRow(); if(n < 2) return [];
  return sh.getRange(2, 1, n-1, N_COLS).getDisplayValues().map((r,i) => ({
    row:i+2, numero:r[0], rev:Number(r[1])||0, completo:r[2], consultor:r[3], codigo:normCod(r[4]), cliente:r[5], propriedade:r[6],
    municipio:r[7], area:r[8], tipo:r[9], data:r[10], salvo:r[11], hash:r[12], link:r[14], modalidade:r[15], cultura:r[16], sistema:r[17]}));
}
/* v4: andamento (histórico de situação) — a última linha de cada número é a situação atual */
function andamento(){
  const sh = planilha().getSheetByName(ABA_A); if(!sh) return [];
  const n = sh.getLastRow(); if(n < 2) return [];
  return sh.getRange(2, 1, n-1, 6).getDisplayValues().filter(r => r[0])
    .map(r => ({numero:r[0], status:r[1], resp:r[2], em:r[3], obs:r[4], aviso:r[5]}));
}
function situacoes(){ const m = {}; andamento().forEach(a => { m[a.numero] = a; }); return m; }
function painel(u){
  const adm = u.perfil === 'Admin';
  return {ok:true, usuario:{nome:u.nome, codigo:u.codigo, perfil:u.perfil}, status:STATUS,
    consultores: consultores().map(c => ({nome:c.nome, codigo:c.codigo, ativo:c.ativo, perfil:c.perfil, email:c.email})),
    andamento: andamento(),
    linhas: linhas().map(l => ({numero:l.numero, rev:l.rev, consultor:l.consultor, codigo:l.codigo, cliente:l.cliente, propriedade:l.propriedade,
      municipio:l.municipio, area:l.area, tipo:l.tipo, data:l.data, salvo:l.salvo, modalidade:l.modalidade, cultura:l.cultura, sistema:l.sistema,
      link: adm ? l.link : ''}))};
}
function mudarStatus(p, u){
  const numero = traduzir(p.numero), st = String(p.status || '').trim();
  if(STATUS.indexOf(st) < 0) throw new Error('Situação inválida: ' + st);
  if(!ultimaRevisao(linhas(), numero)) throw new Error('Protocolo ' + numero + ' não encontrado');
  const tz = Session.getScriptTimeZone(), em = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');
  const it = {numero:numero, status:st, resp:u.nome, em:em, obs:String(p.obs || '').slice(0, 500), aviso:''};
  const sh = planilha().getSheetByName(ABA_A);
  sh.appendRow([it.numero, it.status, it.resp, it.em, it.obs, '']);
  const lin = sh.getLastRow(), aviso = avisarConsultor(it, ultimaRevisao(linhas(), numero), u);
  if(aviso){ it.aviso = aviso.texto; sh.getRange(lin, 6).setValue(aviso.texto); }
  return {ok:true, item:it, aviso:aviso};
}
/* v8: e-mail ao consultor dono do protocolo quando OUTRA pessoa marca uma situação de AVISAR_EMAIL.
   Nunca impede a gravação da situação: se o e-mail falhar, só registra o motivo na coluna "Aviso". */
function avisarConsultor(it, l, u){
  if(!l || AVISAR_EMAIL.indexOf(it.status) < 0 || l.codigo === u.codigo) return null;
  const c = consultores().find(x => x.codigo === l.codigo);
  const nome = (c && c.nome) || l.consultor;
  if(!c || !c.email) return {enviado:false, para:nome, texto:'Sem e-mail cadastrado para ' + nome};
  const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
  const lin = (k, v) => v ? '<tr><td style="padding:4px 12px 4px 0;color:#5a6b7b">' + k + '</td><td style="padding:4px 0"><b>' + h(v) + '</b></td></tr>' : '';
  const assunto = it.status + ' — ' + l.numero + (l.cliente ? ' · ' + l.cliente : '');
  const corpo = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#1d2b36;max-width:560px">'
    + '<p>Olá, ' + h(nome.split(' ')[0]) + '!</p>'
    + '<p>O protocolo <b>' + h(l.numero) + '</b> mudou para <b style="color:#0b6aa2">' + h(it.status) + '</b>.</p>'
    + '<table style="border-collapse:collapse;font-size:14px">'
    + lin('Cliente', l.cliente) + lin('Propriedade', l.propriedade) + lin('Município', l.municipio) + lin('Área (ha)', l.area)
    + lin('Marcado por', it.resp) + lin('Em', it.em.slice(8, 10) + '/' + it.em.slice(5, 7) + '/' + it.em.slice(0, 4) + ' ' + it.em.slice(11, 16)) + lin('Observação', it.obs) + '</table>'
    + '<p style="margin-top:18px"><a href="' + APP_URL + '" style="background:#0b6aa2;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold">Abrir o Protocolo de Projetos</a></p>'
    + '<p style="color:#8a99a8;font-size:12px">Aviso automático do Protocolo de Projetos — Bolsa Irriga.</p></div>';
  try{
    MailApp.sendEmail({to:c.email, subject:assunto, htmlBody:corpo, name:'Protocolo de Projetos — Bolsa Irriga',
      body:'O protocolo ' + l.numero + ' mudou para ' + it.status + '. Cliente: ' + (l.cliente || '-') + '. Marcado por ' + it.resp + '. ' + APP_URL});
    return {enviado:true, para:nome, email:c.email, texto:'E-mail enviado para ' + c.email};
  }catch(err){
    return {enviado:false, para:nome, texto:'Falha no e-mail: ' + String((err && err.message) || err).slice(0, 150)};
  }
}
/* v8: novidades do consultor = mudanças de situação feitas por OUTRAS pessoas nos protocolos dele (últimos 60 dias) */
function avisos(c, desde){
  const dono = {}, info = {};
  linhas().forEach(l => { if(!dono[l.numero] || l.rev > dono[l.numero].rev) dono[l.numero] = l; });
  const lim = Utilities.formatDate(new Date(Date.now() - 60 * 864e5), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
  const corte = String(desde || '') > lim ? String(desde) : lim;
  const L = andamento().filter(a => dono[a.numero] && dono[a.numero].codigo === c.codigo && a.resp !== c.nome && a.em > corte)
    .sort((a, b) => b.em.localeCompare(a.em)).slice(0, 50)
    .map(a => { const l = dono[a.numero]; return {numero:a.numero, status:a.status, resp:a.resp, em:a.em, obs:a.obs, cliente:l.cliente, propriedade:l.propriedade}; });
  return {ok:true, avisos:L};
}
/* v8: execute UMA vez no editor (Executar → testarEmail) para autorizar o envio de e-mails; manda um teste para você mesmo */
function testarEmail(){
  const eu = Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(eu, 'Teste — avisos do Protocolo de Projetos', 'Os avisos por e-mail do Protocolo de Projetos estão funcionando. Cota de e-mails restante hoje: ' + MailApp.getRemainingDailyQuota());
  Logger.log('E-mail de teste enviado para ' + eu + ' · cota restante hoje: ' + MailApp.getRemainingDailyQuota());
}
function ultimaRevisao(L, numero){
  return L.filter(l => l.numero === numero).reduce((a,b) => (!a || b.rev > a.rev) ? b : a, null);
}
function listar(codigo){
  const m = {}, st = situacoes();
  linhas().filter(l => l.codigo === codigo).forEach(l => { if(!m[l.numero] || l.rev > m[l.numero].rev) m[l.numero] = l; });
  return Object.keys(m).map(k => m[k]).sort((a,b) => String(b.salvo).localeCompare(String(a.salvo)))
    .map(l => ({numero:l.numero, rev:l.rev, cliente:l.cliente, propriedade:l.propriedade, municipio:l.municipio, area:l.area, tipo:l.tipo, data:l.data, salvo:l.salvo,
      status:(st[l.numero] && st[l.numero].status) || 'Recebido'}));
}
function abrir(codigo, numero, aceitaGz, rev){   // codigo null = Admin (qualquer consultor); rev vazio = última revisão
  const L = linhas();
  const u = (rev != null && String(rev) !== '') ? L.find(l => l.numero === numero && l.rev === Number(rev)) : ultimaRevisao(L, numero);
  if(!u) throw new Error('Protocolo ' + numero + (rev != null && String(rev) !== '' ? ' R' + rev : '') + ' não encontrado');
  if(codigo !== null && u.codigo !== codigo) throw new Error('Este protocolo pertence a outro consultor');
  const sh = planilha().getSheetByName(ABA_P);
  const arq = String(sh.getRange(u.row, COL_ARQ).getDisplayValue() || '');
  if(arq && arq.charAt(0) !== '{'){
    const blob = DriveApp.getFileById(arq).getBlob();
    if(aceitaGz) return {ok:true, numero:u.numero, rev:u.rev, fmt:'gz64', dados:Utilities.base64Encode(blob.getBytes())};
    return {ok:true, numero:u.numero, rev:u.rev, fmt:'json', dados:Utilities.ungzip(blob.setContentType('application/x-gzip')).getDataAsString('UTF-8')};
  }
  const lc = Math.max(sh.getLastColumn(), COL_ARQ);                      // formato antigo ainda não migrado
  const dados = sh.getRange(u.row, COL_ARQ, 1, lc-COL_ARQ+1).getValues()[0].map(String).join('');
  return {ok:true, numero:u.numero, rev:u.rev, fmt:'json', dados:dados};
}
function salvar(p, admin){   // admin = salvo por um Admin (pode alterar protocolo de outro consultor)
  const lock = LockService.getScriptLock(); lock.waitLock(30000);   // evita número duplicado em envios simultâneos
  try{
    const sh = planilha().getSheetByName(ABA_P), tz = Session.getScriptTimeZone(), L = linhas(), codigo = cod(p);
    let numero = traduzir(p.numero), rev = 0;
    if(numero){
      const u = ultimaRevisao(L, numero);
      if(!u) throw new Error('Protocolo ' + numero + ' não encontrado na planilha');
      if(u.codigo !== codigo && !admin) throw new Error('Este protocolo pertence a outro consultor');
      if(u.hash && u.hash === p.hash) return {ok:true, numero:numero, rev:u.rev, igual:true};
      rev = u.rev + 1;
    } else {
      const pref = 'BI-' + codigo + '-' + Utilities.formatDate(new Date(), tz, 'yyMM') + '-';
      let max = 0;
      L.forEach(l => { if(l.numero.indexOf(pref) === 0){ const s = parseInt(l.numero.slice(pref.length), 10); if(s > max) max = s; } });
      const seq = String(max + 1); numero = pref + (seq.length < 2 ? '0' + seq : seq);
    }
    const completo = numero + (rev ? ' R' + rev : '');
    const f = gravarArquivo(completo, String(p.dados || ''), p.fmt === 'gz64' ? 'gz64' : 'json');
    const r = p.resumo || {};
    sh.appendRow([numero, String(rev), completo, r.consultor||'', codigo, r.cliente||'', r.propriedade||'',
      r.municipio||'', String(r.area||''), r.tipo||'', r.data||'', Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss'), p.hash||'',
      f.getId(), f.getUrl(), r.modalidade||'', r.cultura||'', r.sistema||'']);
    return {ok:true, numero:numero, rev:rev};
  } finally { lock.releaseLock(); }
}
