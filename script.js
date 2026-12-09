/* =====================================================================
   1) FACTORY - Fábrica de sons (cria o Som certo a partir do nome)
   Quem precisa de um som pede à fábrica pelo nome; não sabe como é criado.
   ===================================================================== */
class Som {
  constructor(arquivo) { this.arquivo = arquivo; }
  tocar() {
    new Audio(this.arquivo).play().catch(() => {}); // sem arquivo = fica mudo
  }
}

// Coloque seus arquivos de som na pasta "sons/" com estes nomes
class SomFactory {
  static criar(tipo) {
    switch (tipo) {
      case "feliz": return new Som("sons/feliz.mp3");
      case "choro": return new Som("sons/choro.mp3");
      case "morte": return new Som("sons/morte.mp3");
    }
  }
}

/* =====================================================================
   2) STRATEGY - Cada tipo de comida é uma estratégia (mesma interface)
   ===================================================================== */
class Racao   { alimentar(snorlax) { snorlax.receber(20, "alimentado"); } }
class Petisco { alimentar(snorlax) { snorlax.receber(10, "alimentado"); } }

/* =====================================================================
   3) DECORATOR - Muda a imagem do snorlax, embrulhando a imagem anterior
   ===================================================================== */
class ImagemBase {
  render(estado) { return `<img src="snorlax.png" class="${estado.classe}">`; }
}
class Chapeu {
  constructor(imagem) { this.imagem = imagem; }
  render(estado) { return "🎩<br>" + this.imagem.render(estado); }
}
class Oculos {
  constructor(imagem) { this.imagem = imagem; }
  render(estado) { return `<span class="wrap">${this.imagem.render(estado)}<span class="oculos">🕶️</span></span>`; }
}

/* =====================================================================
   4) STATE - Cada estado é uma classe e decide qual é o próximo estado
   ===================================================================== */
class EstadoFeliz {
  nome = "Feliz"; classe = "feliz";
  atualizar(c) {
    if (c.saude <= 0) c.mudarEstado(new EstadoMorto());
    else if (c.saude <= 60) c.mudarEstado(new EstadoTriste());
  }
}
class EstadoTriste {
  nome = "Triste (doente)"; classe = "triste";
  atualizar(c) {
    if (c.saude <= 0) c.mudarEstado(new EstadoMorto());
    else if (c.saude > 60) c.mudarEstado(new EstadoFeliz());
  }
}
class EstadoMorto {
  nome = "Morto"; classe = "morto";
  atualizar(c) { /* morto não muda sozinho */ }
}

/* =====================================================================
   5) OBSERVER - Quem quer ser avisado se inscreve no snorlax.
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
    document.getElementById("estado").textContent = c.estado.nome + " - saúde " + c.saude;
    document.getElementById("saude").style.width = c.saude + "%";
    const li = document.createElement("li");
    li.textContent = "evento: " + evento;
    document.getElementById("log").prepend(li);
  }
}

/* =====================================================================
   6) SINGLETON + DEPENDENCY INJECTION
   - Singleton: getInstance() sempre devolve o MESMO snorlax.
   - DI: o snorlax não cria nada; imagem e observadores chegam prontos.
   ===================================================================== */
class Snorlax {
  static #instancia = null;

  static getInstance(dependencias) {
    if (!Snorlax.#instancia) Snorlax.#instancia = new Snorlax(dependencias);
    return Snorlax.#instancia;
  }

  constructor({ imagem, observers }) {
    this.imagem = imagem;
    this.observers = observers;
    this.saude = 100;
    this.estado = new EstadoFeliz();
  }

  // --- Observer: avisa todos os inscritos ---
  notificar(evento) { this.observers.forEach(o => o.atualizar(evento, this)); }

  mudarEstado(novo) {
    this.estado = novo;
    if (novo instanceof EstadoTriste) this.notificar("doente");
    if (novo instanceof EstadoMorto)  this.notificar("morreu");
  }

  receber(valor, evento) {
    if (this.estado instanceof EstadoMorto) return; // morto ignora tudo
    this.saude = Math.max(0, Math.min(100, this.saude + valor));
    this.estado.atualizar(this);
    this.notificar(evento);
  }

  vestir(decorador) { // Decorator
    this.imagem = decorador(this.imagem);
    this.notificar("visual");
  }

  reviver() {
    this.saude = 100;
    this.imagem = new ImagemBase();
    this.estado = new EstadoFeliz();
    this.notificar("reviveu");
  }
}

/* =====================================================================
   7) COMMAND - Cada ação do botão é uma classe com execute()
   ===================================================================== */
class AlimentarCommand { constructor(c, comida) { this.c = c; this.comida = comida; } execute() { this.comida.alimentar(this.c); } }
class BrincarCommand   { constructor(c) { this.c = c; } execute() { this.c.receber(15, "brincou"); } }
class CurarCommand     { constructor(c) { this.c = c; } execute() { this.c.receber(30, "curado"); } }
class PassarTempoCommand { constructor(c) { this.c = c; } execute() { this.c.receber(-10, "tempo"); } }
class ChapeuCommand    { constructor(c) { this.c = c; } execute() { this.c.vestir(i => new Chapeu(i)); } }
class OculosCommand    { constructor(c) { this.c = c; } execute() { this.c.vestir(i => new Oculos(i)); } }
class ReviverCommand   { constructor(c) { this.c = c; } execute() { this.c.reviver(); } }

/* =====================================================================
   8) FACADE - Única porta de entrada do app. Os botões só chamam isto.
   ===================================================================== */
class Fachada {
  constructor(snorlax) { this.snorlax = snorlax; }
  alimentarRacao()   { new AlimentarCommand(this.snorlax, new Racao()).execute(); }
  alimentarPetisco() { new AlimentarCommand(this.snorlax, new Petisco()).execute(); }
  brincar()          { new BrincarCommand(this.snorlax).execute(); }
  curar()            { new CurarCommand(this.snorlax).execute(); }
  passarTempo()      { new PassarTempoCommand(this.snorlax).execute(); }
  vestirChapeu()     { new ChapeuCommand(this.snorlax).execute(); }
  vestirOculos()     { new OculosCommand(this.snorlax).execute(); }
  reviver()          { new ReviverCommand(this.snorlax).execute(); }
}

/* =====================================================================
   MONTAGEM (injeção de dependências acontece aqui)
   ===================================================================== */
const snorlax = Snorlax.getInstance({
  imagem: new ImagemBase(),
  observers: [new TelaObserver(), new SomObserver(SomFactory)],
});
const fachada = new Fachada(snorlax);
snorlax.notificar("inicio");
setInterval(() => fachada.passarTempo(), 4000); // o tempo passa sozinho
