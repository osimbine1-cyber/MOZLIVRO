// A. DADOS INICIAIS (Simulação do catálogo de livros)
const catalogo = [
  {
    id: 101,
    titulo: "Matemática 12ª Classe",
    categoria: "Ensino Secundário",
    autor: "J. M. Silva",
    data: "2024-05-15"
  },
  {
    id: 102,
    titulo: "Biologia e Geologia 11ª",
    categoria: "Ensino Secundário",
    autor: "L. F. Santos",
    data: "2024-04-20"
  },
  {
    id: 103,
    titulo: "Introdução à Sociologia",
    categoria: "Ensino Superior",
    autor: "E. C. Mazuze",
    data: "2023-11-01"
  },
  {
    id: 104,
    titulo: "Exames de Física Resolvidos",
    categoria: "Exames de Preparação",
    autor: "D. B. Xavier",
    data: "2024-03-05"
  },
  {
    id: 105,
    titulo: "Linguística Moçambicana",
    categoria: "Ensino Superior",
    autor: "P. R. Macamo",
    data: "2024-01-25"
  },
  {
    id: 106,
    titulo: "Empreendedorismo e Gestão",
    categoria: "Ensino Técnico",
    autor: "A. T. Chiziane",
    data: "2023-12-10"
  },
  {
    id: 107,
    titulo: "História de Moçambique",
    categoria: "Ensino Secundário",
    autor: "S. N. Mondlane",
    data: "2024-05-01"
  },
  {
    id: 108,
    titulo: "Técnicas de Programação C++",
    categoria: "Ensino Superior",
    autor: "I. S. Afonso",
    data: "2024-05-20"
  }
];

// B. VARIÁVEIS DO DOM
const listaLivrosUL = document.getElementById("lista-livros");
const inputBusca = document.getElementById("input-busca");
const selectOrdenacao = document.getElementById("select-ordenacao");
const countLeituraSpan = document.getElementById("count-leitura");
const noResultsP = document.getElementById("no-results");

// Variáveis da Modal de Leitura
const modal = document.getElementById("modal-leitura");
const btnListaLeitura = document.getElementById("btn-lista-leitura");
const closeButton = document.querySelector("#modal-leitura .close-button");
const listaLeituraModalUL = document.getElementById("lista-leitura-modal");
const leituraVaziaP = document.getElementById("leitura-vazia");

// Variáveis da Modal de Registo
const navConta = document.getElementById("nav-conta");
const modalRegisto = document.getElementById("modal-registo");
const closeRegisto = document.getElementById("close-registo");
const formRegisto = document.getElementById("form-registo");
const registoFeedback = document.getElementById("registo-feedback");

// Variáveis de Navegação
const navBiblioteca = document.getElementById("nav-biblioteca");
const navExames = document.getElementById("nav-exames");
const bibliotecaContent = document.getElementById("biblioteca-content");
const examesContent = document.getElementById("exames-content");

// C. ESTADO (Persistência)
let listaLeitura =
  JSON.parse(localStorage.getItem("livromozListaLeitura")) || [];
let utilizadoresRegistados =
  JSON.parse(localStorage.getItem("livromozUtilizadores")) || [];

// ----------------------------------------------------------------------
// 1. FUNÇÕES DE UTILIDADE E RENDERIZAÇÃO
// ----------------------------------------------------------------------

/** Atualiza a contagem da Lista de Leitura e salva no localStorage. */
function atualizarContagemLeitura() {
  countLeituraSpan.textContent = listaLeitura.length;
  localStorage.setItem("livromozListaLeitura", JSON.stringify(listaLeitura));
}

/** Cria o HTML para um único cartão de livro. */
function criarCardLivro(livro) {
  const isNaLista = listaLeitura.includes(livro.id);
  const dataFormatada = new Date(livro.data).toLocaleDateString("pt-PT");

  return `
        <li class="livro-card" data-id="${livro.id}">
            <article>
                <h3>${livro.titulo}</h3>
                <p class="categoria">Categoria: <strong>${
                  livro.categoria
                }</strong></p>
                <p class="autor">Autor: ${livro.autor}</p>
                <p class="data">Adicionado: ${dataFormatada}</p>
                <button class="btn-acao ${isNaLista ? "remover" : "adicionar"}" 
                        data-id="${livro.id}" 
                        data-action="${isNaLista ? "remover" : "adicionar"}">
                    ${isNaLista ? "Remover da Lista" : "Adicionar à Lista"}
                </button>
            </article>
        </li>
    `;
}

