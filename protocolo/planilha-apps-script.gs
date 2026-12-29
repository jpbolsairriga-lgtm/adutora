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
 *  - (v8/v9) NOVIDADES e NOTIFICAÇÕES: quando outra pessoa (Admin) muda a situação de um protocolo, o consultor dono
 *    vê a novidade na tela inicial do app e recebe uma NOTIFICAÇÃO no celular/PC (como um alerta da agenda), nos
 *    aparelhos em que ele tocou em "Ativar notificações". Os aparelhos ficam na aba "Notificações" (um por linha).
 *    A notificação vai sem conteúdo (Web Push/VAPID); o aparelho busca o texto no próprio script (ação "avisos").
 *    A aba Andamento ganhou a coluna F "Aviso" (quantos aparelhos foram notificados).
 *    Ao atualizar para a v9: execute "configurar" de novo e AUTORIZE (agora pede "conectar a um serviço externo").
 *  - Aba Protocolos ganhou as colunas Modalidade, Cultura e Sistema (preenchidas sozinhas para os já gravados).
 *  - (v10) FLUXO DE PROJETOS sem e-mail: Consultor → Projetista (orçamento) → Gerente/Admin (validação) → Consultor.
 *    Perfil novo "Projetista". Cada protocolo no fluxo ganha uma pasta em "Projetos" (ao lado da planilha):
 *      01 Consultor (o que o consultor enviou pelo app) · 02 Trabalho (onde o projetista trabalha: Excel, DWG, KML…)
 *      03 Versões (cópias CONGELADAS de cada envio para validação: V1, V2… + o que o gerente alterou)
 *      04 Liberado (PDFs aprovados — o consultor só baixa o que foi liberado) · 05 Mensagens (anexos das conversas)
 *    Aba "Fluxo": um protocolo por linha (projetista, pasta, versão…). Aba "Linha do tempo": cada envio, mensagem,
 *    mudança de situação, versão, aprovação/devolução e alerta (com quem foi avisado). A situação continua na aba
 *    Andamento. Alerta automático (dias úteis, 8h) quando a etapa fica parada 3 dias úteis ou mais.
 *    A pasta "Projetos" é compartilhada sozinha (editor) com o e-mail de cada Projetista ativo da aba Consultores.
 *    Ao atualizar para a v10: execute "configurar" (cria as abas, a pasta Projetos e o alerta diário).
 *  - (v11) CONTRATO depois da venda: Venda fechada → o consultor anexa o PEDIDO (PDF/foto) → "Pedido para contrato"
 *    (cópia para o gerente/Admin e para o perfil novo "Contratos" — supervisão administrativa) → Contratos envia o
 *    contrato → "Contrato em validação" (gerente) → "Contrato validado" (volta para Contratos) ou "Ajustes no contrato"
 *    → "Contrato assinado". Arquivos em 06 Contrato (Pedido · Minutas · Versões/C1, C2… congeladas · Anexos).
 *    O contrato só é visto por Admin e Contratos (projetista e consultor não abrem); o pedido o consultor também vê.
 *    Ao atualizar para a v11: cole o script, publique nova versão (não precisa executar "configurar").
 *  - (v12) EXECUTIVO e EXPEDIÇÃO depois do contrato: "Contrato assinado" → o gerente inicia o PROJETO EXECUTIVO
 *    (pasta 07 Executivo criada com uma cópia da versão final aprovada — V final + o que ele alterou na validação)
 *    → "Projeto executivo" → o gerente envia a lista final (Excel) → "Em expedição" com o perfil novo "Expedição"
 *    (expedição/estoque da loja; cópia congelada em 07 Executivo/Expedição/E1, E2…) → a expedição marca o checklist
 *    (PVC primário, PVC secundário, Bombas, Conexões, Emissores, Filtros e cabeçal, Outros) → "Expedição parcial"
 *    ou, com tudo enviado, "Material enviado" (confirmação para o gerente e o consultor).
 *    Aba Fluxo ganhou as colunas J "Expedição (versão)" e K "Expedição (checklist)".
 *    Ao atualizar para a v12: cole o script, publique nova versão (não precisa executar "configurar").
 *  - (v13) BLOCO DE NOTAS pessoal: aba "Notas" (oculta) — cada usuário só lê/grava as próprias notas pelo app.
 *    VER COMO (só Admin): o Admin usa o app como se fosse outro usuário (para testar o fluxo) — as ações são gravadas
 *    em nome desse usuário, mas NENHUMA notificação é enviada ao celular dos outros; o bloco de notas, o PIN e as
 *    notificações do usuário simulado ficam bloqueados. ZERAR (só Admin, digitando ZERAR): faz uma cópia da planilha
 *    em Backups ("antes de zerar"), apaga protocolos, andamento, fluxo e linha do tempo, e manda para a LIXEIRA do Drive
 *    os arquivos de "Dados" e as pastas de "Projetos" (dá para recuperar por 30 dias). Usuários e aparelhos ficam.
 *    Ao atualizar para a v13: cole o script, publique nova versão (não precisa executar "configurar").
 *  - (v14) PROSPECÇÃO (funil de vendas): aba "Prospecção" — clientes com interesse que ainda não têm orçamento.
 *    O Consultor cadastra e acompanha os próprios (etapa, temperatura, valor estimado, próximo contato, histórico);
 *    Gestor e Admin veem os de todos e podem repassar um cliente para outro consultor. Ao gerar o protocolo pelo app,
 *    o cliente fica ligado ao número e a etapa passa a seguir a situação do orçamento (Em orçamento → Proposta
 *    enviada → Venda fechada / Perdido). A Gestão ganha o funil comercial completo. Zerar também limpa a Prospecção.
 *    Ao atualizar para a v14: cole o script, publique nova versão (não precisa executar "configurar").
 *  - (v15) TRAVA DA VALIDAÇÃO: antes de o orçamento ser liberado (Enviado à engenharia, Em orçamento, Ajustes
 *    solicitados, Aguardando validação), anexo que o PROJETISTA manda pelo botão Mensagem fica INTERNO (o consultor
 *    não baixa) e o gerente é avisado. Orçamento pronto segue por "Enviar para validação" → gerente aprova → consultor.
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
const PERFIS = ['Consultor','Projetista','Contratos','Expedição','Gestor','Admin'];
/* v10: situações do fluxo + as antigas (Recebido/Em projeto/Projeto concluído) continuam aceitas p/ os protocolos já gravados */
const STATUS = ['Enviado à engenharia','Em orçamento','Pendência com consultor','Aguardando validação','Ajustes solicitados','Liberado ao consultor',
  'Proposta enviada','Venda fechada','Pedido para contrato','Contrato em validação','Ajustes no contrato','Contrato validado','Contrato assinado',
  'Projeto executivo','Em expedição','Expedição parcial','Material enviado',
  'Perdido','Cancelado','Recebido','Em projeto','Projeto concluído'];
const ATIVOS = ['Enviado à engenharia','Em orçamento','Pendência com consultor','Aguardando validação','Ajustes solicitados','Liberado ao consultor'];
/* v11: etapa de contrato (depois da venda) */
const PRE_VALID = ['Enviado à engenharia','Em orçamento','Ajustes solicitados','Aguardando validação'];   // v15: antes da liberação ao consultor
const CONTRATO = ['Pedido para contrato','Contrato em validação','Ajustes no contrato','Contrato validado'];
/* v12: projeto executivo + expedição (depois do contrato assinado) */
const EXPED = ['Em expedição','Expedição parcial'];
const EXEC = ['Projeto executivo'].concat(EXPED, ['Material enviado']);
const ANDANDO = ATIVOS.concat(['Venda fechada'], CONTRATO, ['Contrato assinado','Projeto executivo'], EXPED);   // alguém precisa agir: conta dias úteis e gera alerta
const SEM_ALERTA = ['Projeto executivo'];                                       // trabalho longo do gerente: conta os dias, mas sem alerta diário
const VENDIDO = ['Venda fechada'].concat(CONTRATO, ['Contrato assinado']);        // fase do contrato
const VENDA_TOTAL = VENDIDO.concat(EXEC);                                       // tudo que já é venda
const ITENS_EXP = [['pvcPri','PVC primário'],['pvcSec','PVC secundário'],['bombas','Bombas'],['conexoes','Conexões'],['emissores','Emissores'],['filtros','Filtros e cabeçal'],['outros','Outros itens']];
const ST_EXP = {pend:'pendente', parc:'parcial', ok:'enviado', na:'não se aplica'};
const N_COLS = CAB_P.length;   // 18 (A..R)
const COL_ARQ = 14;            // coluna N
const N_INDICE = 13;           // colunas A..M = índice
const MANTER_BACKUPS = 12;
/* v9: notificações no aparelho */
const ABA_N = 'Notificações';
const CAB_N = ['Código','Endpoint','Ativado em','Aparelho','Último envio'];
const PUSH_SUB = 'https://jpbolsairriga-lgtm.github.io/adutora/protocolo/';   // contato exigido pelo Web Push (claim "sub")
/* v10: fluxo de projetos */
const ABA_F = 'Fluxo', ABA_T = 'Linha do tempo';
const CAB_F = ['Número','Projetista','Pasta (ID)','Versão','Enviado p/ validação em','Alerta em','Pasta (link)','Entrou no fluxo em','Contrato (versão)','Expedição (versão)','Expedição (checklist)'];
const CAB_T = ['Número','Em','Código','Nome','Tipo','Texto','Arquivos','Avisados','Situação'];
const ABA_NT = 'Notas';                                                                         // v13: bloco de notas pessoal
const CAB_NT = ['ID','Código','Criada em','Atualizada em','Título','Texto','Protocolo','Fixada','Cor'];
const MAX_NOTAS = 500, MAX_TXT_NOTA = 40000;
const ABA_PR = 'Prospecção';                                                                    // v14: funil de prospecção
const PR_CAMPOS = ['id','codigo','consultor','criado','atual','cliente','propriedade','telefone','email','municipio','cultura','area','sistema','origem',
  'etapa','temperatura','valor','previsao','proxContato','proxAcao','obs','protocolo','motivo','historico'];
const CAB_PR = ['ID','Código','Consultor','Criado em','Atualizado em','Cliente','Propriedade','Telefone','E-mail','Município','Cultura','Área (ha)','Sistema',
  'Origem','Etapa','Temperatura','Valor estimado (R$)','Previsão de fechamento','Próximo contato','Próxima ação','Observações','Protocolo','Motivo da perda','Histórico'];
