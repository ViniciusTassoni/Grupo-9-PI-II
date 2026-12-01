'use strict';

// ==================================================
// CONFIGURACOES E ESTADO GLOBAL DA APLICACAO
// ==================================================

// Chaves usadas para guardar dados permanentes e a sessao do usuario no navegador.
const STORAGE_KEY = 'programaFidelidadeDadosV2';
const SESSAO_KEY = 'programaFidelidadeSessaoV2';

// Variaveis que armazenam os dados gerais e o usuario atualmente conectado.
let dados = null;
let usuarioAtual = null;
let tipoUsuario = null;
let telaAtual = 'login';
let feedbackEmEdicao = null;

// ==================================================
// VALIDACAO E ARMAZENAMENTO DOS DADOS
// ==================================================

// Verifica se o objeto carregado possui todas as listas e o contador necessarios.
function validarDados(registro) {
  return registro &&
    Array.isArray(registro.clientes) &&
    Array.isArray(registro.brindes) &&
    Array.isArray(registro.feedbacks) &&
    Array.isArray(registro.compras) &&
    Number.isInteger(registro.proximoId);
}

// Associa feedbacks antigos ao usuario correspondente, usando o nome do cliente.
function associarFeedbacksAosClientes(registro) {
  registro.feedbacks.forEach(feedback => {
    if (feedback.usuario) return;
    const clientes = registro.clientes.filter(cliente => cliente.nome === feedback.nome);
    if (clientes.length === 1) feedback.usuario = clientes[0].usuario;
  });
  return registro;
}

// Retorna uma cópia dos dados padrão caso o arquivo JSON não possa ser carregado.
// Os objetos são criados novamente a cada chamada para evitar compartilhar dados mutáveis.
function criarDadosIniciaisFallback() {
  return {
    clientes: [
      {
        nome: 'Henri Braga',
        email: 'henri@gmail.com',
        telefone: '(17) 99999-9999',
        usuario: 'henri',
        senha: '1234',
        data: '27/04/2026',
        pontos: 100
      }
    ],
    brindes: [
      {
        id: 1,
        nome: 'Castanha de Caju Torrada',
        descricao: '100g de castanhas torradas salgadas',
        pontos: 100
      },
      {
        id: 2,
        nome: 'Kit de produtos naturais',
        descricao: 'Seleção de produtos naturais',
        pontos: 250
      }
    ],
    feedbacks: [
      {
        nome: 'Henri Braga',
        usuario: 'henri',
        texto: 'A castanha do Pará estava muito boa!',
        data: '25/11/2026'
      }
    ],
    compras: [
      { cliente: 'Henri Braga', produto: 'Castanha do Pará' },
      { cliente: 'Henri Braga', produto: 'Orégano' },
      { cliente: 'Henri Braga', produto: 'Cacau 100%' }
    ],
    proximoId: 3
  };
}

// Tenta carregar os dados salvos; se não existirem, busca o JSON inicial e,
// se essa busca falhar, usa os dados de reserva definidos neste script.
async function carregarDados() {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    if (salvo) {
      const dadosSalvos = JSON.parse(salvo);
      if (!validarDados(dadosSalvos)) throw new Error('Os dados salvos possuem um formato inválido.');
      return associarFeedbacksAosClientes(dadosSalvos);
    }
  } catch (e) {
    console.warn('Não foi possível ler os dados salvos; os dados iniciais serão carregados.', e);
  }
  try {
    const resposta = await fetch('dados/dados-iniciais.json');
    if (!resposta.ok) throw new Error(`Falha ao carregar os dados iniciais (HTTP ${resposta.status}).`);
    const dadosIniciais = await resposta.json();
    if (!validarDados(dadosIniciais)) throw new Error('O arquivo de dados iniciais possui um formato inválido.');
    return associarFeedbacksAosClientes(dadosIniciais);
  } catch (e) {
    console.warn('Não foi possível carregar o arquivo de dados iniciais; os dados de reserva do script serão usados.', e);
    return associarFeedbacksAosClientes(criarDadosIniciaisFallback());
  }
}

