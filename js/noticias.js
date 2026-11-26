'use strict';

// ==================================================
// DADOS DAS NOTICIAS
// ==================================================

// Array de objetos: cada objeto representa uma noticia exibida no feed.
// categoria: texto da etiqueta exibida no card.
// titulo: titulo principal da noticia.
// texto: descricao ou conteudo resumido da noticia.
// tituloImagem e imagem: informacoes opcionais usadas pela primeira noticia.
const noticias = [
  {
    categoria: 'Programa de fidelidade',
    titulo: 'Vendas da empresa decolaram!',
    texto: 'Várias informações genéricas sobre uma notícia muito interessante com muitos dados legais sobre como o nosso projeto ajudou a empresa a manter seus clientes por causa das aulas do nosso querido professor Mario.',
    tituloImagem: 'Uma foto da loja para referência:',
    imagem: 'img/loja.png'
  },
  {
    categoria: 'Pontos e benefícios',
    titulo: 'Acompanhe seus pontos!',
    texto: 'Consulte seu saldo de pontos e fique por dentro das possibilidades de resgatar uma deliciosa porção de Castanha de Caju Torrada na seção de brindes do sistema!'
  },
  {
    categoria: 'Novidades do site',
    titulo: 'Novas informações em um só lugar',
    texto: 'Esta página reúne comunicados, orientações e novidades para ajudar você a aproveitar melhor os recursos do programa de fidelidade.'
  },
  {
    categoria: 'Dicas',
    titulo: 'Mantenha seus dados atualizados',
    texto: 'Novas promoções acabaram de chegar na loja! Deixe suas formas de contato atualizadas para receber novas mensagens automáticas por meio do nosso sistema de fidelidade!'
  }
];

// ==================================================
// SELECAO DA AREA DE NOTICIAS
// ==================================================

// Localiza no HTML o elemento que recebera os cards criados pelo JavaScript.
const listaNoticias = document.querySelector('.lista-noticias');

// ==================================================
// CRIACAO DINAMICA DOS CARDS
// ==================================================

// Percorre o array e cria um elemento <article> para cada objeto noticia.
noticias.forEach(noticia => {
  // Cria o card e reaplica a classe visual utilizada anteriormente no HTML.
  const card = document.createElement('article');
  card.className = 'noticia-card';

  // Cria a categoria da noticia.
  const categoria = document.createElement('span');
  categoria.className = 'noticia-categoria';
  categoria.textContent = noticia.categoria;

  // Cria o titulo da noticia.
  const titulo = document.createElement('h2');
  titulo.textContent = noticia.titulo;

  // Cria o texto principal da noticia.
  const texto = document.createElement('p');
  texto.textContent = noticia.texto;

  // Adiciona os elementos obrigatorios ao card na ordem correspondente ao layout.
  card.append(categoria, titulo, texto);

  // A imagem e o titulo opcional existem apenas na noticia que possui esses dados.
  if (noticia.tituloImagem && noticia.imagem) {
    const tituloImagem = document.createElement('h3');
    tituloImagem.textContent = noticia.tituloImagem;

    const imagem = document.createElement('img');
    imagem.src = noticia.imagem;
    imagem.alt = noticia.tituloImagem;

    card.append(tituloImagem, imagem);
  }

  // Insere o card completo dentro do container do feed.
  listaNoticias.appendChild(card);
});
