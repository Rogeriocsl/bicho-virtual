/* =====================================================================
   5) OBSERVER - Quem quer ser avisado se inscreve no bicho.
      Observador 1: SomObserver (toca o choro quando fica doente)
      Observador 2: TelaObserver (redesenha a tela)
   ===================================================================== */
class SomObserver {
  constructor(fabrica) { this.fabrica = fabrica; } // recebe a fábrica (DI)
  atualizar(evento) {
    const som = { alimentado: "feliz", brincou: "feliz", doente: "choro", morreu: "morte" }[evento];
    if (som) this.fabrica.criar(som).tocar();
  }
}

class TelaObserver {
  atualizar(evento, c) {
    document.getElementById("imagem").innerHTML = c.imagem.render(c.estado);
    const estado = document.getElementById("estado");
    estado.textContent = c.nome + " está " + c.estado.nome + " - saúde " + c.saude;
    estado.className = "badge " + c.estado.classe;
    const barra = document.getElementById("saude");
    barra.style.width = c.saude + "%";
    barra.className = c.estado.classe;
    const li = document.createElement("li");
    li.textContent = "evento: " + evento;
    document.getElementById("log").prepend(li);
  }
}