// Salva o estado atual da aplicacao no localStorage.
function salvarDados() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
    return true;
  } catch (e) {
    alert('Não foi possível salvar os dados neste navegador.');
    return false;
  }
}

// ==================================================
// MENSAGENS NA TELA E NAVEGACAO
// ==================================================

// Exibe uma mensagem em um elemento da pagina.
function mostrarMensagem(id, texto) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = texto;
  el.classList.add('show');
}

// Remove uma mensagem previamente exibida.
function limparMensagem(id) {
  const el = document.getElementById(id);
  if (el) { el.textContent = ''; el.classList.remove('show'); }
}

// Relacao entre nomes internos das telas e seus respectivos arquivos HTML.
const PAGINAS = {'login': 'LogIn.html', 'cadastro': 'cadastro.html', 'cliente': 'cliente.html', 'gerente': 'gerente.html', 'brindes': 'brindes.html', 'gerenciarBrindes': 'gerenciar-brindes.html', 'feedbacks': 'feedbacks.html', 'compras': 'compras.html', 'contato': 'contato.html', 'configuracoes': 'configuracoes.html'};

// Controla o acesso por tipo de usuario e redireciona para a pagina solicitada.
function showScreen(id) {
  const gerenteOnly = ['gerente', 'gerenciarBrindes'];
  const clienteOnly = ['cliente', 'brindes', 'configuracoes'];
  if (id !== 'login' && id !== 'cadastro' && !tipoUsuario) {
    alert('Entre com sua conta para continuar.'); location.href = 'LogIn.html'; return;
  }
  if (gerenteOnly.includes(id) && tipoUsuario !== 'gerente') { alert('Área exclusiva do gerente.'); return; }
  if (clienteOnly.includes(id) && tipoUsuario !== 'cliente') { alert('Área exclusiva do cliente.'); return; }
  if (PAGINAS[id]) location.href = PAGINAS[id];
}
function mostrarTela(id) { showScreen(id); }

// Retorna o usuario para a pagina principal correspondente ao seu perfil.
function voltarTela() {
  if (tipoUsuario === 'gerente') mostrarTela('gerente');
  else if (tipoUsuario === 'cliente') mostrarTela('cliente');
  else mostrarTela('login');
}

// Abre ou fecha o menu por meio da classe CSS "open".
function toggleMenu() { document.getElementById('menu').classList.toggle('open'); }

// ==================================================
// LOGIN, LOGOUT E PERFIL DO CLIENTE
// ==================================================

// Valida as credenciais do gerente ou do cliente e inicia a sessao.
function entrar(tipo) {
  limparMensagem('loginMsg');
  const usuario = document.getElementById(tipo === 'gerente' ? 'loginGerente' : 'loginCliente').value.trim();
  const senha = document.getElementById(tipo === 'gerente' ? 'senhaGerente' : 'senhaCliente').value;
  if (tipo === 'gerente') {
    if (usuario !== 'gerente' || senha !== '1234') { mostrarMensagem('loginMsg', 'Usuário ou senha do gerente incorretos.'); return; }
    tipoUsuario = 'gerente'; usuarioAtual = null;
  } else {
    const encontrado = dados.clientes.find(c => c.usuario.toLowerCase() === usuario.toLowerCase() && c.senha === senha);
    if (!encontrado) { mostrarMensagem('loginMsg', 'Usuário ou senha incorretos. Verifique seus dados ou faça seu cadastro.'); return; }
    tipoUsuario = 'cliente'; usuarioAtual = encontrado;
  }
  sessionStorage.setItem(SESSAO_KEY, JSON.stringify({ tipo: tipoUsuario, usuario: usuarioAtual?.usuario || null }));
  document.getElementById('senhaCliente').value = '';
  document.getElementById('senhaGerente').value = '';
  mostrarTela(tipoUsuario === 'gerente' ? 'gerente' : 'cliente');
}

