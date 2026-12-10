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