const PR_ETAPAS = ['Contato inicial','Qualificado','Visita técnica','Pronto p/ orçamento'];
const PR_TODAS = PR_ETAPAS.concat(['Em orçamento','Proposta enviada','Venda fechada','Perdido','Adiado']);
const PR_ORIGENS = ['Indicação','Visita na propriedade','Feira / evento','Ligação / WhatsApp','Redes sociais','Cliente antigo','Revenda / parceiro','Outro'];
const PR_VENDA = ['Venda fechada','Pedido para contrato','Contrato em validação','Ajustes no contrato','Contrato validado','Contrato assinado','Projeto executivo','Em expedição','Expedição parcial','Material enviado'];
const SUBS = {consultor:'01 Consultor', trabalho:'02 Trabalho', versoes:'03 Versões', liberado:'04 Liberado', mensagens:'05 Mensagens', contrato:'06 Contrato', executivo:'07 Executivo'};
const MAX_UP = 25 * 1024 * 1024;                 // 25 MB por arquivo enviado pelo app (o Apps Script aceita ~50 MB por chamada)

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
  try{ chavePush(); UrlFetchApp.fetch('https://fcm.googleapis.com/', {muteHttpExceptions:true}); Logger.log('Notificações prontas.'); }   // v9: chaves + autorização de "serviço externo"
  catch(err){ Logger.log('Notificações indisponíveis: ' + err); }
  subpasta('Projetos');                                                        // v10: fluxo de projetos
  try{ instalarAlertas(); Logger.log('Alerta diário (3 dias úteis parado) ligado.'); }catch(err){ Logger.log('Alerta diário não instalado: ' + err); }
  try{ Logger.log('Projetistas com acesso à pasta Projetos: ' + sincronizarProjetistas()); }catch(err){ Logger.log('Compartilhamento da pasta Projetos: ' + err); }
  Logger.log('Pastas dos projetos (fluxo): ' + subpasta('Projetos').getUrl());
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
  if(!ss.getSheetByName(ABA_N)){ const n = ss.insertSheet(ABA_N); n.getRange('A:E').setNumberFormat('@'); n.appendRow(CAB_N); n.setFrozenRows(1); }   // v9
  { let f = ss.getSheetByName(ABA_F);                                                                                     // v10
    if(!f){ f = ss.insertSheet(ABA_F); f.getRange('A:K').setNumberFormat('@'); f.appendRow(CAB_F); f.setFrozenRows(1); }
    else if(f.getRange(1, 11).getDisplayValue() !== CAB_F[10]){ f.getRange(1, 9, 1, 3).setValues([CAB_F.slice(8)]); f.getRange('I:K').setNumberFormat('@'); } }   // v11/v12
  if(!ss.getSheetByName(ABA_T)){ const t = ss.insertSheet(ABA_T); t.getRange('A:I').setNumberFormat('@'); t.appendRow(CAB_T); t.setFrozenRows(1); }
  if(!ss.getSheetByName(ABA_PR)){ const t = ss.insertSheet(ABA_PR); t.getRange('A:X').setNumberFormat('@'); t.appendRow(CAB_PR); t.setFrozenRows(1); try{ t.setFrozenColumns(6); }catch(e){} }   // v14
  if(!ss.getSheetByName(ABA_NT)){ const t = ss.insertSheet(ABA_NT); t.getRange('A:I').setNumberFormat('@'); t.appendRow(CAB_NT); t.setFrozenRows(1); try{ t.hideSheet(); }catch(e){} }   // v13
  const props = PropertiesService.getScriptProperties();
  if(props.getProperty('PERFIS_V') !== '12'){                                   // v10/v11/v12: lista suspensa do Perfil ganha "Projetista", "Contratos" e "Expedição"
    try{ c.getRange('F2:F').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(PERFIS, true).setAllowInvalid(false).build()); }catch(e){}
    props.setProperty('PERFIS_V', '12');
  }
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
function perfilDe(x){ x = String(x || '').trim(); return /^adm/i.test(x) ? 'Admin' : /^ges/i.test(x) ? 'Gestor' : /^proj/i.test(x) ? 'Projetista' : /^(cont|sup)/i.test(x) ? 'Contratos' : /^(exp|est)/i.test(x) ? 'Expedição' : 'Consultor'; }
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
    _CONS = null; _SIM = null;
    garantirAbas();
    aplicarSim(p);                                                             // v13: Admin "vendo como" outro usuário
    if(_SIM && SIM_BLOQ.indexOf(p.acao) >= 0) throw new Error(SIM_BLOQ_MSG[p.acao] || 'Esta função não está disponível no modo "ver como"');
    switch(p.acao){
      case 'simular':    return simular(p);
      case 'notas':      return notasListar(autenticar(p));                    // v13: bloco de notas pessoal
      case 'notaSalvar': return notaSalvar(autenticar(p), p);
      case 'notaExcluir':return notaExcluir(autenticar(p), p);
      case 'zerar':      return zerar(autenticarPerfil(p, ['Admin']), p);
      case 'prospLista':   return prospLista(autenticar(p));                    // v14: prospecção (funil de vendas)
      case 'prospSalvar':  return prospSalvar(autenticar(p), p);
      case 'prospExcluir': return prospExcluir(autenticar(p), p);
      case 'consultores': return {ok:true, versao:15, pushChave:chavePushSegura(), status:STATUS, perfis:PERFIS, consultores: consultores().filter(c=>c.ativo).map(c=>({nome:c.nome, codigo:c.codigo, perfil:c.perfil}))};
      case 'lista':  autenticar(p); return {ok:true, protocolos: listar(cod(p))};
      case 'abrir':
        if(p.admCodigo){ autenticarPerfil(p, ['Admin']); return abrir(null, traduzir(p.numero), String(p.gz||'') === '1', p.rev); }
        autenticar(p); return abrir(cod(p), traduzir(p.numero), String(p.gz||'') === '1', p.rev);
      case 'salvar':
        { const su = p.admCodigo ? autenticarPerfil(p, ['Admin']) : autenticar(p);
          const r = salvar(p, !!p.admCodigo);
          if(p.prosp && r.ok && !r.rev && !r.igual) prospVincular(p.prosp, r.numero, su);   // v14: protocolo gerado da prospecção
          return r; }
      case 'trocarPin':     return trocarPin(p, autenticar(p));
      case 'usuarioNovo':   return usuarioNovo(p, autenticarPerfil(p, ['Gestor','Admin']));
      case 'usuarioEditar': return usuarioEditar(p, autenticarPerfil(p, ['Gestor','Admin']));
      case 'painel': return painel(autenticarPerfil(p, ['Gestor','Admin']));
      case 'avisos': return avisos(autenticar(p), p.desde);
      case 'pushInscrever': return pushInscrever(p, autenticar(p));
      case 'pushCancelar':  return pushCancelar(p, autenticar(p));
      case 'pushTestar':    return pushTestar(autenticar(p));
      case 'fluxo':      return fluxoLista(autenticar(p));                  // v10: fluxo de projetos
      case 'protocolo':  return protoDetalhe(autenticar(p), traduzir(p.numero));
      case 'fluxoAcao':  return fluxoAcao(autenticar(p), p);
      case 'upload':     return upload(autenticar(p), p);
      case 'baixar':     return baixarArq(autenticar(p), p);
      case 'enviarEng':  return enviarEng(autenticar(p), p);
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

/* ---------- v13: VER COMO — o Admin (simCod/simPin) age como outro usuário. Os campos de identidade do pedido
   (codigo / admCodigo) passam a valer sem o PIN da pessoa; as notificações ficam desligadas nessa chamada. ---------- */
let _SIM = null;
const SIM_BLOQ = ['trocarPin','pushInscrever','pushCancelar','pushTestar','notas','notaSalvar','notaExcluir','zerar','simular'];
const SIM_BLOQ_MSG = {notas:'O bloco de notas é pessoal: não abre no modo "ver como"', notaSalvar:'O bloco de notas é pessoal: não abre no modo "ver como"',
  notaExcluir:'O bloco de notas é pessoal: não abre no modo "ver como"', trocarPin:'Não dá para trocar o PIN de outra pessoa no modo "ver como"',
  zerar:'Para zerar o banco, volte a ser você (saia do modo "ver como")'};
function aplicarSim(p){
  if(!p.simCod) return;
  const a = consultores().find(x => x.codigo === normCod(p.simCod));
  if(!a || !a.ativo || a.perfil !== 'Admin' || !a.pin || a.pin !== String(p.simPin || '').trim()) throw new Error('Modo "ver como": PIN do administrador inválido');
  _SIM = a;
  if(p.codigo){ const c = consultores().find(x => x.codigo === cod(p)); if(c) p.pin = c.pin; }
  if(p.admCodigo){ const c = consultores().find(x => x.codigo === normCod(p.admCodigo)); if(c) p.admPin = c.pin; }
}
function simular(p){                               // confere o PIN do Admin e devolve o usuário escolhido
  const a = autenticar(p);
  if(a.perfil !== 'Admin') throw new Error('Só o Admin pode usar o "ver como"');
  const alvo = consultores().find(x => x.codigo === normCod(p.alvo));
  if(!alvo || !alvo.ativo) throw new Error('Usuário não encontrado ou inativo');
  return {ok:true, adm:{codigo:a.codigo, nome:a.nome}, usuario:{codigo:alvo.codigo, nome:alvo.nome, perfil:alvo.perfil}};
}

/* ---------- v13: BLOCO DE NOTAS — cada um só enxerga as próprias notas ---------- */
function abaNotas(){ const sh = planilha().getSheetByName(ABA_NT); if(sh) return sh; garantirAbas(); return planilha().getSheetByName(ABA_NT); }
function lerNotas(){
  const sh = abaNotas(), n = sh.getLastRow(); if(n < 2) return [];
  return sh.getRange(2, 1, n-1, CAB_NT.length).getDisplayValues().map((r, i) => ({row:i+2, id:r[0], codigo:normCod(r[1]), criada:r[2], atual:r[3],
    titulo:r[4], texto:r[5], prot:r[6], fixada:r[7] === 'Sim', cor:r[8]})).filter(x => x.id);
}
const notaPub = x => ({id:x.id, criada:x.criada, atual:x.atual, titulo:x.titulo, texto:x.texto, prot:x.prot, fixada:x.fixada, cor:x.cor});
function notasListar(u){
  const L = lerNotas().filter(x => x.codigo === u.codigo).sort((a, b) => (b.fixada - a.fixada) || String(b.atual).localeCompare(String(a.atual)));
  return {ok:true, notas:L.map(notaPub)};
}
function notaSalvar(u, p){
  const titulo = String(p.titulo || '').replace(/\s+/g, ' ').trim().slice(0, 120), texto = String(p.texto || '').slice(0, MAX_TXT_NOTA);
  const prot = String(p.prot || '').replace(/\s+/g, ' ').trim().slice(0, 120), cor = /^[a-z]{0,10}$/.test(String(p.cor || '')) ? String(p.cor || '') : '';
  const fix = String(p.fixada) === 'true' || p.fixada === true ? 'Sim' : '';
  if(!titulo && !texto.trim()) throw new Error('A nota está vazia');
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const sh = abaNotas(), em = agora(), L = lerNotas();
    if(p.id){
      const x = L.find(n => n.id === String(p.id) && n.codigo === u.codigo);
      if(!x) throw new Error('Nota não encontrada (pode ter sido excluída em outro aparelho)');
      sh.getRange(x.row, 4, 1, 6).setNumberFormat('@').setValues([[em, titulo, texto, prot, fix, cor]]);
      return {ok:true, nota:notaPub({id:x.id, criada:x.criada, atual:em, titulo:titulo, texto:texto, prot:prot, fixada:!!fix, cor:cor})};
    }
    if(L.filter(n => n.codigo === u.codigo).length >= MAX_NOTAS) throw new Error('Limite de ' + MAX_NOTAS + ' notas — exclua as antigas');
    const id = 'N' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    sh.getRange(sh.getLastRow() + 1, 1, 1, CAB_NT.length).setNumberFormat('@').setValues([[id, u.codigo, em, em, titulo, texto, prot, fix, cor]]);
    return {ok:true, nota:notaPub({id:id, criada:em, atual:em, titulo:titulo, texto:texto, prot:prot, fixada:!!fix, cor:cor})};
  } finally { lock.releaseLock(); }
}
function notaExcluir(u, p){
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const x = lerNotas().find(n => n.id === String(p.id || '') && n.codigo === u.codigo);
    if(!x) throw new Error('Nota não encontrada');
    abaNotas().deleteRow(x.row);
    return {ok:true};
  } finally { lock.releaseLock(); }
}

/* ---------- v14: PROSPECÇÃO — clientes com interesse que ainda não têm orçamento (funil de vendas) ----------
   Hierarquia: o Consultor vê e edita só os próprios clientes; Gestor e Admin veem os de todos (e podem editar/repassar).
   Etapas manuais (antes do orçamento): Contato inicial → Qualificado → Visita técnica → Pronto p/ orçamento.
   Ao gerar o protocolo pelo app, o cliente fica ligado ao número (coluna Protocolo) e a etapa passa a seguir a situação
   do protocolo sozinha: Em orçamento → Proposta enviada → Venda fechada (ou Perdido). Cada mudança fica no Histórico. */