// Permite redefinir a senha de demonstracao usando apenas o nome do usuario.
document.getElementById('formRecuperarSenha')?.addEventListener('submit', function (evento) {
  evento.preventDefault();
  limparMensagem('recuperacaoSenhaMsg');
  const form = evento.target;
  const usuario = form.elements.usuario.value.trim();
  const cliente = dados.clientes.find(c => c.usuario.toLowerCase() === usuario.toLowerCase());
  if (!cliente) {
    mostrarMensagem('recuperacaoSenhaMsg', 'Não encontramos um cliente com esse usuário.');
    return;
  }

  const senhaAnterior = cliente.senha;
  cliente.senha = form.elements.novaSenha.value;
  if (!salvarDados()) {
    cliente.senha = senhaAnterior;
    return;
  }
  form.reset();
  mostrarMensagem('recuperacaoSenhaMsg', 'Senha redefinida com sucesso. Você já pode entrar com a nova senha.');
});

// Finaliza a sessao atual e redireciona para a tela de login.
function sair() {
  tipoUsuario = null; usuarioAtual = null;
  sessionStorage.removeItem(SESSAO_KEY);
  location.href = 'LogIn.html';
}

// Atualiza os dados de nome, e-mail, ultima compra e pontos exibidos ao cliente.
function atualizarDadosCliente() {
  if (!usuarioAtual) return;
  const nome = document.getElementById('nomeCliente'); if (nome) nome.textContent = usuarioAtual.nome;
  const email = document.getElementById('emailCliente'); if (email) email.textContent = 'E-mail: ' + usuarioAtual.email;
  const data = document.getElementById('dataCompra'); if (data) data.textContent = usuarioAtual.data || 'Não informada';
  const pontos = document.getElementById('pontosCliente'); if (pontos) pontos.textContent = usuarioAtual.pontos;
}

// ==================================================
// CADASTRO E GERENCIAMENTO DE CLIENTES
// ==================================================

// Captura o envio do formulario de cadastro e cria uma nova conta.
document.getElementById('formCadastro')?.addEventListener('submit', function (evento) {
  evento.preventDefault(); limparMensagem('cadastroMsg');
  const f = evento.target;
  const usuario = f.elements.usuario.value.trim();
  if (dados.clientes.some(c => c.usuario.toLowerCase() === usuario.toLowerCase())) { mostrarMensagem('cadastroMsg', 'Esse nome de usuário já está em uso.'); return; }
  const email = f.elements.email.value.trim();
  if (dados.clientes.some(c => c.email.toLowerCase() === email.toLowerCase())) { mostrarMensagem('cadastroMsg', 'Já existe uma conta cadastrada com esse e-mail.'); return; }
  const dataRaw = f.elements.data.value;
  const data = dataRaw ? dataRaw.split('-').reverse().join('/') : '';
  dados.clientes.push({ nome: f.elements.nome.value.trim(), email, telefone: f.elements.telefone.value.trim(), usuario, senha: f.elements.senha.value, data, pontos: 0 });
  salvarDados(); f.reset(); mostrarMensagem('cadastroMsg', 'Cadastro realizado com sucesso. Você já pode entrar com seu usuário e senha.'); atualizarClientes();
});

// Lista os clientes cadastrados e permite filtrar por nome ou usuario.
function atualizarClientes() {
  const area = document.getElementById('listaClientes'); if (!area) return;
  const busca = (document.getElementById('filtroCliente')?.value || '').toLowerCase(); area.innerHTML = '';
  const encontrados = dados.clientes.filter(c => c.nome.toLowerCase().includes(busca) || c.usuario.toLowerCase().includes(busca));
  if (!encontrados.length) { area.innerHTML = '<p class="empty">Nenhum cliente encontrado.</p>'; return; }
  encontrados.forEach(c => {
    const item = document.createElement('div'); item.className = 'item';
    const info = document.createElement('div'); info.className = 'info';
    const b = document.createElement('b'); b.textContent = c.nome;
    const detalhe = document.createElement('div'); detalhe.className = 'small'; detalhe.textContent = `Usuário: ${c.usuario} · Última compra: ${c.data || 'Não informada'} · Pontos: ${c.pontos}`;
    const ver = document.createElement('button'); ver.className = 'muted-btn'; ver.textContent = 'Ver dados e contato'; ver.onclick = () => verCliente(c.usuario);
    info.append(b, detalhe, ver); item.appendChild(info); area.appendChild(item);
  });
}

