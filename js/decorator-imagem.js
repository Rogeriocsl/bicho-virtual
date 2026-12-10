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
