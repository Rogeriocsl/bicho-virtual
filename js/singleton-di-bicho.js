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