// Funcao auxiliar usada para atualizar a lista de clientes em algumas paginas.
function renderClientes() { atualizarClientes(); }

// Mostra os dados detalhados de um cliente para o gerente.
function verCliente(usuario) {
  if (tipoUsuario !== 'gerente') return;
  const c = dados.clientes.find(x => x.usuario === usuario); if (!c) return;
  alert(`Nome: ${c.nome}\nE-mail: ${c.email}\nTelefone: ${c.telefone}\nUsuário: ${c.usuario}\nPontos: ${c.pontos}`);
}

// ==================================================
// BRINDES: CONSULTA, RESGATE, CADASTRO E EXCLUSAO
// ==================================================

// Lista os brindes disponiveis e cria o botao de resgate para o cliente.
function atualizarBrindes() {
  const area = document.getElementById('listaBrindes'); if (!area) return;
  const busca = (document.getElementById('filtroBrinde')?.value || '').toLowerCase(); area.innerHTML = '';
  const encontrados = dados.brindes.filter(b => b.nome.toLowerCase().includes(busca));
  if (!encontrados.length) { area.innerHTML = '<p class="empty">Nenhum brinde encontrado.</p>'; return; }
  encontrados.forEach(b => {
    const item = document.createElement('div'); item.className = 'item';
    const emoji = document.createElement('div'); emoji.style.fontSize = '30px'; emoji.textContent = '🎁';
    const info = document.createElement('div'); info.className = 'info';
    const nome = document.createElement('b'); nome.textContent = b.nome;
    const desc = document.createElement('div'); desc.className = 'small'; desc.textContent = `${b.descricao} · Valor: ${b.pontos} pontos`;
    const btn = document.createElement('button'); btn.textContent = 'Resgatar brinde'; btn.onclick = () => resgatar(b.id);
    info.append(nome, desc, btn); item.append(emoji, info); area.appendChild(item);
  });
}
function renderBrindes() { atualizarBrindes(); }

// Valida pontos e confirma o resgate de um brinde pelo cliente conectado.
function resgatar(id) {
  if (tipoUsuario !== 'cliente' || !usuarioAtual) { alert('Entre como cliente para resgatar brindes.'); return; }
  const brinde = dados.brindes.find(b => b.id === id); if (!brinde) return;
  if (usuarioAtual.pontos < brinde.pontos) { alert(`Você tem ${usuarioAtual.pontos} pontos, mas este brinde custa ${brinde.pontos}.`); return; }
  if (!confirm(`Confirmar o resgate de "${brinde.nome}" por ${brinde.pontos} pontos?`)) return;
  usuarioAtual.pontos -= brinde.pontos;
  salvarDados(); atualizarDadosCliente(); atualizarClientes();
  alert(`Resgate registrado! Seu novo saldo é de ${usuarioAtual.pontos} pontos.`);
  atualizarBrindes();
}

// Processa o formulario usado pelo gerente para criar ou editar um brinde.
document.getElementById('formBrinde')?.addEventListener('submit', function (evento) {
  evento.preventDefault(); if (tipoUsuario !== 'gerente') { alert('Somente o gerente pode gerenciar brindes.'); return; }
  const f = evento.target, id = Number(f.elements.id.value), nome = f.elements.nome.value.trim(), pontos = Number(f.elements.pontos.value), descricao = f.elements.descricao.value.trim();
  if (pontos <= 0) { alert('O valor em pontos deve ser maior que zero.'); return; }
  const existente = dados.brindes.find(b => b.id === id && id !== 0);
  if (existente) Object.assign(existente, { nome, pontos, descricao });
  else dados.brindes.push({ id: dados.proximoId++, nome, pontos, descricao });
  salvarDados(); f.reset(); atualizarBrindes(); atualizarBrindesGerente(); alert('Brinde salvo com sucesso.');
});

