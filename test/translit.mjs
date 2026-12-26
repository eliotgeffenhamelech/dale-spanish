import { translit } from '../js/translit.js';
for (const t of 'hola|¿qué tal?|buenas noches|España|gracias|cuatro|me llamo|leche|perro|día|hay|muy|agua|México|guitarra|pingüino|zapatos|cinco|Europa|jugar|la cuenta|familia|bien|año|exámen|voy|aunque|construir|causa|ciudad|película|huevo|hielo|oír|reír|jugué'.split('|')) console.log(t, '→', translit(t, true), '|', translit(t, false));
