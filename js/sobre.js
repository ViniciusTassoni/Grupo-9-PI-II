'use strict';

// Cada objeto representa um card exibido na pagina "Quem somos".
const conteudosSobre = [
  {
    titulo: 'Empresa Parceira',
    texto: 'A empresa para qual este projeto está sendo desenvolvido é a EMPORIO REZENDE PRODUTOS NATURAIS LTDA, localizado na cidade de Monte Aprazível, na Rua Tiradentes 904, CEP 15150-000. Atualmente, não possui nenhuma página institucional na Internet e não possui nenhuma filial, atuando no setor de Comércio varejista de produtos alimentícios.'
  },
  {
    titulo: 'Características',
    texto: 'A Empório Rezende Produtos Naturais LTDA é uma microempresa com poucos colaboradores, predominantemente mulheres, com capital social de R$ 8.000, possuindo fornecedores variados de produtos naturais, orgânicos, e relacionados a dietas diversas, como proteínas, derivados de leite, castanhas e especiarias. Além disso, a empresa de um sistema de gerenciamento de estoque próprio.'
  },
  {
    titulo: 'Mercado de atuação',
    texto: 'A Empório Rezende atua no mercado varejista de produtos alimentícios em geral, tendo como clientes-alvo pessoas que buscam dietas saudáveis com produtos orgânicos, naturais, temperos e especiarias, suprimentos alimentícios, bebidas alcóolicas artesanais e industriais, acessórios diversos, como garrafas, utensílios de cozinha, e enfeites.'
  },
  {
    titulo: 'Comunicação organizacional',
    texto: 'A empresa usa predominantemente e-mail, whatsapp e telefone para a comunicação entre colaboradores e fornecedores, além de ferramentas como Facebook e Instagram para a divulgação de sua loja e produtos a fim de atrair clientes através de postagens com seus produtos, promoções, parcerias e outros eventos. Em geral, a empresa possui boa reputação com a mídia e consumidores locais.'
  },
  {
    titulo: 'Logo da empresa',
    imagem: 'img/logo.png'
  }
];

const listaSobre = document.querySelector('.sobre-conteudo');

conteudosSobre.forEach(conteudo => {
  const card = document.createElement('article');
  card.className = 'card';

  const titulo = document.createElement('h2');
  titulo.textContent = conteudo.titulo;
  card.appendChild(titulo);

  if (conteudo.texto) {
    const texto = document.createElement('p');
    texto.textContent = conteudo.texto;
    card.appendChild(texto);
  }

  if (conteudo.imagem) {
    const imagem = document.createElement('img');
    imagem.src = conteudo.imagem;
    imagem.alt = conteudo.titulo;
    card.appendChild(imagem);
  }

  listaSobre.appendChild(card);
});
