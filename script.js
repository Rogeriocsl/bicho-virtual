/* =====================================================================
   1) FACTORY - Fábrica de sons
   Quem precisa de um som pede à fábrica pelo nome; não sabe como é criado.
   ===================================================================== */
class Som {
  constructor(notas) { this.notas = notas; } // lista de [frequência, duração em s]
  tocar() {
    const ctx = Som.ctx || (Som.ctx = new (window.AudioContext || window.webkitAudioContext)());
    let t = ctx.currentTime;
    for (const [freq, dur] of this.notas) {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.value = freq;
      osc.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
      t += dur + 0.05;
    }
  }
}

class SomFactory {
  static criar(tipo) {
    switch (tipo) {
      case "latido": return new Som([[400, 0.1], [400, 0.1]]);
      case "choro":  return new Som([[600, 0.3], [500, 0.3], [400, 0.4]]);
      case "morte":  return new Som([[200, 0.6], [150, 0.8]]);
    }
  }
}

/* =====================================================================
   2) STRATEGY - Cada tipo de comida é uma estratégia (mesma interface)
   ===================================================================== */
class Racao   { alimentar(cachorro) { cachorro.receber(20, "alimentado"); } }
class Petisco { alimentar(cachorro) { cachorro.receber(10, "alimentado"); } }

/* =====================================================================
   3) DECORATOR - Muda a imagem do cachorro, embrulhando a imagem anterior
   ===================================================================== */
class ImagemBase {
  render(estado) { return estado.emoji; }
}
class Chapeu {
  constructor(imagem) { this.imagem = imagem; }
  render(estado) { return "🎩<br>" + this.imagem.render(estado); }
}
class Oculos {
  constructor(imagem) { this.imagem = imagem; }
  render(estado) { return this.imagem.render(estado) + "🕶️"; }
}

/* =====================================================================
   4) STATE - Cada estado é uma classe e decide qual é o próximo estado
   ===================================================================== */
class EstadoFeliz {
  nome = "Feliz"; emoji = "🐶";
  atualizar(c) {
    if (c.saude <= 0) c.mudarEstado(new EstadoMorto());
    else if (c.saude <= 60) c.mudarEstado(new EstadoTriste());
  }
}
class EstadoTriste {
  nome = "Triste (doente)"; emoji = "🤒";
  atualizar(c) {
    if (c.saude <= 0) c.mudarEstado(new EstadoMorto());
    else if (c.saude > 60) c.mudarEstado(new EstadoFeliz());
  }
}
class EstadoMorto {
  nome = "Morto"; emoji = "💀";
  atualizar(c) { /* morto não muda sozinho */ }
}

/* =====================================================================
   5) OBSERVER - Quem quer ser avisado se inscreve no cachorro.
      Observador 1: SomObserver (toca o choro quando fica doente)
      Observador 2: TelaObserver (redesenha a tela)
   ===================================================================== */
class SomObserver {
  constructor(fabrica) { this.fabrica = fabrica; } // recebe a fábrica (DI)
  atualizar(evento) {
    const som = { alimentado: "latido", brincou: "latido", doente: "choro", morreu: "morte" }[evento];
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
   - Singleton: getInstance() sempre devolve o MESMO cachorro.
   - DI: o cachorro não cria nada; imagem e observadores chegam prontos.
   ===================================================================== */
class Cachorro {
  static #instancia = null;

  static getInstance(dependencias) {
    if (!Cachorro.#instancia) Cachorro.#instancia = new Cachorro(dependencias);
    return Cachorro.#instancia;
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
  constructor(cachorro) { this.cachorro = cachorro; }
  alimentarRacao()   { new AlimentarCommand(this.cachorro, new Racao()).execute(); }
  alimentarPetisco() { new AlimentarCommand(this.cachorro, new Petisco()).execute(); }
  brincar()          { new BrincarCommand(this.cachorro).execute(); }
  curar()            { new CurarCommand(this.cachorro).execute(); }
  passarTempo()      { new PassarTempoCommand(this.cachorro).execute(); }
  vestirChapeu()     { new ChapeuCommand(this.cachorro).execute(); }
  vestirOculos()     { new OculosCommand(this.cachorro).execute(); }
  reviver()          { new ReviverCommand(this.cachorro).execute(); }
}

/* =====================================================================
   MONTAGEM (injeção de dependências acontece aqui)
   ===================================================================== */
const cachorro = Cachorro.getInstance({
  imagem: new ImagemBase(),
  observers: [new TelaObserver(), new SomObserver(SomFactory)],
});
const fachada = new Fachada(cachorro);
cachorro.notificar("inicio");
setInterval(() => fachada.passarTempo(), 4000); // o tempo passa sozinho
