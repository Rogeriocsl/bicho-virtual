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
