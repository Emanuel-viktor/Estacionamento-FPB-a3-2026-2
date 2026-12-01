document.addEventListener("DOMContentLoaded", () => {
  const vagas = [...document.querySelectorAll(".vaga")];
  const STORAGE_KEY = "fpb_estacionamento_vagas";

  if (vagas.length === 0) {
    console.warn("Nenhuma vaga encontrada no mapa.");
    return;
  }

  // Cada vaga recebe um identificador próprio.
  // Isso evita conflitos caso existam números repetidos no HTML.
  vagas.forEach((vaga, index) => {
    vaga.dataset.id = `vaga-${index + 1}`;
  });

  // Recupera os veículos salvos no navegador.
  function carregarDados() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  let veiculos = carregarDados();
  let vagaSelecionada = null;

  function salvarDados() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(veiculos));
  }

  function numeroVaga(vaga) {
    return vaga.querySelector("span")?.textContent.trim() || "?";
  }

  // Cria o modal automaticamente.
  const modal = document.createElement("div");
  modal.className = "modal-vaga-overlay";

  modal.innerHTML = `
    <div class="modal-vaga">
      <button class="fechar-modal" type="button">&times;</button>

      <h2 id="tituloModal">Cadastrar veículo</h2>
      <p class="subtitulo-modal">
        Vaga selecionada: <strong id="numeroModal"></strong>
      </p>

      <form id="formVeiculo">

        <label for="placa">Placa do veículo</label>
        <input
          type="text"
          id="placa"
          placeholder="ABC1D23"
          maxlength="8"
          required
        >

        <label for="modelo">Modelo do veículo</label>
        <input
          type="text"
          id="modelo"
          placeholder="Ex.: Fiat Argo"
          required
        >

        <label for="proprietario">Nome do proprietário</label>
        <input
          type="text"
          id="proprietario"
          placeholder="Nome completo"
          required
        >

        <div class="botoes-modal">
          <button type="button" class="btn-cancelar">
            Cancelar
          </button>

          <button type="submit" class="btn-confirmar">
            Confirmar entrada
          </button>
        </div>
      </form>

      <div id="dadosCadastrados" hidden></div>
    </div>
  `;

  document.body.appendChild(modal);

  // Estilização do modal sem alterar seu style.css original.
  const estilo = document.createElement("style");

  estilo.textContent = `
    .modal-vaga-overlay {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(0,0,0,0.78);
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .modal-vaga-overlay.aberto {
      display: flex;
    }

    .modal-vaga {
      position: relative;
      background: #0a1727;
      border: 1px solid #1d334c;
      border-radius: 12px;
      padding: 30px;
      width: 100%;
      max-width: 430px;
      color: white;
      font-family: Arial, Helvetica, sans-serif;
      box-sizing: border-box;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-vaga h2 {
      margin: 0 30px 8px 0;
      font-size: 22px;
    }

    .subtitulo-modal {
      color: #8a9aae;
      margin-bottom: 22px;
    }

    .fechar-modal {
      position: absolute;
      right: 18px;
      top: 12px;
      border: none;
      background: none;
      color: #9aabc0;
      font-size: 28px;
      cursor: pointer;
    }

    .modal-vaga label {
      display: block;
      margin: 14px 0 7px;
      color: #c5d0de;
      font-size: 14px;
    }

    .modal-vaga input {
      width: 100%;
      box-sizing: border-box;
      padding: 12px;
      border: 1px solid #30465e;
      border-radius: 7px;
      background: #111e2c;
      color: white;
      outline: none;
      font-size: 15px;
    }

    .modal-vaga input:focus {
      border-color: #3b82f6;
    }

    .botoes-modal {
      display: flex;
      gap: 10px;
      margin-top: 23px;
    }

    .botoes-modal button,
    #dadosCadastrados button {
      flex: 1;
      padding: 12px;
      border: none;
      border-radius: 7px;
      color: white;
      font-weight: bold;
      cursor: pointer;
    }

    .btn-cancelar {
      background: #27394b;
    }

    .btn-confirmar {
      background: #087943;
    }

    #dadosCadastrados {
      margin-top: 18px;
      padding: 15px;
      border-radius: 8px;
      background: #111e2c;
      color: #c5d0de;
      overflow-wrap: anywhere;
    }

    #dadosCadastrados p {
      margin: 9px 0;
    }

    #dadosCadastrados button {
      width: 100%;
      margin-top: 12px;
      background: #a72b36;
    }

    .vaga {
      cursor: pointer;
    }
  `;

  document.head.appendChild(estilo);

  const form = document.getElementById("formVeiculo");
  const tituloModal = document.getElementById("tituloModal");
  const numeroModal = document.getElementById("numeroModal");
  const dadosCadastrados = document.getElementById("dadosCadastrados");
  const botaoConfirmar = form.querySelector(".btn-confirmar");

  // Atualiza os números do estacionamento.
  function atualizarIndicadores() {
    const total = vagas.length;

    const ocupadas = vagas.filter((vaga) =>
      vaga.classList.contains("ocupada"),
    ).length;

    const livres = total - ocupadas;

    function atualizar(id, valor) {
      const elemento = document.getElementById(id);
      if (elemento) elemento.textContent = valor;
    }

    atualizar("totalVagas", total);
    atualizar("vagasLivres", livres);
    atualizar("vagasOcupadas", ocupadas);
    atualizar("resumoLivres", livres);
    atualizar("resumoOcupadas", ocupadas);
  }

  function escaparHTML(valor) {
    return String(valor).replace(
      /[&<>"']/g,
      (caractere) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        })[caractere],
    );
  }

  function abrirModal(vaga) {
    vagaSelecionada = vaga;

    const id = vaga.dataset.id;
    const dados = veiculos[id];
    const ocupada = vaga.classList.contains("ocupada");

    numeroModal.textContent = numeroVaga(vaga);
    modal.classList.add("aberto");

    form.reset();
    dadosCadastrados.hidden = true;

    if (ocupada && dados) {
      tituloModal.textContent = "Veículo estacionado";
      form.hidden = true;
      dadosCadastrados.hidden = false;

      dadosCadastrados.innerHTML = `
        <p><strong>Placa:</strong> ${escaparHTML(dados.placa)}</p>
        <p><strong>Modelo:</strong> ${escaparHTML(dados.modelo)}</p>
        <p><strong>Proprietário:</strong> ${escaparHTML(dados.proprietario)}</p>

        <button type="button" id="liberarVaga">
          Registrar saída / Liberar vaga
        </button>
      `;

      document
        .getElementById("liberarVaga")
        .addEventListener("click", liberarVaga);
    } else {
      // Vaga livre ou ocupada manualmente no HTML, sem dados cadastrados.
      tituloModal.textContent = ocupada
        ? "Informar dados do veículo"
        : "Cadastrar veículo";

      form.hidden = false;
      botaoConfirmar.textContent = ocupada
        ? "Salvar dados do veículo"
        : "Confirmar entrada";
    }
  }

  function fecharModal() {
    modal.classList.remove("aberto");
    vagaSelecionada = null;
  }

  // Cadastra o veículo e ocupa a vaga.
  form.addEventListener("submit", (evento) => {
    evento.preventDefault();

    if (!vagaSelecionada) return;

    const id = vagaSelecionada.dataset.id;

    const placa = document.getElementById("placa").value.trim().toUpperCase();

    const modelo = document.getElementById("modelo").value.trim();

    const proprietario = document.getElementById("proprietario").value.trim();

    if (!placa || !modelo || !proprietario) {
      alert("Preencha todos os campos.");
      return;
    }

    // Impede cadastrar a mesma placa em duas vagas.
    const placaDuplicada = Object.entries(veiculos).some(
      ([idSalvo, dados]) => idSalvo !== id && dados.placa === placa,
    );

    if (placaDuplicada) {
      alert("Essa placa já está cadastrada em outra vaga.");
      return;
    }

    veiculos[id] = {
      placa,
      modelo,
      proprietario,
    };

    salvarDados();

    vagaSelecionada.classList.remove("livre");
    vagaSelecionada.classList.add("ocupada");

    fecharModal();
    atualizarIndicadores();
  });

  // Libera a vaga ao registrar a saída.
  function liberarVaga() {
    if (!vagaSelecionada) return;

    const id = vagaSelecionada.dataset.id;

    delete veiculos[id];
    salvarDados();

    vagaSelecionada.classList.remove("ocupada");
    vagaSelecionada.classList.add("livre");

    fecharModal();
    atualizarIndicadores();
  }

  // Eventos de clique nas vagas.
  vagas.forEach((vaga) => {
    vaga.addEventListener("click", () => abrirModal(vaga));

    vaga.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter" || evento.key === " ") {
        evento.preventDefault();
        abrirModal(vaga);
      }
    });

    vaga.setAttribute("tabindex", "0");
    vaga.setAttribute("role", "button");
  });

  // Botões para fechar a janela.
  modal.querySelector(".fechar-modal").addEventListener("click", fecharModal);

  modal.querySelector(".btn-cancelar").addEventListener("click", fecharModal);

  modal.addEventListener("click", (evento) => {
    if (evento.target === modal) fecharModal();
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") fecharModal();
  });

  // Restaura os veículos salvos e atualiza as vagas.
  vagas.forEach((vaga) => {
    const dados = veiculos[vaga.dataset.id];

    if (dados) {
      vaga.classList.remove("livre");
      vaga.classList.add("ocupada");
    }
  });

  atualizarIndicadores();
});
