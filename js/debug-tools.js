'use strict';

const debugTools = document.getElementById('debugTools');
const hideDebugTools = document.getElementById('hideDebugTools');
const showDebugTools = document.getElementById('showDebugTools');
const resetTestData = document.getElementById('resetTestData');

hideDebugTools.addEventListener('click', () => {
  debugTools.hidden = true;
  showDebugTools.hidden = false;
});

showDebugTools.addEventListener('click', () => {
  debugTools.hidden = false;
  showDebugTools.hidden = true;
});

resetTestData.addEventListener('click', () => {
  const confirmar = window.confirm(
    'Isso apagará os dados de teste salvos neste navegador e encerrará a sessão. Deseja continuar?'
  );
  if (!confirmar) return;

  try {
    localStorage.removeItem('programaFidelidadeDadosV2');
    sessionStorage.removeItem('programaFidelidadeSessaoV2');
  } catch (erro) {
    console.error('Não foi possível limpar os dados de teste.', erro);
    window.alert('Não foi possível resetar os dados neste navegador.');
    return;
  }

  window.alert('Dados resetados. O sistema será aberto com os dados iniciais.');
  window.location.assign('LogIn.html');
});