/** Renderiza a lista de livros no DOM. */
function renderizarLivros(livros) {
  listaLivrosUL.innerHTML = "";

  if (livros.length === 0) {
    noResultsP.style.display = "block";
    return;
  }

  noResultsP.style.display = "none";

  const fragment = document.createDocumentFragment();
  livros.forEach((livro) => {
    const li = document.createElement("li");
    li.innerHTML = criarCardLivro(livro);
    fragment.appendChild(li.firstElementChild);
  });

  listaLivrosUL.appendChild(fragment);
  adicionarListenersAcoes();
}

/** Renderiza o conteúdo dentro da modal de Lista de Leitura. */
function renderizarListaLeituraModal() {
  listaLeituraModalUL.innerHTML = "";

  if (listaLeitura.length === 0) {
    leituraVaziaP.style.display = "block";
    return;
  }
  leituraVaziaP.style.display = "none";

  const livrosNaLista = catalogo.filter((livro) =>
    listaLeitura.includes(livro.id)
  );

  livrosNaLista.forEach((livro) => {
    const li = document.createElement("li");
    li.innerHTML = `
            <span>${livro.titulo} (${livro.categoria})</span>
            <button class="btn-acao remover" data-id="${livro.id}" data-action="remover-modal">Remover</button>
        `;
    listaLeituraModalUL.appendChild(li);
  });

  // Liga os listeners de remoção dentro da modal
  listaLeituraModalUL.querySelectorAll(".btn-acao").forEach((button) => {
    button.onclick = (e) => {
      const id = parseInt(e.target.dataset.id);
      manipularListaLeitura(id, "remover");
      renderizarListaLeituraModal();
    };
  });
}

// ----------------------------------------------------------------------
// 2. BUSCA E ORDENAÇÃO (ALGORITMOS)
// ----------------------------------------------------------------------

/** Filtra o catálogo com base no texto de busca. (Algoritmo de Busca por Substring) */
function buscarLivros(data, termo) {
  const termoLower = termo.toLowerCase().trim();
  if (!termoLower) return data;

  return data.filter(
    (livro) =>
      livro.titulo.toLowerCase().includes(termoLower) ||
      livro.categoria.toLowerCase().includes(termoLower) ||
      livro.autor.toLowerCase().includes(termoLower)
  );
}

/** Ordena a lista de livros. (Algoritmo de Ordenação) */
function ordenarLivros(livros, criterio) {
  const livrosOrdenados = [...livros];

  livrosOrdenados.sort((a, b) => {
    switch (criterio) {
      case "data-recente":
        return new Date(b.data) - new Date(a.data);
      case "titulo-az":
        return a.titulo.localeCompare(b.titulo);
      case "categoria":
        return a.categoria.localeCompare(b.categoria);
      default:
        return 0;
    }
  });

  return livrosOrdenados;
}

// ----------------------------------------------------------------------
// 3. LÓGICA DE REGISTO, LISTA DE LEITURA E NAVEGAÇÃO
// ----------------------------------------------------------------------

/** Lida com a ação de adicionar/remover um livro da lista. */
function manipularListaLeitura(id, acao) {
  if (acao === "adicionar" && !listaLeitura.includes(id)) {
    listaLeitura.push(id);
  } else if (acao === "remover") {
    listaLeitura = listaLeitura.filter((livroId) => livroId !== id);
  }

  atualizarContagemLeitura();
  aplicarFiltrosEOrdenacao();
}