// Monta a lista administrativa dos brindes com opcoes de editar e excluir.
function atualizarBrindesGerente() {
  const area = document.getElementById('brindesGerente'); if (!area) return; area.innerHTML = '';
  dados.brindes.forEach(b => {
    const item = document.createElement('div'); item.className = 'item'; const info = document.createElement('div'); info.className = 'info';
    const nome = document.createElement('b'); nome.textContent = b.nome;
    const desc = document.createElement('div'); desc.className = 'small'; desc.textContent = `${b.pontos} pontos — ${b.descricao}`;
    const editar = document.createElement('button'); editar.className = 'muted-btn'; editar.textContent = 'Editar'; editar.onclick = () => editarBrinde(b.id);
    const excluir = document.createElement('button'); excluir.className = 'muted-btn'; excluir.textContent = 'Excluir'; excluir.onclick = () => excluirBrinde(b.id);
    info.append(nome, desc, editar, excluir); item.appendChild(info); area.appendChild(item);
  });
}

// Copia os dados de um brinde para o formulario de edicao.
function editarBrinde(id) {
  if (tipoUsuario !== 'gerente') return;
  const b = dados.brindes.find(x => x.id === id); if (!b) return;
  const f = document.getElementById('formBrinde'); f.elements.id.value = b.id; f.elements.nome.value = b.nome; f.elements.descricao.value = b.descricao; f.elements.pontos.value = b.pontos; mostrarTela('gerenciarBrindes');
}

// Exclui um brinde apos confirmacao do gerente.
function excluirBrinde(id) {
  if (tipoUsuario !== 'gerente') return;
  if (!confirm('Deseja excluir este brinde?')) return;
  dados.brindes = dados.brindes.filter(b => b.id !== id); salvarDados(); atualizarBrindes(); atualizarBrindesGerente();
}

// ==================================================
// FEEDBACKS
// ==================================================

// Mostra ou oculta o formulario de envio de feedback.
function abrirFormularioFeedback() { document.getElementById('feedbackForm').classList.toggle('hidden'); }

// Cria um novo feedback vinculado ao cliente conectado.
function salvarFeedback() {
  if (tipoUsuario !== 'cliente' || !usuarioAtual) { alert('Entre como cliente para enviar feedback.'); return; }
  const campo = document.getElementById('feedbackTexto'), texto = campo.value.trim(); if (!texto) { alert('Digite seu feedback antes de enviar.'); return; }
  dados.feedbacks.push({ nome: usuarioAtual.nome, usuario: usuarioAtual.usuario, texto, data: new Date().toLocaleDateString('pt-BR') }); salvarDados(); campo.value = ''; document.getElementById('feedbackForm').classList.add('hidden'); atualizarFeedbacks(); alert('Feedback enviado com sucesso.');
}

// Preenche o formulario de edicao com o feedback selecionado.
function editarFeedback(indice) {
  if (tipoUsuario !== 'cliente' || !usuarioAtual) return;
  const feedback = dados.feedbacks[indice];
  if (!feedback || feedback.usuario !== usuarioAtual.usuario) return;
  const form = document.getElementById('formEditarFeedback');
  const campo = document.getElementById('feedbackEdicaoTexto');
  if (!form || !campo) return;
  feedbackEmEdicao = indice;
  campo.value = feedback.texto;
  form.classList.remove('hidden');
  campo.focus();
}

// Fecha o formulario de edicao e limpa o feedback selecionado.
function cancelarEdicaoFeedback() {
  const form = document.getElementById('formEditarFeedback');
  if (form) form.classList.add('hidden');
  feedbackEmEdicao = null;
}

