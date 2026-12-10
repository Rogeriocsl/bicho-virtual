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
