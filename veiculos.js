const listaVeiculos = document.getElementById("listaVeiculos");
const buscaVeiculo = document.getElementById("buscaVeiculo");
const filtroTipo = document.getElementById("filtroTipo");
const modal = document.getElementById("modalCadastro");
const form = document.getElementById("formVeiculo");
const toast = document.getElementById("toast");

const dadosIniciais = [
  { id: 1, proprietario: "Emanuel Viktor", placa: "ABC1D23", modelo: "Honda Civic", tipo: "Carro", telefone: "", ativo: true },
  { id: 2, proprietario: "Mariana Souza", placa: "QWE2F45", modelo: "Honda CG 160", tipo: "Moto", telefone: "", ativo: true },
  { id: 3, proprietario: "Lucas Ferreira", placa: "RTY3G67", modelo: "Chevrolet Onix", tipo: "Carro", telefone: "", ativo: true },
  { id: 4, proprietario: "Ana Beatriz", placa: "UIO4H89", modelo: "Yamaha Factor", tipo: "Moto", telefone: "", ativo: true }
];

let veiculos = carregarVeiculos();

function carregarVeiculos() {
  try {
    const salvos = localStorage.getItem("fpb_veiculos");
    return salvos ? JSON.parse(salvos) : dadosIniciais;
  } catch (erro) {
    return dadosIniciais;
  }
}

function salvarVeiculos() {
  localStorage.setItem("fpb_veiculos", JSON.stringify(veiculos));
}

function escaparHTML(valor) {
  return String(valor).replace(/[&<>"']/g, caractere => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[caractere]);
}

function renderizarVeiculos() {
  const termo = buscaVeiculo.value.trim().toLowerCase();
  const tipoSelecionado = filtroTipo.value;

  const filtrados = veiculos.filter(veiculo => {
    const buscaOk = [veiculo.placa, veiculo.proprietario, veiculo.modelo]
      .some(valor => valor.toLowerCase().includes(termo));
    const tipoOk = !tipoSelecionado || veiculo.tipo === tipoSelecionado;
    return buscaOk && tipoOk;
  });

  listaVeiculos.innerHTML = filtrados.map(veiculo => `
    <tr>
      <td>
        <div class="vehicle-info">
          <div class="vehicle-icon">${veiculo.tipo === "Moto" ? "🏍️" : "🚘"}</div>
          <div>
            <strong>${escaparHTML(veiculo.modelo)}</strong>
            <small>Cadastro #${veiculo.id}</small>
          </div>
        </div>
      </td>
      <td><span class="plate">${escaparHTML(veiculo.placa)}</span></td>
      <td>${escaparHTML(veiculo.proprietario)}</td>
      <td><span class="type-badge">${escaparHTML(veiculo.tipo)}</span></td>
      <td><span class="status-badge">${veiculo.ativo ? "Ativo" : "Inativo"}</span></td>
      <td><button class="btn-remover" type="button" data-remover="${veiculo.id}">Remover</button></td>
    </tr>
  `).join("");

  document.getElementById("emptyState").hidden = filtrados.length > 0;
  document.getElementById("totalVeiculos").textContent = veiculos.length;
  document.getElementById("totalAtivos").textContent = veiculos.filter(v => v.ativo).length;
  document.getElementById("totalMotos").textContent = veiculos.filter(v => v.tipo === "Moto").length;
  document.getElementById("contadorLista").textContent =
    `${filtrados.length} ${filtrados.length === 1 ? "veículo encontrado" : "veículos encontrados"}`;
}

function abrirModal() {
  modal.classList.add("ativo");
  modal.setAttribute("aria-hidden", "false");
  document.getElementById("proprietario").focus();
}

function fecharModal() {
  modal.classList.remove("ativo");
  modal.setAttribute("aria-hidden", "true");
  form.reset();
}

function mostrarToast(mensagem) {
  toast.textContent = mensagem;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

document.getElementById("openModalBtn").addEventListener("click", abrirModal);
document.getElementById("closeModalBtn").addEventListener("click", fecharModal);
document.getElementById("cancelBtn").addEventListener("click", fecharModal);

modal.addEventListener("click", event => {
  if (event.target === modal) fecharModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") fecharModal();
});

buscaVeiculo.addEventListener("input", renderizarVeiculos);
filtroTipo.addEventListener("change", renderizarVeiculos);

document.getElementById("placa").addEventListener("input", event => {
  event.target.value = event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
});

form.addEventListener("submit", event => {
  event.preventDefault();

  const proprietario = document.getElementById("proprietario").value.trim();
  const placa = document.getElementById("placa").value.trim().toUpperCase();
  const modelo = document.getElementById("modelo").value.trim();
  const tipo = document.getElementById("tipo").value;
  const telefone = document.getElementById("telefone").value.trim();

  if (placa.length !== 7) {
    mostrarToast("Informe uma placa válida com 7 caracteres.");
    return;
  }

  if (veiculos.some(v => v.placa === placa)) {
    mostrarToast("Já existe um veículo cadastrado com essa placa.");
    return;
  }

  const novoId = veiculos.length ? Math.max(...veiculos.map(v => v.id)) + 1 : 1;
  veiculos.push({ id: novoId, proprietario, placa, modelo, tipo, telefone, ativo: true });

  salvarVeiculos();
  renderizarVeiculos();
  fecharModal();
  mostrarToast("Veículo cadastrado com sucesso!");
});

listaVeiculos.addEventListener("click", event => {
  const botao = event.target.closest("[data-remover]");
  if (!botao) return;

  const id = Number(botao.dataset.remover);
  const veiculo = veiculos.find(v => v.id === id);
  if (!veiculo) return;

  if (confirm(`Deseja remover o veículo ${veiculo.placa}?`)) {
    veiculos = veiculos.filter(v => v.id !== id);
    salvarVeiculos();
    renderizarVeiculos();
    mostrarToast("Veículo removido com sucesso.");
  }
});

renderizarVeiculos();