// Captura o envio do formulario e atualiza o feedback editado.
document.getElementById('formEditarFeedback')?.addEventListener('submit', function(evento) {
  evento.preventDefault();
  if (tipoUsuario !== 'cliente' || !usuarioAtual || feedbackEmEdicao === null) return;
  const feedback = dados.feedbacks[feedbackEmEdicao];
  if (!feedback || feedback.usuario !== usuarioAtual.usuario) {
    cancelarEdicaoFeedback();
    return;
  }
  const texto = document.getElementById('feedbackEdicaoTexto').value.trim();
  if (!texto) { alert('O feedback não pode ficar vazio.'); return; }
  feedback.texto = texto;
  feedback.data = new Date().toLocaleDateString('pt-BR');
  salvarDados();
  cancelarEdicaoFeedback();
  atualizarFeedbacks();
});

// Monta a lista de feedbacks e adiciona o botao de edicao ao proprietario.
function atualizarFeedbacks() {
  const area = document.getElementById('listaFeedbacks'); if (!area) return; area.innerHTML = '';
  if (!dados.feedbacks.length) { area.innerHTML = '<p class="empty">Nenhum feedback cadastrado.</p>'; return; }
  dados.feedbacks.forEach((f, indice) => {
    const item = document.createElement('div'); item.className = 'item';
    const texto = document.createElement('span'); texto.textContent = `💬 ${f.nome}: ${f.texto} (${f.data})`;
    item.appendChild(texto);
    if (tipoUsuario === 'cliente' && usuarioAtual && f.usuario === usuarioAtual.usuario) {
      const editar = document.createElement('button'); editar.className = 'muted-btn'; editar.textContent = 'Editar meu feedback';
      editar.onclick = () => editarFeedback(indice);
      item.appendChild(editar);
    }
    area.appendChild(item);
  });
}

// Exibe informacoes de promocao conforme o tipo de usuario.
function alertaPromocao() { alert(tipoUsuario === 'gerente' ? 'Área de alertas: as promoções podem ser comunicadas aos clientes cadastrados.' : 'Não há novas promoções disponíveis no momento.'); }

// Exibe uma mensagem sobre configuracao de mensagens automaticas.
function mensagemAutomatica() { alert('As mensagens automáticas estão disponíveis para configuração pela equipe responsável.'); }

// ==================================================
// COMPRAS
// ==================================================

// Lista todas as compras para o gerente ou somente as compras do cliente conectado.
function atualizarCompras() {
  const ul = document.getElementById('comprasExemplo'); if (!ul) return; ul.innerHTML = '';
  const compras = tipoUsuario === 'gerente' ? dados.compras : dados.compras.filter(c => usuarioAtual && c.cliente === usuarioAtual.nome);
  if (!compras.length) { const li = document.createElement('li'); li.textContent = 'Nenhuma compra agendada.'; ul.appendChild(li); }
  compras.forEach(c => { const li = document.createElement('li'); li.textContent = `${c.cliente} — ${c.produto}`; ul.appendChild(li); });
  const form = document.getElementById('formCompra'); if (form) form.classList.toggle('hidden', tipoUsuario !== 'cliente');
}

// Adiciona um novo produto a lista de compras do cliente.
document.getElementById('formCompra')?.addEventListener('submit', function (evento) {
  evento.preventDefault(); if (tipoUsuario !== 'cliente' || !usuarioAtual) { alert('Somente clientes podem adicionar compras à sua lista.'); return; }
  const produto = evento.target.elements.produto.value.trim(); if (!produto) return;
  dados.compras.push({ cliente: usuarioAtual.nome, produto }); salvarDados(); evento.target.reset(); atualizarCompras(); alert('Compra adicionada à sua lista.');
});

// ==================================================
// CONTATOS DO CLIENTE E VISUALIZACAO DO GERENTE
// ==================================================

