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
