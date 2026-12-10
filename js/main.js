/* =====================================================================
   MONTAGEM (injeção de dependências acontece aqui)
   Roda quando o jogador escolhe o bichinho, dá o nome e clica em Começar.
   ===================================================================== */
let fachada;

function iniciar() {
  const bichoEscolhido = document.querySelector('input[name="bicho"]:checked').value;
  const nome = document.getElementById("nome").value.trim() || "Bichinho";

  const bicho = Bicho.getInstance({
    nome,
    imagem: new ImagemBase(bichoEscolhido),
    observers: [new TelaObserver(), new SomObserver(SomFactory)],
  });
  fachada = new Fachada(bicho);

  document.getElementById("inicio").hidden = true;
  document.getElementById("jogo").hidden = false;
  bicho.notificar("inicio");
  setInterval(() => fachada.passarTempo(), 4000); // o tempo passa sozinho
}