// Alterna a visualizacao de contatos e preenche os dados conforme o perfil.
function atualizarContato() {
  const clienteView = document.getElementById('contatoClienteView'), gerenteView = document.getElementById('contatoGerenteView'); if (!clienteView || !gerenteView) return;
  clienteView.classList.toggle('hidden', tipoUsuario !== 'cliente'); gerenteView.classList.toggle('hidden', tipoUsuario !== 'gerente');
  if (tipoUsuario === 'cliente' && usuarioAtual) {
    document.getElementById('contatoNome').textContent = usuarioAtual.nome;
    const email = document.getElementById('contatoEmail'); email.textContent = usuarioAtual.email; email.href = 'mailto:' + usuarioAtual.email;
    const tel = document.getElementById('contatoTelefone'); tel.textContent = usuarioAtual.telefone; tel.href = 'tel:' + usuarioAtual.telefone.replace(/[^\d+]/g, '');
    const form = document.getElementById('formContatoCliente');
    if (form) {
      form.elements.email.value = usuarioAtual.email;
      form.elements.telefone.value = usuarioAtual.telefone;
    }
  } else if (tipoUsuario === 'gerente') {
    const select = document.getElementById('clienteContatoSelect'), anterior = select.value; select.innerHTML = '';
    dados.clientes.forEach(c => { const opt = document.createElement('option'); opt.value = c.usuario; opt.textContent = `${c.nome} (${c.usuario})`; select.appendChild(opt); });
    if (dados.clientes.some(c => c.usuario === anterior)) select.value = anterior;
    atualizarContatoGerente();
  }
}

// Salva as alteracoes de e-mail e telefone feitas pelo cliente.
document.getElementById('formContatoCliente')?.addEventListener('submit', function(evento) {
  evento.preventDefault();
  if (tipoUsuario !== 'cliente' || !usuarioAtual) {
    alert('Somente o cliente conectado pode alterar os próprios contatos.');
    return;
  }
  limparMensagem('contatoMsg');
  const form = evento.currentTarget;
  const email = form.elements.email.value.trim();
  const telefone = form.elements.telefone.value.trim();
  if (dados.clientes.some(cliente =>
    cliente !== usuarioAtual && cliente.email.toLowerCase() === email.toLowerCase()
  )) {
    mostrarMensagem('contatoMsg', 'Este e-mail já está sendo utilizado por outra conta.');
    return;
  }

  const emailAnterior = usuarioAtual.email;
  const telefoneAnterior = usuarioAtual.telefone;
  usuarioAtual.email = email;
  usuarioAtual.telefone = telefone;
  if (!salvarDados()) {
    usuarioAtual.email = emailAnterior;
    usuarioAtual.telefone = telefoneAnterior;
    return;
  }
  atualizarContato();
  mostrarMensagem('contatoMsg', 'Seus contatos foram atualizados com sucesso.');
});

// Exibe no painel do gerente os dados do cliente selecionado.
function atualizarContatoGerente() {
  const select = document.getElementById('clienteContatoSelect'), area = document.getElementById('contatoGerenteDados'); if (!select || !area) return;
  const c = dados.clientes.find(x => x.usuario === select.value); area.innerHTML = ''; if (!c) return;
  const nome = document.createElement('p'); nome.textContent = 'Nome: ' + c.nome;
  const email = document.createElement('p'); email.textContent = 'E-mail: ' + c.email;
  const telefone = document.createElement('p'); telefone.textContent = 'Telefone: ' + c.telefone;
  area.append(nome, email, telefone);
}

// ==================================================
// INICIALIZACAO DA APLICACAO
// ==================================================

