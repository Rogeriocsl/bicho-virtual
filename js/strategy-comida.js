/* =====================================================================
   2) STRATEGY - Cada tipo de comida é uma estratégia (mesma interface)
   ===================================================================== */
class Racao   { alimentar(bicho) { bicho.receber(20, "alimentado"); } }
class Petisco { alimentar(bicho) { bicho.receber(10, "alimentado"); } }
