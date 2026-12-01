// Dashboard demonstrativo: todos os números abaixo são fictícios.
const dadosEstacionamento = {
  totalVagas: 58,
  vagasLivres: 29,
  vagasOcupadas: 29,
};

function atualizarIndicadores() {
  document.getElementById("totalVagas").textContent =
    dadosEstacionamento.totalVagas;
  document.getElementById("vagasLivres").textContent =
    dadosEstacionamento.vagasLivres;
  document.getElementById("vagasOcupadas").textContent =
    dadosEstacionamento.vagasOcupadas;

  const percentual =
    (dadosEstacionamento.vagasOcupadas / dadosEstacionamento.totalVagas) * 100;
  document.querySelector(".donut").style.background =
    `conic-gradient(#ff4654 0 ${percentual}%, #1b9b5c ${percentual}% 100%)`;
  document.querySelector(".donut strong").textContent =
    `${percentual.toFixed(1).replace(".", ",")}%`;
  document.querySelector(".progress-fill").style.width = `${percentual}%`;

  const percentualLivre =
    (dadosEstacionamento.vagasLivres / dadosEstacionamento.totalVagas) * 100;
  document.querySelector(".stat-card.livre small").textContent =
    `${percentualLivre.toFixed(1).replace(".", ",")}% do estacionamento`;
  document.querySelector(".stat-card.ocupado small").textContent =
    `${percentual.toFixed(1).replace(".", ",")}% do estacionamento`;
}

function atualizarData() {
  const agora = new Date();
  document.getElementById("currentDate").textContent = agora.toLocaleDateString(
    "pt-BR",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  );
}

document.getElementById("refreshButton").addEventListener("click", () => {
  atualizarIndicadores();
  atualizarData();

  const botao = document.getElementById("refreshButton");
  botao.textContent = "✓ Atualizado";
  setTimeout(() => {
    botao.textContent = "↻ Atualizar";
  }, 1200);
});

atualizarIndicadores();
atualizarData();
