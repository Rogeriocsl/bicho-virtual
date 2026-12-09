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
class Racao   { alimentar(bicho) { bicho.receber(20, "alimentado"); } }
class Petisco { alimentar(bicho) { bicho.receber(10, "alimentado"); } }

/* =====================================================================
   3) DECORATOR - Cada decorador acrescenta um item (chapéu, óculos) ao
      que já existe. A imagem mostrada é a que tem todos os itens.
      Ex.: imagens/snorlax-chapeu-oculos.png  |  morto: imagens/snorlax-morto.png
   ===================================================================== */
class Imagem {
  render(estado) {
    const sufixo = estado.classe === "morto"
      ? "-morto"
      : this.itens().sort().map(i => "-" + i).join("");
    return `<img src="imagens/${this.bicho()}${sufixo}.png" class="${estado.classe}">`;
  }
}
class ImagemBase extends Imagem {
  constructor(bicho) { super(); this._bicho = bicho; }
  bicho() { return this._bicho; }
  itens() { return []; }
}
class Decorador extends Imagem {
  constructor(imagem, item) { super(); this.imagem = imagem; this.item = item; }
  bicho() { return this.imagem.bicho(); }
  itens() { return this.imagem.itens().includes(this.item) ? this.imagem.itens() : [...this.imagem.itens(), this.item]; }
}
class Chapeu extends Decorador { constructor(imagem) { super(imagem, "chapeu"); } }
class Oculos extends Decorador { constructor(imagem) { super(imagem, "oculos"); } }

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

/* =====================================================================
   6) SINGLETON + DEPENDENCY INJECTION
   - Singleton: getInstance() sempre devolve o MESMO bicho.
   - DI: o bicho não cria nada; imagem e observadores chegam prontos.
   ===================================================================== */
class Bicho {
  static #instancia = null;

  static getInstance(dependencias) {
    if (!Bicho.#instancia) Bicho.#instancia = new Bicho(dependencias);
    return Bicho.#instancia;
  }

  constructor({ nome, imagem, observers }) {
    this.nome = nome;
    this.imagemInicial = imagem;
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
    this.imagem = this.imagemInicial;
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
  constructor(bicho) { this.bicho = bicho; }
  alimentarRacao()   { new AlimentarCommand(this.bicho, new Racao()).execute(); }
  alimentarPetisco() { new AlimentarCommand(this.bicho, new Petisco()).execute(); }
  brincar()          { new BrincarCommand(this.bicho).execute(); }
  curar()            { new CurarCommand(this.bicho).execute(); }
  passarTempo()      { new PassarTempoCommand(this.bicho).execute(); }
  vestirChapeu()     { new ChapeuCommand(this.bicho).execute(); }
  vestirOculos()     { new OculosCommand(this.bicho).execute(); }
  reviver()          { new ReviverCommand(this.bicho).execute(); }
}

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