function abaProsp(){ const sh = planilha().getSheetByName(ABA_PR); if(sh) return sh; garantirAbas(); return planilha().getSheetByName(ABA_PR); }
function lerProsp(){
  const sh = abaProsp(), n = sh.getLastRow(); if(n < 2) return [];
  return sh.getRange(2, 1, n-1, CAB_PR.length).getDisplayValues().map((r, i) => {
    let h = []; try{ h = r[23] ? JSON.parse(String(r[23]).replace(/^'/, '')) : []; }catch(e){}
    const o = {row:i+2, hist:h}; PR_CAMPOS.forEach((k, j) => { o[k] = String(r[j]).replace(/^'/, ''); }); o.codigo = normCod(o.codigo); return o;
  }).filter(x => x.id);
}
/* etapa "de verdade": se tem protocolo, vem da situação dele */
function etapaProsp(x, sit){
  if(!x.protocolo) return x.etapa || PR_ETAPAS[0];
  const st = sit[x.protocolo] || '';
  if(st === 'Perdido' || st === 'Cancelado') return 'Perdido';
  if(PR_VENDA.indexOf(st) >= 0) return 'Venda fechada';
  if(st === 'Proposta enviada') return 'Proposta enviada';
  return 'Em orçamento';
}
function prospPub(x, sit){
  const o = {}; PR_CAMPOS.forEach(k => { if(k !== 'historico') o[k] = x[k]; });
  o.etapa = etapaProsp(x, sit); o.etapaManual = x.etapa; o.situacao = x.protocolo ? (sit[x.protocolo] || '') : ''; o.hist = x.hist.slice(-60);
  return o;
}
function sitAtual(){ const s = {}; andamento().forEach(a => { s[a.numero] = a.status; }); return s; }
const verTodos = u => u.perfil === 'Admin' || u.perfil === 'Gestor';
function prospLista(u){
  const sit = sitAtual(), L = lerProsp().filter(x => verTodos(u) || x.codigo === u.codigo);
  return {ok:true, etapas:PR_ETAPAS, todas:PR_TODAS, origens:PR_ORIGENS, todos:verTodos(u), itens:L.map(x => prospPub(x, sit))};
}
function prospSalvar(u, p){
  let d = {}; try{ d = typeof p.dados === 'string' ? JSON.parse(p.dados) : (p.dados || {}); }catch(e){ throw new Error('Dados inválidos'); }
  const txt = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 200);
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const sh = abaProsp(), em = agora(), L = lerProsp(), sit = sitAtual();
    let x = p.id ? L.find(o => o.id === String(p.id)) : null;
    if(p.id && !x) throw new Error('Cliente não encontrado (pode ter sido excluído)');
    if(x && x.codigo !== u.codigo && !verTodos(u)) throw new Error('Este cliente é de outro consultor');
    const novo = !x;
    if(novo){
      if(L.filter(o => o.codigo === u.codigo).length >= 2000) throw new Error('Limite de 2000 clientes na prospecção');
      x = {id:'P' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), codigo:u.codigo, consultor:u.nome, criado:em, hist:[], etapa:PR_ETAPAS[0], protocolo:''};
    }
    const antes = etapaProsp(x, sit);
    ['cliente','propriedade','telefone','email','municipio','cultura','area','sistema','origem','temperatura','valor','previsao','proxContato','proxAcao','motivo']
      .forEach(k => { if(d[k] !== undefined) x[k] = txt(d[k], k === 'proxAcao' || k === 'motivo' ? 300 : 120); });
    if(d.obs !== undefined) x.obs = String(d.obs || '').slice(0, 5000);
    if(!txt(x.cliente)) throw new Error('Informe o nome do cliente');
    if(d.etapa !== undefined){
      const e = String(d.etapa);
      if(PR_ETAPAS.indexOf(e) < 0 && e !== 'Perdido' && e !== 'Adiado') throw new Error('Etapa inválida: ' + e);
      if(x.protocolo && e !== x.etapa) throw new Error('Este cliente já tem o protocolo ' + x.protocolo + ': a etapa segue a situação do protocolo');
      x.etapa = e;
    }
    if(d.codigo !== undefined && normCod(d.codigo) !== x.codigo){              // repassar para outro consultor (Gestor/Admin)
      if(!verTodos(u)) throw new Error('Só o Gestor ou o Admin repassa clientes');
      const c = consultores().find(o => o.codigo === normCod(d.codigo) && o.ativo); if(!c) throw new Error('Consultor não encontrado');
      x.hist.push({em:em, por:u.nome, tipo:'repasse', txt:'Repassado de ' + x.consultor + ' para ' + c.nome});
      x.codigo = c.codigo; x.consultor = c.nome;
    }
    const depois = etapaProsp(x, sit);
    if(novo) x.hist.push({em:em, por:u.nome, tipo:'criado', txt:'Cadastrado em ' + depois});
    else if(antes !== depois) x.hist.push({em:em, por:u.nome, tipo:'etapa', de:antes, para:depois, txt:depois === 'Perdido' && x.motivo ? 'Motivo: ' + x.motivo : ''});
    if(d.contato) x.hist.push({em:em, por:u.nome, tipo:'contato', txt:String(d.contato).slice(0, 1000)});
    x.atual = em; if(x.hist.length > 200) x.hist = x.hist.slice(-200);
    gravarProsp(sh, x);
    return {ok:true, item:prospPub(x, sit)};
  } finally { lock.releaseLock(); }
}
function gravarProsp(sh, x){
  if(!x.row) x.row = sh.getLastRow() + 1;
  const v = PR_CAMPOS.map(k => k === 'historico' ? JSON.stringify(x.hist || []) : seguro(x[k] || ''));
  sh.getRange(x.row, 1, 1, CAB_PR.length).setNumberFormat('@').setValues([v]);
}
function prospExcluir(u, p){
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const x = lerProsp().find(o => o.id === String(p.id || ''));
    if(!x) throw new Error('Cliente não encontrado');
    if(x.codigo !== u.codigo && u.perfil !== 'Admin') throw new Error('Só o dono ou o Admin exclui este cliente');
    if(x.protocolo) throw new Error('Este cliente já virou o protocolo ' + x.protocolo + ' — marque como Perdido em vez de excluir');
    abaProsp().deleteRow(x.row);
    return {ok:true};
  } finally { lock.releaseLock(); }
}
/* chamado pelo salvar(): o 1º envio do protocolo gerado a partir de um cliente da prospecção liga os dois */
function prospVincular(id, numero, u){
  try{
    const sh = abaProsp(), x = lerProsp().find(o => o.id === String(id || ''));
    if(!x || x.protocolo) return;
    x.protocolo = numero; x.atual = agora();
    x.hist.push({em:x.atual, por:u ? u.nome : '', tipo:'protocolo', txt:'Protocolo ' + numero + ' gerado — agora a etapa segue o orçamento'});
    gravarProsp(sh, x);
  }catch(e){}
}
/* resumo para a Gestão (todos os consultores) */
function prospPainel(){
  const sit = sitAtual();
  return lerProsp().map(x => ({id:x.id, codigo:x.codigo, consultor:x.consultor, cliente:x.cliente, municipio:x.municipio, area:x.area, valor:x.valor,
    temperatura:x.temperatura, origem:x.origem, criado:x.criado, atual:x.atual, proxContato:x.proxContato, protocolo:x.protocolo, etapa:etapaProsp(x, sit), motivo:x.motivo}));
}

/* ---------- v13: ZERAR o banco (só Admin): backup → limpa as abas → arquivos e pastas para a lixeira do Drive ---------- */
function limparAba(sh){
  const n = sh.getLastRow(); if(n < 2) return 0;
  if(n > 2) sh.deleteRows(3, n - 2);                // o Sheets não deixa apagar TODAS as linhas abaixo do cabeçalho
  sh.getRange(2, 1, 1, sh.getMaxColumns()).clearContent();
  return n - 1;
}
function zerar(u, p){
  if(String(p.confirma || '').trim().toUpperCase() !== 'ZERAR') throw new Error('Digite ZERAR para confirmar');
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const ss = planilha(), tz = Session.getScriptTimeZone();
    const bk = DriveApp.getFileById(ss.getId()).makeCopy(ss.getName() + ' - antes de zerar ' + Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH-mm'), subpasta('Backups'));
    const abas = [ABA_P, ABA_A, ABA_F, ABA_T, ABA_PR].concat(String(p.notas) === 'true' ? [ABA_NT] : []), linhasApagadas = {};
    abas.forEach(nm => { const sh = ss.getSheetByName(nm); if(sh) linhasApagadas[nm] = limparAba(sh); });
    let arquivos = 0, pastas = 0;
    { const it = subpasta('Dados').getFiles(); while(it.hasNext()){ it.next().setTrashed(true); arquivos++; } }
    { const pr = subpasta('Projetos'), fo = pr.getFolders(), fi = pr.getFiles();
      while(fo.hasNext()){ fo.next().setTrashed(true); pastas++; }
      while(fi.hasNext()){ fi.next().setTrashed(true); arquivos++; } }
    PropertiesService.getScriptProperties().deleteProperty('RENUM');
    return {ok:true, backup:bk.getUrl(), linhas:linhasApagadas, arquivos:arquivos, pastas:pastas, por:u.nome};
  } finally { lock.releaseLock(); }
}

let _CONS = null;   // v10: lista lida uma vez por chamada
function consultores(){
  if(_CONS) return _CONS;
  const sh = planilha().getSheetByName(ABA_C);
  return _CONS = sh.getDataRange().getDisplayValues().slice(1)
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
    return {ok:true, usuario:{nome:nome, codigo:codigo, ativo:true, perfil:perfil, email:email}, pasta:compartilharSeguro(perfil)};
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
    return {ok:true, usuario:{nome:c.nome, codigo:alvo, ativo:ativo, perfil:perfil, email:email}, pasta:compartilharSeguro(perfil === 'Projetista' || c.perfil === 'Projetista' ? 'Projetista' : '')};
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
      link: adm ? l.link : ''})),
    prosp: prospPainel()};                                                     // v14
}
function mudarStatus(p, u){
  const numero = traduzir(p.numero), st = String(p.status || '').trim();
  if(STATUS.indexOf(st) < 0) throw new Error('Situação inválida: ' + st);
  if(!ultimaRevisao(linhas(), numero)) throw new Error('Protocolo ' + numero + ' não encontrado');
  { const f = fluxos()[numero];                    // v10: protocolo no fluxo → evento na linha do tempo (avisa quem participa)
    if(f && f.entrou){
      if(u.perfil !== 'Admin' && ['Proposta enviada','Venda fechada','Perdido','Cancelado'].indexOf(st) < 0)
        throw new Error('Este protocolo está no fluxo de projetos: essa situação muda pelas ações do fluxo');
      const l = ultimas()[numero], ev = evento(l, f, u, 'situacao', String(p.obs || '').slice(0, 500), [], participantes(l, f, st), st);
      return {ok:true, item:{numero:numero, status:st, resp:u.nome, em:ev.em, obs:String(p.obs || '').slice(0, 500), aviso:ev.texto},
        aviso:{para:ev.para.map(c => nomeDe(c)).join(', ') || '—', push:ev.push, texto:ev.texto}};
    } }
  const tz = Session.getScriptTimeZone(), em = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');
  const it = {numero:numero, status:st, resp:u.nome, em:em, obs:String(p.obs || '').slice(0, 500), aviso:''};
  const sh = planilha().getSheetByName(ABA_A);
  sh.appendRow([it.numero, it.status, it.resp, it.em, it.obs, '']);
  const lin = sh.getLastRow(), l = ultimaRevisao(linhas(), numero);
  let aviso = null;
  if(l && l.codigo !== u.codigo){                // mudança feita por OUTRA pessoa → notifica o dono do protocolo
    const c = consultores().find(x => x.codigo === l.codigo), nome = (c && c.nome) || l.consultor;
    SpreadsheetApp.flush();                      // a situação nova já precisa estar gravada quando o aparelho vier buscar
    let n = 0, erro = '';
    try{ n = notificar(l.codigo); }catch(err){ erro = String((err && err.message) || err).slice(0, 150); }
    aviso = {para:nome, push:n, texto: erro ? 'Falha na notificação: ' + erro : _SIM ? 'Teste (ver como): notificação não enviada' : n ? 'Notificado em ' + n + ' aparelho(s)' : 'Sem aparelho com notificação ativa'};
    it.aviso = aviso.texto; sh.getRange(lin, 6).setValue(aviso.texto);
  }
  return {ok:true, item:it, aviso:aviso};
}
/* v8: novidades do consultor = mudanças de situação feitas por OUTRAS pessoas nos protocolos dele (últimos 60 dias) */
function avisos(c, desde){
  const dono = {};
  linhas().forEach(l => { if(!dono[l.numero] || l.rev > dono[l.numero].rev) dono[l.numero] = l; });
  const lim = Utilities.formatDate(new Date(Date.now() - 60 * 864e5), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
  const corte = String(desde || '') > lim ? String(desde) : lim;
  const F = fluxos();                              // v10: protocolos no fluxo usam a linha do tempo (quem foi avisado em cada evento)
  const L = andamento().filter(a => dono[a.numero] && dono[a.numero].codigo === c.codigo && a.resp !== c.nome && a.em > corte && !(F[a.numero] && F[a.numero].entrou))
    .map(a => { const l = dono[a.numero]; return {numero:a.numero, status:a.status, resp:a.resp, em:a.em, obs:a.obs, cliente:l.cliente, propriedade:l.propriedade}; })
    .concat(eventos().filter(e => e.em > corte && e.para.indexOf(c.codigo) >= 0 && e.codigo !== c.codigo && dono[e.numero])
      .map(e => { const l = dono[e.numero]; return {numero:e.numero, status:e.situacao || ROT_TIPO[e.tipo] || 'Novidade', resp:e.nome, em:e.em,
        obs:String(e.texto || '').slice(0, 200), cliente:l.cliente, propriedade:l.propriedade, tipo:e.tipo, fluxo:true}; }))
    .sort((a, b) => b.em.localeCompare(a.em)).slice(0, 50);
  const cache = CacheService.getScriptCache(), teste = cache.get('pushTeste_' + c.codigo);   // v9: notificação de teste
  if(teste) cache.remove('pushTeste_' + c.codigo);
  return {ok:true, avisos:L, teste:!!teste};
}

/* ---------- v9: notificações (Web Push com chaves VAPID, assinatura ECDSA P-256 feita aqui mesmo) ---------- */
function abaNotif(){ const sh = planilha().getSheetByName(ABA_N); if(sh) return sh; garantirAbas(); return planilha().getSheetByName(ABA_N); }
function pushInscrever(p, c){
  const ep = String(p.endpoint || '').trim();
  if(!/^https:\/\/[^\s"'<>]+$/.test(ep) || ep.length > 1500) throw new Error('Endereço de notificação inválido');
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const sh = abaNotif(), v = sh.getDataRange().getDisplayValues();
    const em = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    const ap = String(p.aparelho || '').replace(/^[=+\-@]+/, '').slice(0, 80);
    const i = v.findIndex((r, k) => k > 0 && r[1] === ep);
    if(i > 0) sh.getRange(i + 1, 1, 1, 4).setValues([[c.codigo, ep, em, ap]]);   // mesmo aparelho (pode ter trocado de usuário)
    else{
      if(v.filter((r, k) => k > 0 && normCod(r[0]) === c.codigo).length >= 10) throw new Error('Limite de 10 aparelhos por usuário — desative algum antes');
      sh.appendRow([c.codigo, ep, em, ap, '']);
    }
    return {ok:true};
  } finally { lock.releaseLock(); }
}
function pushCancelar(p, c){
  const ep = String(p.endpoint || '').trim();
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const sh = abaNotif(), v = sh.getDataRange().getDisplayValues();
    for(let k = v.length - 1; k > 0; k--) if(v[k][1] === ep && normCod(v[k][0]) === c.codigo) sh.deleteRow(k + 1);
    return {ok:true};
  } finally { lock.releaseLock(); }
}
function pushTestar(c){
  CacheService.getScriptCache().put('pushTeste_' + c.codigo, '1', 300);
  const n = notificar(c.codigo);
  return {ok:true, aparelhos:n};
}
/* manda a notificação (sem conteúdo) para todos os aparelhos do usuário; apaga os que não existem mais (404/410) */
function notificar(codigo){
  if(_SIM) return 0;                               // v13: "ver como" nunca toca o celular dos outros
  const sh = abaNotif(), v = sh.getDataRange().getDisplayValues();
  const alvos = []; v.forEach((r, k) => { if(k > 0 && r[1] && normCod(r[0]) === normCod(codigo)) alvos.push({row:k + 1, ep:r[1]}); });
  if(!alvos.length) return 0;
  const ch = chavePush(), jwts = {};
  const reqs = alvos.map(a => {
    const aud = a.ep.match(/^https:\/\/[^\/]+/)[0];
    if(!jwts[aud]) jwts[aud] = jwtVapid(aud);
    return {url:a.ep, method:'post', payload:'', muteHttpExceptions:true,
      headers:{Authorization:'vapid t=' + jwts[aud] + ', k=' + ch, TTL:'86400', Urgency:'high'}};
  });
  const resp = UrlFetchApp.fetchAll(reqs), em = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  let ok = 0; const apagar = [];
  resp.forEach((r, i) => {
    const cod = r.getResponseCode();
    if(cod >= 200 && cod < 300){ ok++; sh.getRange(alvos[i].row, 5).setValue(em); }
    else if(cod === 404 || cod === 410) apagar.push(alvos[i].row);          // aparelho desinstalou / desativou
    else sh.getRange(alvos[i].row, 5).setValue(em + ' · erro ' + cod);
  });
  apagar.sort((a, b) => b - a).forEach(r => sh.deleteRow(r));
  return ok;
}
/* nunca derruba a lista de consultores: se algo falhar nas notificações, o app só não mostra o botão de ativar */
function chavePushSegura(){ try{ return chavePush(); }catch(err){ return ''; } }
/* chave pública (base64url) — o par é gerado uma vez e guardado nas propriedades do script */
function chavePush(){
  const props = PropertiesService.getScriptProperties();
  let pub = props.getProperty('PUSH_PUB');
  if(pub && props.getProperty('PUSH_PRIV')) return pub;
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    pub = props.getProperty('PUSH_PUB');
    if(pub && props.getProperty('PUSH_PRIV')) return pub;
    let semente = '';
    for(let i = 0; i < 8; i++) semente += Utilities.getUuid();
    const d = ecMod(bytesBig(sha256(bytesTxt(semente + Date.now() + Math.random()))), EC.n - BigInt(1)) + BigInt(1);
    const Q = ecMul(d, [EC.gx, EC.gy]);
    pub = b64url([4].concat(bigBytes(Q[0]), bigBytes(Q[1])));
    props.setProperties({PUSH_PRIV: d.toString(16), PUSH_PUB: pub});
    return pub;
  } finally { lock.releaseLock(); }
}
function jwtVapid(aud){
  const d = BigInt('0x' + PropertiesService.getScriptProperties().getProperty('PUSH_PRIV'));
  const ent = b64url(bytesTxt(JSON.stringify({typ:'JWT', alg:'ES256'}))) + '.' +
              b64url(bytesTxt(JSON.stringify({aud:aud, exp:Math.floor(Date.now() / 1000) + 12 * 3600, sub:PUSH_SUB})));
  return ent + '.' + b64url(ecdsaAssinar(d, bytesTxt(ent)));
}
/* ECDSA P-256 / SHA-256 com k determinístico (RFC 6979) — usa BigInt do motor V8 do Apps Script */
const EC = {
  p:  BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'),
  n:  BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'),
  gx: BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
  gy: BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')};
function ecMod(a, m){ const r = a % m; return r < BigInt(0) ? r + m : r; }
function ecInv(a, m){ let r0 = ecMod(a, m), r1 = m, s0 = BigInt(1), s1 = BigInt(0);
  while(r1 !== BigInt(0)){ const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; }
  return ecMod(s0, m); }
function ecAdd(P, Q){
  if(!P) return Q; if(!Q) return P;
  const p = EC.p; let l;
  if(P[0] === Q[0]){
    if(ecMod(P[1] + Q[1], p) === BigInt(0)) return null;
    l = ecMod((BigInt(3) * P[0] * P[0] - BigInt(3)) * ecInv(BigInt(2) * P[1], p), p);   // a = -3
  } else l = ecMod((Q[1] - P[1]) * ecInv(Q[0] - P[0], p), p);
  const x = ecMod(l * l - P[0] - Q[0], p);
  return [x, ecMod(l * (P[0] - x) - P[1], p)];
}
function ecMul(k, P){ let R = null, A = P; while(k > BigInt(0)){ if(k & BigInt(1)) R = ecAdd(R, A); A = ecAdd(A, A); k >>= BigInt(1); } return R; }
function ecdsaAssinar(d, msg){
  const n = EC.n, h = sha256(msg), z = ecMod(bytesBig(h), n), x = bigBytes(d), h1 = bigBytes(z);
  let V = new Array(32).fill(1), K = new Array(32).fill(0);
  K = hmac(K, V.concat([0], x, h1)); V = hmac(K, V);
  K = hmac(K, V.concat([1], x, h1)); V = hmac(K, V);
  for(;;){
    V = hmac(K, V); const k = bytesBig(V);
    if(k > BigInt(0) && k < n){
      const r = ecMod(ecMul(k, [EC.gx, EC.gy])[0], n);
      const s = ecMod(ecInv(k, n) * (z + r * d), n);
      if(r !== BigInt(0) && s !== BigInt(0)) return bigBytes(r).concat(bigBytes(s));
    }
    K = hmac(K, V.concat([0])); V = hmac(K, V);
  }
}
const sem = a => a.map(b => (b & 255) > 127 ? (b & 255) - 256 : (b & 255));   // Apps Script usa bytes com sinal
const uns = a => Array.prototype.map.call(a, b => b & 255);
function sha256(bytes){ return uns(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sem(bytes))); }
function hmac(key, data){ return uns(Utilities.computeHmacSignature(Utilities.MacAlgorithm.HMAC_SHA_256, sem(data), sem(key))); }
function bytesTxt(t){ return uns(Utilities.newBlob(t).getBytes()); }
function bytesBig(b){ let x = BigInt(0); b.forEach(v => { x = (x << BigInt(8)) + BigInt(v & 255); }); return x; }
function bigBytes(x){ const o = new Array(32); for(let i = 31; i >= 0; i--){ o[i] = Number(x & BigInt(255)); x >>= BigInt(8); } return o; }
function b64url(b){ return Utilities.base64EncodeWebSafe(sem(b)).replace(/=+$/, ''); }
/* ======================= v10: FLUXO DE PROJETOS =======================
   Consultor → Projetista (orçamento) → Gerente/Admin (validação) → Consultor. Sem e-mail: arquivos no Drive, conversa
   na aba "Linha do tempo", situação na aba Andamento, avisos pelas notificações do app.
   "Com quem está a bola" sai da situação atual: fila dos projetistas, projetista, gerente (Admin) ou consultor dono. */
