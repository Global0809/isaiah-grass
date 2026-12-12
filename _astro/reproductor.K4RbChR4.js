import { getPlayer, mix, subscribe } from '../assets/isaiah-player.js';

// The Hoyo scene uses this contract for its switch, room effects and footer.
// The soundtrack streams Isaiah Grass recordings released by Klubjumpers.
const entrance = {
  nivel: 1,
  click: { desfase: 0, nivel: 1 },
  encendido: { desfase: .05, nivel: .9 },
  glitch1: { desfase: 1, nivel: .7 },
  glitch2: { desfase: 1.7, nivel: .7 },
  glitchFinal: { desfase: 2.4, nivel: .9 },
};
const crossing = {
  nivel: .4,
  secciones: { hero: 1, eventos: 1, dj: 1, galeria: 1, proyeccion: .8, contacto: 1 },
  respiro: .08, maxVoces: 3, pantallaRadio: 1.1, pantallaSuelo: .25, cerca: 4, lejos: 12,
  distanciaSuelo: .35, panorama: .6, variacion: .03,
};
const wind = {
  nivel: 1, velocidadPlena: 1.2, velocidadMinima: .02, curva: 1.4, ritmoLento: .9,
  ritmoFuerte: .45, ataque: .08, suelta: .45, reinicio: .8, bucleDesde: .7, bucleHasta: 1.8,
  grano: .12, solape: 3,
};
function config() {
  return {
    mezcla: mix,
    entrada: structuredClone(entrance),
    cruce: structuredClone(crossing),
    viento: { ...wind },
  };
}
export { subscribe as i, mix as n, config as r, getPlayer as t };
