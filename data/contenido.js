/* =====================================================================
   CONTENIDO DEL BURGO — edita aquí sin tocar el motor del juego.
   - historias: lo que se lee en la Biblioteca (p = párrafos).
   - reos: los acusados del Juicio del Pueblo. "L" es su aspecto
     (mismos campos que el creador de personajes; ver js/art.js → OPTS).
   - cartuchos: las ranuras de la Arcade del Sr. Milton.
     s:"idea" muestra la etiqueta; quítala cuando el juego exista.
   ===================================================================== */
window.CONTENIDO = {
  historias:[
 {t:"La campana de Valdeluna",a:"Leyenda castellana",p:["En Valdeluna la campana de la iglesia llevaba cuarenta años muda. Decían que el último campanero se había llevado su voz al morir, y nadie se atrevía a tocarla.","Una noche de nevada, Inés, la hija del molinero, vio antorchas en el camino del norte: una mesnada de saqueadores bajaba hacia el pueblo dormido. Corrió a la torre, tomó la cuerda helada y tiró con todo su cuerpo.","La campana no sonó. Tiró otra vez, llorando, y a la tercera el bronce despertó con un tañido que se oyó hasta el río. Los hombres del pueblo salieron con hoces y antorchas, y los saqueadores, creyendo que el lugar estaba en armas, dieron media vuelta.","Desde entonces, en Valdeluna la campana solo suena en invierno, y siempre la toca una muchacha."]},
 {t:"El juglar que cantó al lobo",a:"Cuento de camino",p:["Martín el juglar cruzaba el puerto de montaña cuando un lobo gris le cerró el paso. No tenía espada ni escudo, solo un laúd con una cuerda rota.","Así que cantó. Cantó la canción más triste que sabía, la de la reina que perdió a su hijo en la guerra. El lobo se sentó sobre la nieve y no se movió hasta el último verso.","Cuando Martín terminó, el animal se levantó y se perdió entre los pinos. Al llegar a la villa, el juglar contó la historia en la taberna y nadie le creyó.","Pero a la mañana siguiente, en la puerta de la muralla, los guardias encontraron huellas de lobo que llegaban hasta allí… y regresaban al monte."]},
 {t:"La herrera de Puerto Ceniza",a:"Crónica de oficios",p:["Cuando el herrero de Puerto Ceniza murió de fiebres, el señor del castillo ordenó buscar otro en la ciudad. Pero Brianda, su viuda, encendió la fragua al día siguiente.","Los soldados se burlaron de ella hasta que vieron sus herraduras: no se doblaban, no se aflojaban, y los caballos no cojeaban jamás. Pronto venían jinetes de tres valles a herrar con ella.","El señor, celoso de su fama, le encargó una espada imposible: que cortara el hierro sin mellarse. Brianda trabajó cuarenta días sin hablar con nadie.","La espada partió un yunque viejo en dos. Brianda la tomó, la clavó en la puerta de su taller y dijo: “Que venga a buscarla quien la merezca”. Dicen que todavía sigue ahí."]}
],
  reos:[
 {n:"Rodrigo «Bolsalarga»",crime:"Robó el diezmo de la Capilla de Valdeluna y culpó al juglar Martín.",L:({ha:3,hc:0,be:6,to:0,tc:8,mk:[0],sk:2,br:3,mo:2})},
 {n:"Urraca la Embaucadora",crime:"Vendió agua del río como elixir de juventud en el mercado.",L:({ha:4,hc:7,to:5,tc:7,mk:[3,4],sk:1,hat:5,mo:3})},
 {n:"El Barón de Cenizas",crime:"Intentó robar la espada de Brianda y quemó media herrería.",L:({ha:2,hc:1,be:2,to:1,tc:9,ca:2,cc:0,hat:5,sk:0,br:3})},
 {n:"Gaspar el Desenchufador",crime:"Saboteó la rueda de topos del Sr. Milton y dejó al burgo sin partidas.",L:({ha:1,hc:3,be:7,to:2,mk:[5],sk:3,hat:3,cc:3})}
],
  cartuchos:[{t:"Topo Veloz",s:"idea"},{t:"El Dragón de Valdeluna",s:"idea"},{t:"Justa de Caballeros",s:"idea"},{t:"Ranura libre"},{t:"Ranura libre"},{t:"Ranura libre"}]
};