/** Alterna entre a visualização da Biblioteca e dos Exames. */
function alternarSecao(secao) {
  if (secao === "biblioteca") {
    bibliotecaContent.style.display = "block";
    examesContent.style.display = "none";
    navBiblioteca.setAttribute("aria-current", "page");
    navExames.removeAttribute("aria-current");
  } else if (secao === "exames") {
    bibliotecaContent.style.display = "none";
    examesContent.style.display = "block";
    navExames.setAttribute("aria-current", "page");
    navBiblioteca.removeAttribute("aria-current");
  }
}

// ----------------------------------------------------------------------
// 4. CONTROLES E EVENT LISTENERS
// ----------------------------------------------------------------------

function aplicarFiltrosEOrdenacao() {
  const termo = inputBusca.value;
  const criterio = selectOrdenacao.value;

  const listaFiltrada = buscarLivros(catalogo, termo);
  const listaFinal = ordenarLivros(listaFiltrada, criterio);

  renderizarLivros(listaFinal);
}

function adicionarListenersAcoes() {
  document
    .querySelectorAll(".catalogo-principal .btn-acao")
    .forEach((button) => {
      button.onclick = (e) => {
        const id = parseInt(e.target.dataset.id);
        const acao = e.target.dataset.action;
        manipularListaLeitura(id, acao);
      };
    });
}

// EVENT LISTENERS PRINCIPAIS
document.addEventListener("DOMContentLoaded", () => {
  // Inicialização
  atualizarContagemLeitura();
  alternarSecao("biblioteca");
  aplicarFiltrosEOrdenacao();

  // Liga os eventos de busca e ordenação
  inputBusca.addEventListener("keyup", aplicarFiltrosEOrdenacao);
  selectOrdenacao.addEventListener("change", aplicarFiltrosEOrdenacao);
  document
    .getElementById("form-busca")
    .addEventListener("submit", (e) => e.preventDefault());

  // EVENTOS DE NAVEGAÇÃO ENTRE ABAS
  navBiblioteca.addEventListener("click", (e) => {
    e.preventDefault();
    alternarSecao("biblioteca");
  });

  navExames.addEventListener("click", (e) => {
    e.preventDefault();
    alternarSecao("exames");
  });

  // EVENTOS DA MODAL DA LISTA DE LEITURA
  btnListaLeitura.addEventListener("click", () => {
    renderizarListaLeituraModal();
    modal.style.display = "block";
  });

  closeButton.addEventListener("click", () => {
    modal.style.display = "none";
  });

  window.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });

  // EVENTOS DA MODAL DE REGISTO DE UTILIZADOR
  navConta.addEventListener("click", (e) => {
    e.preventDefault();
    modalRegisto.style.display = "block";
  });

  closeRegisto.addEventListener("click", () => {
    modalRegisto.style.display = "none";
    formRegisto.reset();
    registoFeedback.textContent = "";
  });

  // FECHAR MODAL DE REGISTO (Clicar fora)
  window.addEventListener("click", (event) => {
    if (event.target === modalRegisto) {
      modalRegisto.style.display = "none";
    }
  });

  // LÓGICA DO FORMULÁRIO DE REGISTO
  formRegisto.addEventListener("submit", (e) => {
    e.preventDefault();

    const nome = document.getElementById("reg-nome").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const senha = document.getElementById("reg-senha").value.trim();
    const escolaridade = document.getElementById("reg-escolaridade").value;

    const emailExiste = utilizadoresRegistados.some(
      (user) => user.email === email
    );

    if (emailExiste) {
      registoFeedback.textContent =
        "❌ Este e-mail já está registado. Tente fazer login.";
      registoFeedback.className = "feedback-message error";
      return;
    }

    const novoUtilizador = {
      nome: nome,
      email: email,
      senha: senha,
      escolaridade: escolaridade,
      dataRegisto: new Date().toISOString()
    };

    utilizadoresRegistados.push(novoUtilizador);
    localStorage.setItem(
      "livromozUtilizadores",
      JSON.stringify(utilizadoresRegistados)
    );

    registoFeedback.textContent = `✅ Registo concluído com sucesso, ${nome}!`;
    registoFeedback.className = "feedback-message success";

    setTimeout(() => {
      modalRegisto.style.display = "none";
      formRegisto.reset();
      registoFeedback.textContent = "";
    }, 2000);
  });
});