// Recupera dados e sessao, protege as paginas por perfil e atualiza todos os componentes.
async function iniciarAplicacao() {
  dados = await carregarDados();
  try {
    const sessao = JSON.parse(sessionStorage.getItem(SESSAO_KEY) || 'null');
    if (sessao && sessao.tipo === 'gerente') { tipoUsuario = 'gerente'; usuarioAtual = null; }
    else if (sessao && sessao.tipo === 'cliente') {
      usuarioAtual = dados.clientes.find(c => c.usuario === sessao.usuario) || null;
      tipoUsuario = usuarioAtual ? 'cliente' : null;
    }
  } catch (e) { tipoUsuario = null; usuarioAtual = null; }
  const pagina = location.pathname.split('/').pop() || 'LogIn.html';
  const gerentePages = ['gerente.html', 'gerenciar-brindes.html'];
  const clientePages = ['cliente.html', 'brindes.html', 'configuracoes.html'];
  if (gerentePages.includes(pagina) && tipoUsuario !== 'gerente') { location.replace('LogIn.html'); return; }
  if (clientePages.includes(pagina) && tipoUsuario !== 'cliente') { location.replace('LogIn.html'); return; }
  if (!['LogIn.html', 'cadastro.html'].includes(pagina) && !tipoUsuario) { location.replace('LogIn.html'); return; }
  if (pagina === 'LogIn.html' && tipoUsuario) { location.replace(tipoUsuario === 'gerente' ? 'gerente.html' : 'cliente.html'); return; }
  atualizarDadosCliente(); atualizarClientes(); atualizarBrindes();
  atualizarBrindesGerente(); atualizarFeedbacks(); atualizarCompras(); atualizarContato(); preencherConfiguracoes();
}

// Trata falhas de inicializacao e orienta o uso em servidor local.
iniciarAplicacao().catch(erro => {
  console.error('Não foi possível inicializar a aplicação.', erro);
  alert('Não foi possível carregar os dados. Abra o projeto por um servidor local e tente novamente.');
});

// ==================================================
// CONFIGURACOES DA CONTA DO CLIENTE
// ==================================================

// Preenche o formulario de configuracoes com os dados do usuario atual.
function preencherConfiguracoes() {
  if (tipoUsuario !== 'cliente' || !usuarioAtual) return;
  const f = document.getElementById('formConfiguracoes');
  if (!f) return;
  f.elements.nome.value = usuarioAtual.nome || '';
  f.elements.usuario.value = usuarioAtual.usuario || '';
  f.elements.email.value = usuarioAtual.email || '';
  f.elements.telefone.value = usuarioAtual.telefone || '';
}

// Valida e salva alteracoes de e-mail, telefone e senha da conta.
document.getElementById('formConfiguracoes')?.addEventListener('submit', function(evento) {
  evento.preventDefault();
  if (tipoUsuario !== 'cliente' || !usuarioAtual) return;
  const f = evento.target;
  const email = f.elements.email.value.trim();
  const telefone = f.elements.telefone.value.trim();
  const senhaAtual = f.elements.senhaAtual.value;
  const novaSenha = f.elements.novaSenha.value;
  const confirmar = f.elements.confirmarSenha.value;
  if (dados.clientes.some(c => c !== usuarioAtual && c.email.toLowerCase() === email.toLowerCase())) {
    mostrarMensagem('configMsg', 'Este e-mail já está sendo utilizado por outra conta.'); return;
  }
  if (novaSenha || confirmar) {
    if (senhaAtual !== usuarioAtual.senha) { mostrarMensagem('configMsg', 'A senha atual está incorreta.'); return; }
    if (novaSenha.length < 4) { mostrarMensagem('configMsg', 'A nova senha deve ter pelo menos 4 caracteres.'); return; }
    if (novaSenha !== confirmar) { mostrarMensagem('configMsg', 'A confirmação da nova senha não confere.'); return; }
    usuarioAtual.senha = novaSenha;
  }
  usuarioAtual.email = email;
  usuarioAtual.telefone = telefone;
  salvarDados();
  f.elements.senhaAtual.value = ''; f.elements.novaSenha.value = ''; f.elements.confirmarSenha.value = '';
  mostrarMensagem('configMsg', 'Dados da conta atualizados com sucesso.');
  atualizarDadosCliente();
});