const ROT_TIPO = {envio:'Enviado à engenharia', assumir:'Em orçamento', pedido:'Pendência com consultor', resposta:'Resposta do consultor',
  versao:'Aguardando validação', devolvido:'Ajustes solicitados', aprovado:'Liberado ao consultor', situacao:'Situação', msg:'Mensagem', alerta:'Atrasado',
  pedidoVenda:'Pedido para contrato', contrato:'Contrato em validação', contratoDevolvido:'Ajustes no contrato', contratoOk:'Contrato validado', assinado:'Contrato assinado',
  executivo:'Projeto executivo', expedicao:'Em expedição', expParcial:'Expedição parcial', expOk:'Material enviado'};
function agora(){ return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss'); }
function seguro(x){ x = String(x == null ? '' : x); return /^[=+\-@]/.test(x) ? "'" + x : x; }   // texto nunca vira fórmula
const interno = u => u.perfil === 'Admin' || u.perfil === 'Projetista';                          // vê arquivos originais
const podeVer = (u, l) => u.perfil !== 'Consultor' || l.codigo === u.codigo;
const ctrU = u => u.perfil === 'Contratos';                                                     // v11: supervisão administrativa (contratos)
/* quem abre cada arquivo da linha do tempo: pub = consultor também · ctr = arquivo do contrato (só Admin e Contratos) · resto = engenharia */
const expU = u => u.perfil === 'Expedição';                                                    // v12: expedição/estoque
/* exp = arquivo da expedição (lista final, comprovantes): Admin, Expedição e a engenharia */
const ve = (u, a) => u.perfil === 'Admin' || !!a.pub || (a.ctr ? ctrU(u) : a.exp ? (expU(u) || interno(u)) : interno(u));
function contratos(){ const c = codigosPerfil('Contratos'); return c.length ? c : codigosPerfil('Admin'); }
function expedicao(){ const c = codigosPerfil('Expedição'); return c.length ? c : codigosPerfil('Admin'); }
function nomeDe(cod){ const c = consultores().find(x => x.codigo === cod); return c ? c.nome : (cod || ''); }
function codigosPerfil(perfil){ return consultores().filter(c => c.ativo && c.perfil === perfil).map(c => c.codigo); }
function ultimas(){ const m = {}; linhas().forEach(l => { if(!m[l.numero] || l.rev > m[l.numero].rev) m[l.numero] = l; }); return m; }

/* ---- aba Fluxo (um protocolo por linha) ---- */
function fluxos(){
  const sh = planilha().getSheetByName(ABA_F), m = {}; if(!sh) return m;
  const n = sh.getLastRow(); if(n < 2) return m;
  sh.getRange(2, 1, n-1, CAB_F.length).getDisplayValues().forEach((r, i) => {
    if(r[0]) m[r[0]] = {row:i+2, numero:r[0], projetista:normCod(r[1]), pasta:r[2], versao:Number(r[3])||0, envioEm:r[4], alerta:r[5], link:r[6], entrou:r[7], contrato:Number(r[8])||0, exped:Number(r[9])||0, check:lerCheck(r[10])};
  });
  return m;
}
function salvarFluxo(f){
  const sh = planilha().getSheetByName(ABA_F);
  if(!f.row) f.row = sh.getLastRow() + 1;
  sh.getRange(f.row, 1, 1, CAB_F.length).setNumberFormat('@')
    .setValues([[f.numero, f.projetista || '', f.pasta || '', String(f.versao || 0), f.envioEm || '', f.alerta || '', f.link || '', f.entrou || '', String(f.contrato || 0), String(f.exped || 0), f.check ? JSON.stringify(f.check) : '']]);
}
/* v12: checklist da expedição {itens:{pvcPri:{st,obs,em,por}…}} */
function lerCheck(t){ try{ const c = t ? JSON.parse(String(t).replace(/^'/, '')) : null; return c && c.itens ? c : null; }catch(e){ return null; } }
function checkNovo(){ const it = {}; ITENS_EXP.forEach(x => { it[x[0]] = {st:'pend', obs:''}; }); return {itens:it}; }
function checkResumo(c){ if(!c) return null; let ok = 0, tot = 0; ITENS_EXP.forEach(x => { const i = c.itens[x[0]] || {}; if(i.st === 'na') return; tot++; if(i.st === 'ok') ok++; }); return {ok:ok, tot:tot}; }
/* ---- aba Linha do tempo ---- */
function eventos(numero){
  const sh = planilha().getSheetByName(ABA_T); if(!sh) return [];
  const n = sh.getLastRow(); if(n < 2) return [];
  return sh.getRange(2, 1, n-1, CAB_T.length).getDisplayValues().filter(r => r[0] && (!numero || r[0] === numero)).map(r => {
    let arq = []; try{ arq = r[6] ? JSON.parse(r[6]) : []; }catch(e){}
    return {numero:r[0], em:r[1], codigo:normCod(r[2]), nome:r[3], tipo:r[4], texto:String(r[5]).replace(/^'/, ''), arquivos:arq,
      para:r[7] ? String(r[7]).split(',').map(normCod) : [], situacao:r[8]};
  });
}
/* grava o evento (e a situação nova, se houver) e notifica quem precisa saber */
function evento(l, f, u, tipo, texto, arquivos, para, situacao){
  const em = agora(), P = [];
  (para || []).forEach(c => { c = normCod(c); if(c && c !== u.codigo && P.indexOf(c) < 0) P.push(c); });
  planilha().getSheetByName(ABA_T).appendRow([l.numero, em, u.codigo || '', u.nome, tipo, seguro(String(texto || '').slice(0, 3000)),
    arquivos && arquivos.length ? JSON.stringify(arquivos) : '', P.join(','), situacao || '']);
  if(situacao) planilha().getSheetByName(ABA_A).appendRow([l.numero, situacao, u.nome, em, seguro(String(texto || '').slice(0, 500)), '']);
  SpreadsheetApp.flush();                          // o aparelho busca o texto logo depois do toque
  let n = 0, erro = '';
  P.forEach(c => { try{ n += notificar(c); }catch(err){ erro = String((err && err.message) || err).slice(0, 120); } });
  const txt = erro ? 'Falha na notificação: ' + erro : P.length ? (_SIM ? 'Teste (ver como): notificação não enviada' : n ? 'Notificado em ' + n + ' aparelho(s)' : 'Sem aparelho com notificação ativa') : '';
  if(situacao && txt){ const a = planilha().getSheetByName(ABA_A); a.getRange(a.getLastRow(), 6).setValue(txt); }
  return {em:em, para:P, push:n, texto:txt};
}
/* com quem está a bola */
function comQuem(sit, f, l){
  switch(sit){
    case 'Enviado à engenharia': return f && f.projetista ? {tipo:'pessoa', cod:f.projetista} : {tipo:'fila'};
    case 'Em orçamento': case 'Ajustes solicitados': return f && f.projetista ? {tipo:'pessoa', cod:f.projetista} : {tipo:'fila'};
    case 'Pendência com consultor': case 'Liberado ao consultor': case 'Proposta enviada': return {tipo:'pessoa', cod:l.codigo};
    case 'Aguardando validação': case 'Contrato em validação': return {tipo:'gerente'};
    case 'Venda fechada': return {tipo:'pessoa', cod:l.codigo};                                   // v11: falta anexar o pedido
    case 'Pedido para contrato': case 'Ajustes no contrato': case 'Contrato validado': return {tipo:'contratos'};
    case 'Contrato assinado': case 'Projeto executivo': return {tipo:'gerente'};                 // v12: gerente faz o executivo
    case 'Em expedição': case 'Expedição parcial': return {tipo:'expedicao'};
  }
  return {tipo:'nenhum'};
}
function rotuloQuem(q){ if(q.tipo === 'contratos'){ const c = codigosPerfil('Contratos').map(nomeDe); return 'Contratos' + (c.length ? ' (' + c.join(', ') + ')' : ''); }
  if(q.tipo === 'expedicao'){ const c = codigosPerfil('Expedição').map(nomeDe); return 'Expedição' + (c.length ? ' (' + c.join(', ') + ')' : ''); }
  return q.tipo === 'pessoa' ? nomeDe(q.cod) : q.tipo === 'fila' ? 'Fila dos projetistas' : q.tipo === 'gerente' ? 'Gerente de engenharia' : ''; }
function alvos(q){ return q.tipo === 'pessoa' ? [q.cod] : q.tipo === 'fila' ? projetistasOuGerente() : q.tipo === 'gerente' ? codigosPerfil('Admin') : q.tipo === 'contratos' ? contratos() : q.tipo === 'expedicao' ? expedicao() : []; }
function comigo(q, u){ return q.tipo === 'pessoa' ? q.cod === u.codigo : q.tipo === 'fila' ? (u.perfil === 'Projetista' || (u.perfil === 'Admin' && !codigosPerfil('Projetista').length))
  : q.tipo === 'gerente' ? u.perfil === 'Admin' : q.tipo === 'contratos' ? (ctrU(u) || (u.perfil === 'Admin' && !codigosPerfil('Contratos').length))
  : q.tipo === 'expedicao' ? (expU(u) || (u.perfil === 'Admin' && !codigosPerfil('Expedição').length)) : false; }
function projetistasOuGerente(){ const p = codigosPerfil('Projetista'); return p.length ? p : codigosPerfil('Admin'); }
/* quem acompanha a conversa: consultor dono, projetista (ou todos, se ninguém assumiu) e o gerente quando já participou/está validando */
function participantes(l, f, sit){
  if(EXEC.indexOf(sit) >= 0) return [l.codigo].concat(codigosPerfil('Admin'), sit === 'Projeto executivo' ? [] : expedicao());   // v12: consultor + gerente + expedição
  if(VENDIDO.indexOf(sit) >= 0) return [l.codigo].concat(contratos(), codigosPerfil('Admin'));   // v11: depois da venda a conversa é consultor + contratos + gerente
  const P = [l.codigo].concat(f && f.projetista ? [f.projetista] : projetistasOuGerente()), adm = codigosPerfil('Admin');
  if(sit === 'Aguardando validação') return P.concat(adm);
  const quem = {}; eventos(l.numero).forEach(e => { quem[e.codigo] = 1; });
  return P.concat(adm.filter(c => quem[c]));
}
function diasUteis(em){
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(em || '')); if(!m) return 0;
  const x = new Date(+m[1], +m[2] - 1, +m[3]), hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  let n = 0;
  for(let i = 0; i < 3660; i++){ x.setDate(x.getDate() + 1); if(x > hoje) break; const w = x.getDay(); if(w !== 0 && w !== 6) n++; }
  return n;
}

/* ---- pastas no Drive ---- */
/* v10.1: Projetos / Estado / Cidade / Código do projeto - Cliente  (o resto do jeito do app) */
const UFS = {AC:'Acre', AL:'Alagoas', AP:'Amapá', AM:'Amazonas', BA:'Bahia', CE:'Ceará', DF:'Distrito Federal', ES:'Espírito Santo', GO:'Goiás',
  MA:'Maranhão', MT:'Mato Grosso', MS:'Mato Grosso do Sul', MG:'Minas Gerais', PA:'Pará', PB:'Paraíba', PR:'Paraná', PE:'Pernambuco', PI:'Piauí',
  RJ:'Rio de Janeiro', RN:'Rio Grande do Norte', RS:'Rio Grande do Sul', RO:'Rondônia', RR:'Roraima', SC:'Santa Catarina', SP:'São Paulo', SE:'Sergipe', TO:'Tocantins'};
const nomePasta = x => String(x || '').replace(/[\\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();
/* "Franca - SP", "Franca/SP", "Franca SP", "Franca (SP)", "Franca-SP" → {estado:'São Paulo', cidade:'Franca'} */
function cidadeUF(m){
  m = String(m || '').replace(/\s+/g, ' ').trim();
  const g = /^(.*?)[\s\-\/,(]+([A-Za-z]{2})\)?\s*$/.exec(m), uf = g && UFS[g[2].toUpperCase()] ? g[2].toUpperCase() : '';
  const cidade = (uf ? g[1] : m).replace(/[\s\-\/,]+$/, '').trim();
  return {estado: uf ? UFS[uf] : 'Sem estado', cidade: nomePasta(cidade) || 'Sem cidade'};
}
/* acha a subpasta ignorando acento/maiúscula (não cria "franca" ao lado de "Franca") */
function subpastaNome(pai, nome){
  const k = chaveNome(nome), it = pai.getFolders();
  while(it.hasNext()){ const q = it.next(); if(chaveNome(q.getName()) === k) return q; }
  return pai.createFolder(nome);
}
function pastaProj(f, l){
  if(f.pasta){ try{ const p = DriveApp.getFolderById(f.pasta); if(p && !p.isTrashed()) return p; }catch(e){} }
  const lugar = cidadeUF(l.municipio);
  const pai = subpastaNome(subpastaNome(subpasta('Projetos'), lugar.estado), lugar.cidade);
  const nome = nomePasta(l.numero + ' - ' + (l.cliente || 'Sem cliente')).slice(0, 120);
  const p = pai.createFolder(nome);
  Object.keys(SUBS).forEach(k => p.createFolder(SUBS[k]));
  f.pasta = p.getId(); f.link = p.getUrl(); salvarFluxo(f);
  return p;
}
function subDe(p, k){ const nome = SUBS[k] || k, it = p.getFoldersByName(nome); return it.hasNext() ? it.next() : p.createFolder(nome); }
function listarPasta(p, pref, out, prof){
  out = out || []; pref = pref || ''; prof = prof || 0;
  const it = p.getFiles(), tz = Session.getScriptTimeZone();
  while(it.hasNext() && out.length < 300){
    const a = it.next(), nome = a.getName();
    out.push({id:a.getId(), nome:pref + nome, tam:a.getSize(), mod:Utilities.formatDate(a.getLastUpdated(), tz, 'yyyy-MM-dd HH:mm:ss'), url:a.getUrl(),
      pdf:/\.pdf$/i.test(nome) || a.getMimeType() === 'application/pdf'});
  }
  if(prof < 3){ const ps = p.getFolders(); while(ps.hasNext()){ const q = ps.next(); listarPasta(q, pref + q.getName() + '/', out, prof + 1); } }
  return prof ? out : out.sort((a, b) => a.nome.localeCompare(b.nome));
}
function pertence(a, pastaId, prof){
  prof = prof || 0; if(prof > 6) return false;
  const it = a.getParents();
  while(it.hasNext()){ const q = it.next(); if(q.getId() === pastaId || pertence(q, pastaId, prof + 1)) return true; }
  return false;
}
function caminhoPasta(p){
  const nomes = [p.getName()]; let q = p;
  for(let i = 0; i < 15; i++){ const it = q.getParents(); if(!it.hasNext()) break; q = it.next(); nomes.unshift(q.getName()); }
  return nomes.join('\\').replace(/^My Drive/, 'Meu Drive');
}
function copiar(id, dest, pref){
  const a = DriveApp.getFileById(id), c = a.makeCopy(pref + a.getName(), dest);
  return {id:c.getId(), nome:c.getName(), tam:a.getSize(), pub:false};
}
/* arquivos escolhidos (ids) que precisam estar dentro de uma pasta */
function arquivosDe(ids, dentro, pub){
  return (Array.isArray(ids) ? ids : []).slice(0, 60).map(x => {
    const a = DriveApp.getFileById(String(typeof x === 'object' ? x.id : x));
    if(!pertence(a, dentro.getId())) throw new Error('Arquivo fora da pasta esperada: ' + a.getName());
    return {id:a.getId(), nome:a.getName(), tam:a.getSize(), pub:!!pub};
  });
}
/* anexos de mensagem: o que o consultor vê fica em 05 Mensagens (ou 01 Consultor); anexo interno pode estar em qualquer pasta do projeto */
function anexos(p, u, p0, sit){
  const msgs = subDe(p0, 'mensagens').getId(), cons = subDe(p0, 'consultor').getId(), priv = interno(u) || ctrU(u) || expU(u);
  const ctrId = ctrU(u) ? subDe(p0, 'contrato').getId() : '', expId = expU(u) ? pastaExp(p0).getId() : '';
  return (Array.isArray(p.arquivos) ? p.arquivos : []).slice(0, 20).map(x => {
    const id = String(typeof x === 'object' ? x.id : x), pub = !priv || (typeof x === 'object' && !!x.pub);
    const a = DriveApp.getFileById(id);
    const ok = pub ? (pertence(a, msgs) || pertence(a, cons)) : pertence(a, ctrU(u) ? ctrId : expU(u) ? expId : p0.getId());
    if(!ok) throw new Error('Arquivo fora da pasta do projeto: ' + a.getName());
    const o = {id:a.getId(), nome:a.getName(), tam:a.getSize(), pub:pub};
    if(!pub && (ctrU(u) || (u.perfil === 'Admin' && VENDIDO.indexOf(sit) >= 0))) o.ctr = true;   // v11: anexo interno na etapa do contrato
    if(!pub && (expU(u) || (u.perfil === 'Admin' && EXEC.indexOf(sit) >= 0 && sit !== 'Projeto executivo'))) o.exp = true;   // v12: expedição também vê
    return o;
  });
}
/* v11: arquivos do contrato (dentro de 06 Contrato) */
function arqContrato(p, p0, sub){
  const pasta = sub ? subDe(subDe(p0, 'contrato'), sub) : subDe(p0, 'contrato');
  return arquivosDe(p.arquivos, pasta, false).map(a => { a.ctr = true; return a; });
}
/* v12: 07 Executivo/Expedição (listas congeladas E1, E2… e Comprovantes) */
function pastaExp(p0){ return subDe(subDe(p0, 'executivo'), 'Expedição'); }
function alteradosDesde(p0, desde){ return desde ? listarPasta(subDe(p0, 'trabalho')).filter(a => a.mod > desde) : []; }

/* ---- leitura ---- */
function itemFluxo(l, f, s, u){
  const sit = (s && s.status) || 'Enviado à engenharia', q = comQuem(sit, f, l), desde = (s && s.em) || f.entrou;
  return {numero:l.numero, rev:l.rev, cliente:l.cliente, propriedade:l.propriedade, municipio:l.municipio, area:l.area, tipo:l.tipo,
    consultor:l.consultor, codigo:l.codigo, situacao:sit, desde:desde, dias:ANDANDO.indexOf(sit) >= 0 ? diasUteis(desde) : 0,
    projetista:f.projetista || '', projetistaNome:f.projetista ? nomeDe(f.projetista) : '', versao:f.versao, entrou:f.entrou, contrato:f.contrato || 0,
    com:rotuloQuem(q), comigo:comigo(q, u), ativo:ANDANDO.indexOf(sit) >= 0, venda:VENDA_TOTAL.indexOf(sit) >= 0,
    fase:['Venda fechada'].concat(CONTRATO).indexOf(sit) >= 0 ? 'ctr' : sit === 'Contrato assinado' || EXEC.indexOf(sit) >= 0 ? 'exec' : '',
    exped:f.exped || 0, expRes:checkResumo(f.check)};
}
function fluxoLista(u){
  const F = fluxos(), st = situacoes(), L = ultimas(); let itens = [];
  Object.keys(F).forEach(n => { const f = F[n], l = L[n]; if(f.entrou && l && podeVer(u, l)) itens.push(itemFluxo(l, f, st[n], u)); });
  if(expU(u)) itens = itens.filter(x => x.exped > 0 || EXPED.indexOf(x.situacao) >= 0);   // v12: a expedição só vê o que foi enviado para ela
  itens.sort((a, b) => String(b.desde).localeCompare(String(a.desde)));
  const fora = u.perfil !== 'Admin' ? [] : Object.keys(L).filter(n => !(F[n] && F[n].entrou)).map(n => L[n])
    .sort((a, b) => String(b.salvo).localeCompare(String(a.salvo))).slice(0, 300)
    .map(l => ({numero:l.numero, rev:l.rev, cliente:l.cliente, propriedade:l.propriedade, consultor:l.consultor, salvo:l.salvo,
      situacao:(st[l.numero] && st[l.numero].status) || 'Recebido'}));
  return {ok:true, eu:{codigo:u.codigo, nome:u.nome, perfil:u.perfil}, itens:itens, fora:fora};
}
/* o que esta pessoa pode fazer agora neste protocolo */
function acoesPara(u, l, f, sit){
  const A = [], adm = u.perfil === 'Admin', dono = l.codigo === u.codigo, proj = u.perfil === 'Projetista', meu = !!(f && f.projetista && f.projetista === u.codigo);
  if(!f || !f.entrou){ if(adm) A.push('iniciar'); return A; }
  const orc = sit === 'Em orçamento' || sit === 'Ajustes solicitados';
  A.push('mensagem');
  if(sit === 'Enviado à engenharia' && (adm || (proj && (!f.projetista || meu)))) A.push('assumir');
  if(orc && proj && !meu) A.push('assumir');                                    // outro projetista pega (férias, troca)
  if(orc && (adm || meu)){ A.push('enviarValidacao'); A.push('pedirInfo'); }
  if(sit === 'Pendência com consultor' && (adm || dono)) A.push('responder');
  if(sit === 'Aguardando validação' && adm){ A.push('aprovar'); A.push('devolver'); }
  if(sit === 'Liberado ao consultor' && (adm || dono)) A.push('proposta');
  if((sit === 'Liberado ao consultor' || sit === 'Proposta enviada' || sit === 'Venda fechada') && (adm || dono)) A.push('resultado');
  const ctr = ctrU(u);                                                           // v11: contrato
  if((sit === 'Venda fechada' || sit === 'Pedido para contrato') && (adm || dono)) A.push('enviarPedido');
  if((sit === 'Pedido para contrato' || sit === 'Ajustes no contrato') && (adm || ctr)) A.push('enviarContrato');
  if(sit === 'Contrato em validação' && adm){ A.push('aprovarContrato'); A.push('devolverContrato'); }
  if(sit === 'Contrato validado' && (adm || ctr)) A.push('concluirContrato');
  if(VENDA_TOTAL.indexOf(sit) >= 0 && (adm || ctr)) A.push('contrato');
  const exp = expU(u);                                                           // v12: executivo + expedição
  if(sit === 'Contrato assinado' && adm) A.push('iniciarExecutivo');
  if((sit === 'Projeto executivo' || EXPED.indexOf(sit) >= 0) && adm){ A.push('enviarExpedicao'); A.push('executivo'); }
  if(EXPED.indexOf(sit) >= 0 && (adm || exp)){ A.push('registrarExpedicao'); A.push('confirmarExpedicao'); A.push('expedicao'); }
  if(ATIVOS.indexOf(sit) >= 0 && (adm || dono)) A.push('cancelar');
  if((interno(u) && ATIVOS.indexOf(sit) >= 0) || adm) A.push('trabalho');
  if(adm && ANDANDO.indexOf(sit) < 0) A.push('reabrir');
  return A;
}
function protoDetalhe(u, numero){
  const l = ultimas()[numero]; if(!l) throw new Error('Protocolo ' + numero + ' não encontrado');
  if(!podeVer(u, l)) throw new Error('Este protocolo pertence a outro consultor');
  const f = fluxos()[numero] || null, s = situacoes()[numero] || null, noFluxo = !!(f && f.entrou);
  if(expU(u) && !(f && (f.exped > 0 || EXPED.indexOf(s && s.status) >= 0))) throw new Error('Este protocolo ainda não foi enviado para a expedição');
  const sit = (s && s.status) || (noFluxo ? 'Enviado à engenharia' : 'Recebido');
  const ev = noFluxo ? eventos(numero).map(e => ({em:e.em, codigo:e.codigo, nome:e.nome, tipo:e.tipo, texto:e.texto, situacao:e.situacao,
    arquivos:e.arquivos.filter(a => ve(u, a)), ocultos:e.arquivos.filter(a => !ve(u, a)).length, avisados:e.para.map(nomeDe)})) : [];
  let arq = null;
  const vCtr = noFluxo && f.pasta && (u.perfil === 'Admin' || ctrU(u)) && VENDA_TOTAL.indexOf(sit) >= 0;
  const vExp = noFluxo && f.pasta && (u.perfil === 'Admin' || expU(u)) && EXEC.indexOf(sit) >= 0;
  if(noFluxo && f.pasta && (interno(u) || vCtr || vExp)){
    try{ const p = DriveApp.getFolderById(f.pasta);
      arq = interno(u) ? {link:p.getUrl(), caminho:caminhoPasta(p), trabalho:listarPasta(subDe(p, 'trabalho')), liberado:listarPasta(subDe(p, 'liberado')), envioEm:f.envioEm || ''} : {};
      if(vCtr){ const c = subDe(p, 'contrato');                                  // v11: pedido + minutas do contrato
        const L = x => listarPasta(x).map(a => { if(!interno(u)) delete a.url; return a; });   // Contratos não tem acesso ao Drive: baixa pelo app
        arq.contrato = {pedido:L(subDe(c, 'Pedido')), minutas:L(subDe(c, 'Minutas')), versao:f.contrato || 0}; }
      if(vExp){ const ex = subDe(p, 'executivo'), pe = pastaExp(p);                // v12: executivo + expedição
        const L = x => listarPasta(x).map(a => { if(!interno(u)) delete a.url; return a; });
        if(u.perfil === 'Admin') arq.executivo = {link:ex.getUrl(), arquivos:listarPasta(ex).filter(a => a.nome.indexOf('Expedição/') !== 0)};
        arq.expedicao = {listas:f.exped ? L(subDe(pe, 'E' + f.exped)) : [], comprovantes:L(subDe(pe, 'Comprovantes')), versao:f.exped || 0}; }
    }catch(e){ arq = {erro:'Pasta do projeto não encontrada no Drive'}; }
  }
  const item = noFluxo ? itemFluxo(l, f, s, u) : {numero:l.numero, rev:l.rev, cliente:l.cliente, propriedade:l.propriedade, municipio:l.municipio, area:l.area,
    tipo:l.tipo, consultor:l.consultor, codigo:l.codigo, situacao:sit, desde:s ? s.em : l.salvo, dias:0, com:'', comigo:false, ativo:false};
  const exped = noFluxo && f.exped ? {itens:ITENS_EXP.map(x => ({k:x[0], nome:x[1]})), check:f.check || checkNovo(), versao:f.exped} : null;   // v12: checklist (todos que veem o protocolo)
  return {ok:true, item:item, noFluxo:noFluxo, eventos:ev, arquivos:arq, exped:exped, acoes:acoesPara(u, l, f, sit), eu:{codigo:u.codigo, nome:u.nome, perfil:u.perfil}};
}

/* ---- ações ---- */
function fluxoAcao(u, p){
  const numero = traduzir(p.numero), tipo = String(p.tipo || ''), texto = String(p.texto || '').trim().slice(0, 3000);
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const l = ultimas()[numero]; if(!l) throw new Error('Protocolo ' + numero + ' não encontrado');
    if(!podeVer(u, l)) throw new Error('Este protocolo pertence a outro consultor');
    let f = fluxos()[numero] || null; const s = situacoes()[numero];
    const sit = (s && s.status) || (f && f.entrou ? 'Enviado à engenharia' : 'Recebido');
    if(acoesPara(u, l, f, sit).indexOf(tipo) < 0) throw new Error('Ação não permitida agora (situação: ' + sit + ')');
    const precisa = () => { if(!texto) throw new Error('Escreva a mensagem (obrigatória nesta etapa)'); };
    const proj = () => f.projetista ? [f.projetista] : projetistasOuGerente(), adm = () => codigosPerfil('Admin');
    let ev;
    switch(tipo){
      case 'iniciar':
        f = f || {numero:numero}; f.entrou = agora(); pastaProj(f, l); salvarFluxo(f);
        ev = evento(l, f, u, 'envio', texto || 'Protocolo colocado no fluxo de projetos', [], proj(), 'Enviado à engenharia'); break;
      case 'mensagem': {
        const arq = anexos(p, u, pastaProj(f, l), sit);
        if(!texto && !arq.length) throw new Error('Escreva a mensagem ou anexe um arquivo');
        let para = participantes(l, f, sit);
        // v15: antes da validação, anexo do projetista pela conversa é INTERNO (o consultor só recebe o que o gerente liberar)
        //      e o gerente passa a ser avisado — orçamento pronto vai por "Enviar para validação"
        if(PRE_VALID.indexOf(sit) >= 0 && u.perfil === 'Projetista' && arq.length){
          arq.forEach(a => { a.pub = false; });
          para = para.concat(adm().filter(c => para.indexOf(c) < 0));
        }
        ev = evento(l, f, u, 'msg', texto, arq, para, ''); break; }
      case 'assumir': {
        const antes = f.projetista; f.projetista = u.codigo; f.alerta = ''; salvarFluxo(f);
        ev = evento(l, f, u, 'assumir', texto || (u.nome + ' assumiu o orçamento'), [], [l.codigo, antes], 'Em orçamento'); break; }
      case 'pedirInfo':
        precisa(); ev = evento(l, f, u, 'pedido', texto, anexos(p, u, pastaProj(f, l), sit), [l.codigo], 'Pendência com consultor'); break;
      case 'responder':
        precisa(); ev = evento(l, f, u, 'resposta', texto, anexos(p, u, pastaProj(f, l), sit), proj(), 'Em orçamento'); break;
      case 'enviarValidacao': {
        const p0 = pastaProj(f, l), sel = arquivosDe(p.arquivos, subDe(p0, 'trabalho'), false);
        if(!sel.length) throw new Error('Escolha os arquivos da pasta 02 Trabalho que vão para a validação');
        f.versao = (f.versao || 0) + 1;
        const dest = subDe(subDe(p0, 'versoes'), 'V' + f.versao);
        const cop = sel.map(a => copiar(a.id, dest, numero + ' V' + f.versao + ' - '));   // cópia CONGELADA do que foi enviado
        f.envioEm = agora(); f.alerta = ''; salvarFluxo(f);
        ev = evento(l, f, u, 'versao', 'Versão V' + f.versao + ' enviada para validação (' + cop.length + ' arquivo' + (cop.length > 1 ? 's' : '') + ')' + (texto ? '\n' + texto : ''),
          cop, adm(), 'Aguardando validação'); break; }
      case 'devolver': case 'aprovar': {
        if(tipo === 'devolver') precisa();
        const p0 = pastaProj(f, l), v = f.versao || 1, vp = subDe(subDe(p0, 'versoes'), 'V' + v);
        const alt = alteradosDesde(p0, f.envioEm);                                  // o que o gerente mexeu na pasta de trabalho
        const cop = alt.map(a => { const c = copiar(a.id, subDe(vp, 'Alterado na validação'), numero + ' V' + v + ' validação - '); c.alt = true; return c; });
        let txt, lista;
        if(tipo === 'aprovar'){
          const pdfs = arquivosDe(p.arquivos, subDe(p0, 'liberado'), true);
          if(!pdfs.length) throw new Error('Escolha ao menos um PDF da pasta 04 Liberado para liberar ao consultor');
          pdfs.forEach(a => { if(!/\.pdf$/i.test(a.nome)) throw new Error('Só PDF pode ser liberado ao consultor: ' + a.nome); });
          lista = pdfs.concat(cop); txt = 'Orçamento V' + v + ' aprovado e liberado ao consultor' + (texto ? '\n' + texto : '');
        } else { lista = anexos(p, u, p0, sit).concat(cop); txt = texto; }
        if(alt.length) txt += '\nAlterado(s) na validação: ' + alt.map(a => a.nome).join(', ');
        f.alerta = ''; salvarFluxo(f);
        ev = tipo === 'aprovar' ? evento(l, f, u, 'aprovado', txt, lista, [l.codigo].concat(proj()), 'Liberado ao consultor')
                                : evento(l, f, u, 'devolvido', txt, lista, proj(), 'Ajustes solicitados');
        break; }
      case 'proposta': ev = evento(l, f, u, 'situacao', texto, [], adm().concat(proj(), [l.codigo]), 'Proposta enviada'); break;
      case 'resultado': {
        const r = String(p.resultado || ''); if(['Venda fechada','Perdido'].indexOf(r) < 0) throw new Error('Resultado inválido');
        ev = evento(l, f, u, 'situacao', texto, [], adm().concat(proj(), [l.codigo]), r); break; }
      case 'enviarPedido': {                                                     // v11: pedido do cliente → cópia p/ contratos e gerente
        const arq = arqContrato(p, pastaProj(f, l), 'Pedido').map(a => { a.pub = true; return a; });
        if(!arq.length) throw new Error('Anexe o pedido (PDF ou foto)');
        arq.forEach(a => { if(!/\.(pdf|jpe?g|png|gif|webp|heic|heif)$/i.test(a.nome)) throw new Error('O pedido precisa ser PDF ou imagem: ' + a.nome); });
        f.alerta = ''; salvarFluxo(f);
        ev = evento(l, f, u, 'pedidoVenda', 'Pedido de venda anexado — cópia para o contrato' + (texto ? '\n' + texto : ''), arq, contratos().concat(adm()), 'Pedido para contrato'); break; }
      case 'enviarContrato': {
        const p0 = pastaProj(f, l), sel = arqContrato(p, p0, 'Minutas');
        if(!sel.length) throw new Error('Escolha ou envie o arquivo do contrato');
        f.contrato = (f.contrato || 0) + 1;
        const dest = subDe(subDe(subDe(p0, 'contrato'), 'Versões'), 'C' + f.contrato);
        const cop = sel.map(a => { const c = copiar(a.id, dest, numero + ' Contrato C' + f.contrato + ' - '); c.ctr = true; return c; });   // cópia CONGELADA
        f.alerta = ''; salvarFluxo(f);
        ev = evento(l, f, u, 'contrato', 'Contrato C' + f.contrato + ' enviado para validação (' + cop.length + ' arquivo' + (cop.length > 1 ? 's' : '') + ')' + (texto ? '\n' + texto : ''),
          cop, adm(), 'Contrato em validação'); break; }
      case 'aprovarContrato': case 'devolverContrato': {
        if(tipo === 'devolverContrato') precisa();
        const arq = arqContrato(p, pastaProj(f, l)), v = f.contrato || 1;
        f.alerta = ''; salvarFluxo(f);
        ev = tipo === 'aprovarContrato'
          ? evento(l, f, u, 'contratoOk', 'Contrato C' + v + ' validado pelo gerente' + (texto ? '\n' + texto : ''), arq, contratos(), 'Contrato validado')
          : evento(l, f, u, 'contratoDevolvido', texto, arq, contratos(), 'Ajustes no contrato');
        break; }
      case 'concluirContrato': {
        const arq = arqContrato(p, pastaProj(f, l));
        f.alerta = ''; salvarFluxo(f);
        ev = evento(l, f, u, 'assinado', texto || 'Contrato assinado', arq, adm().concat(contratos(), [l.codigo]), 'Contrato assinado'); break; }
      case 'iniciarExecutivo': {                                                  // v12: 07 Executivo = cópia da versão final
        const p0 = pastaProj(f, l), ex = subDe(p0, 'executivo'), v = f.versao || 0, pegar = {};
        const limpa = n => String(n).replace(new RegExp('^' + numero.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' V\\d+( validação)? - '), '');
        const dePasta = (q, so) => { const it = q.getFiles(); while(it.hasNext()){ const a = it.next(); pegar[limpa(a.getName())] = a; } };
        let origem;
        if(v){ const vp = subDe(subDe(p0, 'versoes'), 'V' + v); dePasta(vp); const alt = vp.getFoldersByName('Alterado na validação'); if(alt.hasNext()) dePasta(alt.next()); origem = 'versão final V' + v; }
        else { dePasta(subDe(p0, 'trabalho')); origem = 'pasta 02 Trabalho'; }
        const nomes = Object.keys(pegar);
        nomes.forEach(nm => { const it = ex.getFilesByName(nm); while(it.hasNext()) it.next().setTrashed(true); pegar[nm].makeCopy(nm, ex); });
        pastaExp(p0);
        f.alerta = ''; salvarFluxo(f);
        ev = evento(l, f, u, 'executivo', 'Projeto executivo iniciado sobre a ' + origem + ' (' + nomes.length + ' arquivo' + (nomes.length === 1 ? '' : 's') + ' copiado' + (nomes.length === 1 ? '' : 's') + ' para 07 Executivo)' + (texto ? '\n' + texto : ''),
          [], [l.codigo], 'Projeto executivo'); break; }
      case 'enviarExpedicao': {                                                   // v12: lista final (Excel) → expedição
        const p0 = pastaProj(f, l), ex = subDe(p0, 'executivo'), pe = pastaExp(p0);
        const sel = arquivosDe(p.arquivos, ex, false);
        if(!sel.length) throw new Error('Escolha os arquivos da pasta 07 Executivo que vão para a expedição');
        sel.forEach(a => { if(pertence(DriveApp.getFileById(a.id), pe.getId())) throw new Error('Escolha os arquivos de trabalho do executivo (não os já enviados): ' + a.nome); });
        if(!sel.some(a => /\.(xlsx?|xlsm|csv|ods)$/i.test(a.nome))) throw new Error('Inclua a lista final de materiais em Excel');
        const novo = !f.exped; f.exped = (f.exped || 0) + 1;
        const dest = subDe(pe, 'E' + f.exped);
        const cop = sel.map(a => { const c = copiar(a.id, dest, numero + ' Lista E' + f.exped + ' - '); c.exp = true; return c; });   // cópia CONGELADA
        if(!f.check) f.check = checkNovo();
        f.alerta = ''; salvarFluxo(f);
        ev = evento(l, f, u, 'expedicao', (novo ? 'Lista final enviada para a expedição' : 'Lista REVISADA enviada para a expedição') + ' — E' + f.exped + ' (' + cop.length + ' arquivo' + (cop.length > 1 ? 's' : '') + ')' + (texto ? '\n' + texto : ''),
          cop, expedicao().concat([l.codigo]), 'Em expedição'); break; }
      case 'registrarExpedicao': case 'confirmarExpedicao': {                     // v12: checklist da expedição
        const p0 = pastaProj(f, l), c = f.check || checkNovo(), novo = p.itens ? (typeof p.itens === 'string' ? JSON.parse(p.itens) : p.itens) : {}, mud = [];
        ITENS_EXP.forEach(x => { const k = x[0], n = novo[k]; if(!n) return;
          const st = String(n.st || ''); if(!ST_EXP[st]) throw new Error('Situação inválida em ' + x[1]);
          const obs = String(n.obs || '').trim().slice(0, 300), a = c.itens[k] || {st:'pend', obs:''};
          if(a.st !== st || (a.obs || '') !== obs){ c.itens[k] = {st:st, obs:obs, em:agora(), por:u.nome}; mud.push(x[1] + ': ' + ST_EXP[st] + (obs ? ' (' + obs + ')' : '')); } });
        const arq = arquivosDe(p.arquivos, subDe(pastaExp(p0), 'Comprovantes'), false).map(a => { a.exp = true; return a; });
        const falta = ITENS_EXP.filter(x => { const i = c.itens[x[0]] || {}; return i.st !== 'ok' && i.st !== 'na'; }).map(x => x[1]);
        if(tipo === 'confirmarExpedicao' && falta.length) throw new Error('Ainda falta marcar como enviado (ou "não se aplica"): ' + falta.join(', '));
        if(tipo === 'registrarExpedicao' && !mud.length && !arq.length && !texto) throw new Error('Nada mudou: marque algum item, anexe um comprovante ou escreva uma observação');
        f.check = c; f.alerta = ''; salvarFluxo(f);
        const txt = (tipo === 'confirmarExpedicao' ? 'Todo o material foi enviado' : 'Andamento da expedição') + (mud.length ? '\n' + mud.join('\n') : '') + (texto ? '\n' + texto : '');
        ev = tipo === 'confirmarExpedicao'
          ? evento(l, f, u, 'expOk', txt, arq, codigosPerfil('Admin').concat([l.codigo]), 'Material enviado')
          : evento(l, f, u, 'expParcial', txt, arq, codigosPerfil('Admin'), 'Expedição parcial');
        break; }
      case 'executivo': case 'expedicao': throw new Error('Use o envio de arquivo');
      case 'contrato': throw new Error('Use o envio de arquivo');
      case 'cancelar': ev = evento(l, f, u, 'situacao', texto, [], participantes(l, f, sit).concat(adm()), 'Cancelado'); break;
      case 'reabrir':
        if(sit === 'Material enviado'){ ev = evento(l, f, u, 'situacao', texto || 'Expedição reaberta pelo gerente', [], expedicao().concat([l.codigo]), 'Expedição parcial'); break; }   // v12
        ev = evento(l, f, u, 'situacao', texto || 'Reaberto pelo gerente', [], proj().concat([l.codigo]), f.projetista ? 'Em orçamento' : 'Enviado à engenharia'); break;
      case 'trabalho': throw new Error('Use o envio de arquivo');
      default: throw new Error('Ação inválida');
    }
    return {ok:true, evento:ev};
  } finally { lock.releaseLock(); }
}
/* consultor envia o protocolo (PDF + KML + anexos já subidos em 01 Consultor) — 1º envio ou revisão */
function enviarEng(u, p){
  const numero = traduzir(p.numero), texto = String(p.texto || '').trim().slice(0, 3000);
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    const l = ultimas()[numero]; if(!l) throw new Error('Protocolo ' + numero + ' não encontrado');
    if(l.codigo !== u.codigo && u.perfil !== 'Admin') throw new Error('Este protocolo pertence a outro consultor');
    const f = fluxos()[numero] || {numero:numero};
    const p0 = pastaProj(f, l), arq = arquivosDe(p.arquivos, subDe(p0, 'consultor'), true);
    const novo = !f.entrou; if(novo) f.entrou = agora();
    f.alerta = ''; salvarFluxo(f);
    const para = f.projetista ? [f.projetista] : projetistasOuGerente();
    const ev = evento(l, f, u, 'envio', 'Protocolo ' + l.numero + (l.rev ? ' R' + l.rev : '') + ' enviado à engenharia' + (l.rev ? ' (revisão do consultor)' : '') + (texto ? '\n' + texto : ''),
      arq, para, 'Enviado à engenharia');
    return {ok:true, evento:ev, novo:novo, pasta:f.link};
  } finally { lock.releaseLock(); }
}
/* um arquivo por chamada (base64). Destinos: consultor (01) · trabalho (02) · interno (03/Anexos internos) · liberado (04) · mensagens (05) */
function upload(u, p){
  const numero = traduzir(p.numero), dest = String(p.destino || '');
  const l = ultimas()[numero]; if(!l) throw new Error('Protocolo ' + numero + ' não encontrado');
  if(!podeVer(u, l)) throw new Error('Este protocolo pertence a outro consultor');
  const adm = u.perfil === 'Admin';
  const pode = {consultor: l.codigo === u.codigo || adm, mensagens: true, trabalho: interno(u), interno: interno(u), liberado: adm,
    pedido: l.codigo === u.codigo || adm, contrato: ctrU(u) || adm, ctranexo: ctrU(u) || adm,          // v11: 06 Contrato
    executivo: adm, expedicao: expU(u) || adm}[dest];                                                  // v12: 07 Executivo
  if(!pode) throw new Error('Você não pode enviar arquivos para esta pasta');
  const nome = String(p.nome || '').replace(/[\\\/:*?"<>|]+/g, '-').replace(/^\.+/, '').trim().slice(0, 150);
  if(!nome) throw new Error('Arquivo sem nome');
  const bytes = Utilities.base64Decode(String(p.b64 || ''));
  if(!bytes.length) throw new Error('Arquivo vazio: ' + nome);
  if(bytes.length > MAX_UP) throw new Error('Arquivo grande demais para o app (máx. 25 MB): ' + nome + ' — coloque direto na pasta do Drive');
  let pasta;
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try{
    let f = fluxos()[numero];
    if(!f || (!f.entrou && dest !== 'consultor')){ if(dest !== 'consultor') throw new Error('Este protocolo ainda não está no fluxo'); }
    f = f || {numero:numero};
    pasta = pastaProj(f, l);
  } finally { lock.releaseLock(); }
  const SUB_CTR = {pedido:'Pedido', contrato:'Minutas', ctranexo:'Anexos'};
  const alvo = dest === 'interno' ? subDe(subDe(pasta, 'versoes'), 'Anexos internos') : SUB_CTR[dest] ? subDe(subDe(pasta, 'contrato'), SUB_CTR[dest])
    : dest === 'expedicao' ? subDe(pastaExp(pasta), 'Comprovantes') : subDe(pasta, dest);
  if(dest === 'trabalho' || dest === 'liberado' || dest === 'consultor' || dest === 'contrato' || dest === 'pedido' || dest === 'executivo'){ const it = alvo.getFilesByName(nome); while(it.hasNext()) it.next().setTrashed(true); }   // substitui (o antigo vai p/ a lixeira)
  const a = alvo.createFile(Utilities.newBlob(bytes, String(p.mime || '') || 'application/octet-stream', nome));
  return {ok:true, arquivo:{id:a.getId(), nome:a.getName(), tam:bytes.length, url:a.getUrl()}};
}
/* download pelo app: interno baixa qualquer arquivo da pasta; consultor/gestor só o que foi liberado/anexado para ele */
function baixarArq(u, p){
  const numero = traduzir(p.numero), id = String(p.id || '');
  const l = ultimas()[numero]; if(!l) throw new Error('Protocolo ' + numero + ' não encontrado');
  if(!podeVer(u, l)) throw new Error('Este protocolo pertence a outro consultor');
  const f = fluxos()[numero]; if(!f || !f.pasta) throw new Error('Protocolo sem pasta de projeto');
  const a = DriveApp.getFileById(id);
  if(!pertence(a, f.pasta)) throw new Error('Arquivo não pertence a este protocolo');
  const evOk = eventos(numero).some(e => e.arquivos.some(x => x.id === id && ve(u, x)));   // v11: contrato só Admin/Contratos
  if(u.perfil !== 'Admin' && !evOk){
    const p0 = DriveApp.getFolderById(f.pasta), naCtr = pertence(a, subDe(p0, 'contrato').getId()), naExp = pertence(a, pastaExp(p0).getId());
    if(ctrU(u) ? !naCtr : expU(u) ? !naExp : (!interno(u) || naCtr)) throw new Error(naCtr ? 'Arquivo do contrato (só gerente e contratos)' : expU(u) ? 'Arquivo interno da engenharia (a expedição baixa só a lista enviada para ela)' : 'Arquivo interno da engenharia');
  }
  if(a.getSize() > 35 * 1024 * 1024) throw new Error('Arquivo grande demais para baixar pelo app — abra pela pasta do Drive');
  const b = a.getBlob();
  return {ok:true, nome:a.getName(), mime:b.getContentType() || 'application/octet-stream', b64:Utilities.base64Encode(b.getBytes())};
}

/* ---- alerta de etapa parada (gatilho diário, 8h, só dias úteis) ---- */
function instalarAlertas(){
  ScriptApp.getProjectTriggers().forEach(t => { if(t.getHandlerFunction() === 'alertasDiarios') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('alertasDiarios').timeBased().everyDays(1).atHour(8).create();
}
function alertasDiarios(){
  _CONS = null; garantirAbas();
  const w = new Date().getDay(); if(w === 0 || w === 6) return 0;
  const F = fluxos(), st = situacoes(), L = ultimas(), SIS = {codigo:'', nome:'Alerta automático'}; let n = 0;
  Object.keys(F).forEach(k => {
    const f = F[k], s = st[k], l = L[k];
    if(!f.entrou || !s || !l || ANDANDO.indexOf(s.status) < 0 || SEM_ALERTA.indexOf(s.status) >= 0) return;
    const d = diasUteis(s.em); if(d < 3) return;
    if(f.alerta && f.alerta > s.em && diasUteis(f.alerta) < 3) return;          // já avisou nesta etapa há menos de 3 dias úteis
    const q = comQuem(s.status, f, l), quem = rotuloQuem(q);
    evento(l, f, SIS, 'alerta', 'Parado há ' + d + ' dias úteis em "' + s.status + '"' + (quem ? ' — com ' + quem : ''), [], alvos(q).concat(codigosPerfil('Admin')), '');
    f.alerta = agora(); salvarFluxo(f); n++;
  });
  return n;
}
/* ---- pasta Projetos compartilhada (editor) com os Projetistas ativos que têm e-mail ---- */
function sincronizarProjetistas(){
  const pasta = subpasta('Projetos'), cs = consultores();
  const atuais = pasta.getEditors().map(e => String(e.getEmail()).toLowerCase()), add = [], rem = [];
  cs.forEach(c => {
    const e = String(c.email || '').toLowerCase(); if(!e || c.perfil === 'Admin') return;
    const deve = c.ativo && c.perfil === 'Projetista', tem = atuais.indexOf(e) >= 0;
    if(deve && !tem){ pasta.addEditor(e); add.push(c.nome); }
    else if(!deve && tem){ try{ pasta.removeEditor(e); rem.push(c.nome); }catch(err){} }
  });
  const todos = cs.filter(c => c.ativo && c.perfil === 'Projetista' && c.email).map(c => c.nome);
  return (todos.join(', ') || 'nenhum (cadastre o e-mail Google do projetista em Usuários)') + (add.length ? ' · adicionado(s): ' + add.join(', ') : '') + (rem.length ? ' · removido(s): ' + rem.join(', ') : '');
}
function compartilharSeguro(perfil){
  if(perfil !== 'Projetista') return '';
  _CONS = null;
  try{ return sincronizarProjetistas(); }catch(err){ return 'Falha ao compartilhar a pasta Projetos: ' + String((err && err.message) || err); }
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
