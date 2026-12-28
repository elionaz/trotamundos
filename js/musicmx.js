// Música mexicana: se muestra el título de una canción y hay que adivinar de quién es
// (quien la canta o, en los clásicos, quien la compuso).
// Cada artista tiene varias canciones: en cada aparición se muestra una distinta y otra sirve de pista.
// Una línea por artista:
// código|nivel|género|nombre|alternativos|canción;canción;canción
// - nivel: e = easy, m = medium, h = hard
// - género: rg = ranchera y mariachi, re = regional (norteño, banda, grupero, cumbia, corridos),
//   pb = pop y balada, rk = rock y alternativo, bo = bolero y clásicos. Es la primera pista.
// - alternativos: otras formas aceptadas al escribir, separadas por comas
// - canciones: separadas por ";". El título se muestra igual en los dos idiomas.
// - cada título debe apuntar a un solo artista de la lista: nada de canciones que dos de la lista
//   hayan hecho famosas (por eso «El rey» no aparece)
const RAW_MUSICMX = `
vicente|e|rg|Vicente Fernández|Chente,Vicente|Por tu maldito amor;Estos celos;Mujeres divinas;Acá entre nos
pedroinf|e|rg|Pedro Infante|Infante|Amorcito corazón;Cien años;Cartas a Eufemia
alejandro|e|rg|Alejandro Fernández|El Potrillo,Potrillo|Me dediqué a perderte;Como quien pierde una estrella;Mátalas
nodal|e|rg|Christian Nodal|Nodal|Adiós amor;De los besos que te di;No te contaron mal
jorgeneg|e|rg|Jorge Negrete|Negrete|México lindo y querido;Ay Jalisco, no te rajes;Yo soy mexicano
anagab|e|pb|Ana Gabriel||Quién como tú;Simplemente amigos;Es demasiado tarde
josealf|m|rg|José Alfredo Jiménez|José Alfredo,Jiménez|El jinete;Camino de Guanajuato;Un mundo raro;Ella
javier|m|rg|Javier Solís|Solís|Sombras;Payaso;Esclavo y amo
lola|m|rg|Lola Beltrán|Beltrán,Lola la Grande|Huapango torero;Soy infeliz;Los laureles
chavela|m|rg|Chavela Vargas|Chavela|La llorona;Macorina;Las simples cosas
pepe|m|rg|Pepe Aguilar||Por mujeres como tú;Prometiste;Miedo
pedrofdz|m|rg|Pedro Fernández||La de la mochila azul;Mi forma de sentir;Amarte a la antigua
antonio|h|rg|Antonio Aguilar||Triste recuerdo;Un puño de tierra;Albur de amor
cuco|h|rg|Cuco Sánchez|Cuco|Guitarras, lloren guitarras;La cama de piedra;Anillo de compromiso
tigres|e|re|Los Tigres del Norte|Tigres del Norte,Los Tigres,Tigres|La puerta negra;Jefe de jefes;Contrabando y traición;La jaula de oro
selena|e|re|Selena|Selena Quintanilla|Como la flor;Bidi bidi bom bom;Amor prohibido
pesopluma|e|re|Peso Pluma|Doble P|Bye;Rubicon;Nueva vida
azules|e|re|Los Ángeles Azules|Ángeles Azules|Cómo te voy a olvidar;17 años;El listón de tu pelo
bukis|e|re|Los Bukis|Bukis|Tu cárcel;Cómo fui a enamorarme de ti;Mi mayor necesidad
marco|e|re|Marco Antonio Solís|El Buki|Si no te hubieras ido;Más que tu amigo;Dónde estará mi primavera
ms|e|re|Banda MS|MS,La MS,Banda Sinaloense MS de Sergio Lizárraga|Mi razón de ser;El color de tus ojos;Hermosa experiencia
bronco|m|re|Bronco||Que no quede huella;Sergio el bailador;Oro
recodo|m|re|Banda El Recodo|El Recodo,Banda El Recodo de Cruz Lizárraga|Te presumo;Me gusta todo de ti;Vas a llorar por mí
jenni|m|re|Jenni Rivera|Jenni,La Diva de la Banda|La gran señora;Mariposa de barrio;De contrabando
intocable|m|re|Intocable||Y todo para qué;Fuerte no soy;Eres mi droga
temerarios|m|re|Los Temerarios|Temerarios|Mi vida eres tú;Una lágrima no basta;Como tú
firme|m|re|Grupo Firme|Firme|Ya supérame;Pídeme;El beneficio de la duda
carin|m|re|Carin León||Primera cita;La boda del huitlacoche
tucanes|m|re|Los Tucanes de Tijuana|Tucanes de Tijuana,Los Tucanes,Tucanes|La chona;El tucanazo;Mis tres animales
joan|m|re|Joan Sebastian||Secreto de amor;Tatuajes;Me gustas
chalino|h|re|Chalino Sánchez|Chalino|Nieves de enero;Alma enamorada;El crimen de Culiacán
ramon|h|re|Ramón Ayala|Ramón Ayala y sus Bravos del Norte,Ayala|Tragos amargos;Un rinconcito en el cielo;Mi golondrina
natanael|h|re|Natanael Cano|Natanael|Amor tumbado;Soy el diablo;El drip
cornelio|h|re|Cornelio Reyna|Cornelio|Me caí de la nube;Te vas, ángel mío
rigo|h|re|Rigo Tovar|Rigo|Mi Matamoros querido;El sirenito;Lamento de amor
espinoza|h|re|Espinoza Paz||El próximo viernes;Lo intentamos;Un hombre normal
calibre|h|re|Calibre 50|Calibre|A la antigüita;Siempre te voy a querer;Aunque ahora estés con él
juanga|e|pb|Juan Gabriel|Juanga,El Divo de Juárez|Querida;Amor eterno;El Noa Noa;Hasta que te conocí
luismi|e|pb|Luis Miguel|Luismi,El Sol de México|La incondicional;Ahora te puedes marchar;Cuando calienta el sol;Suave
thalia|e|pb|Thalía||Piel morena;Amor a la mexicana;Arrasando
josejose|e|pb|José José|El Príncipe de la Canción|El triste;Gavilán o paloma;Almohada;La nave del olvido
trevi|e|pb|Gloria Trevi|Trevi|Pelo suelto;Todos me miran;Con los ojos cerrados
rbd|e|pb|RBD|Rebelde|Sálvame;Ser o parecer;Este corazón
paulina|e|pb|Paulina Rubio|Paulina,La Chica Dorada|Ni una sola palabra;Y yo sigo aquí;Mío
timbiriche|m|pb|Timbiriche||Tú y yo somos uno mismo;Besos de ceniza;Corro, vuelo, me acelero
reik|m|pb|Reik||Yo quisiera;Noviembre sin ti;Creo en ti
sinbandera|m|pb|Sin Bandera||Entra en mi vida;Kilómetros;Que lloro
camila|m|pb|Camila||Todo cambió;Mientes;Aléjate de mí
jesse|m|pb|Jesse & Joy|Jesse y Joy,Jesse and Joy|¡Corre!;Espacio sideral;La de la mala suerte
guzman|m|pb|Alejandra Guzmán|La Guzmán,Guzmán|Eternamente bella;Hacer el amor con otro;Yo te esperaba
natalia|m|pb|Natalia Lafourcade|Lafourcade|Hasta la raíz;En el 2000;Tú sí sabes quererme
venegas|m|pb|Julieta Venegas|Venegas|Limón y sal;Me voy;Andar conmigo
yuri|h|pb|Yuri||Maldita primavera;Detrás de mi ventana;El apagón
emmanuel|h|pb|Emmanuel||La chica de humo;Toda la vida;Bella señora
mijares|h|pb|Mijares|Manuel Mijares|Soldado del amor;Para amarnos más;Bella
lucero|h|pb|Lucero||Electricidad;Ya no;Cuéntame
romo|h|pb|Daniela Romo||Yo no te pido la luna;De mí enamórate;Todo, todo, todo
belinda|h|pb|Belinda||Bella traición;Luz sin gravedad;Egoísta
crivera|h|pb|Carlos Rivera||Te esperaba;Que lo nuestro se quede nuestro;Recuérdame
danna|h|pb|Danna|Danna Paola|Mala fama;Oye Pablo;Sodio
haash|h|pb|Ha*Ash|Ha-Ash,Ha Ash|Perdón, perdón;Lo aprendí de ti;Te dejo en libertad
castro|h|pb|Cristian Castro|Cristian|Azul;No podrás;Por amarte así
cafe|e|rk|Café Tacvba|Café Tacuba,Tacvba,Tacuba,Los Tacubos|Eres;Las flores;La ingrata
mana|e|rk|Maná||Rayando el sol;Oye mi amor;Clavado en un bar;En el muelle de San Blas
molotov|e|rk|Molotov||Gimme tha Power;Frijolero;Voto latino
caifanes|e|rk|Caifanes||La célula que explota;Afuera;Viento
tri|m|rk|El Tri|Tri|Triste canción de amor;Las piedras rodantes;A.D.O.;Niño sin amor
zoe|m|rk|Zoé||Soñé;Labios rotos;Nada
maldita|m|rk|Maldita Vecindad|Maldita Vecindad y los Hijos del Quinto Patio,La Maldita|Kumbala;Pachuco;Un gran circo
santana|m|rk|Carlos Santana|Santana|Smooth;Europa;Samba pa ti
jaguares|h|rk|Jaguares||Detrás de los cerros;Dime jaguar
panda|h|rk|Panda|Pxndx|Los malaventurados no lloran;Narcisista por excelencia;Disculpa los malos pensamientos
kinky|h|rk|Kinky||Más;¿A dónde van los muertos?;Soun tha mi primer amor
fobia|h|rk|Fobia||Veneno vil;Revolución sin manos;El microbito
cuca|h|rk|Cuca||El son del dolor;Cara de pizza
enjambre|h|rk|Enjambre||Visita;Dulce soledad;Manía cardiaca
moenia|h|rk|Moenia||No dices más;Manto estelar
plastilina|h|rk|Plastilina Mosh|Plastilina|Mr. P. Mosh;Peligroso pop;Niño bomba
ximena|h|rk|Ximena Sariñana|Sariñana|Vidas paralelas;Mediocre;¿Qué tiene?
carla|h|rk|Carla Morrison|Morrison|Disfruto;Déjenme llorar
larregui|h|rk|León Larregui|Larregui|Brillas;Locos;Souvenir
siddhartha|h|rk|Siddhartha||Náufrago;Únicos;Bacalar
dld|h|rk|DLD|Dildo|Por siempre;Todo cuenta;Arsénico
cricri|e|bo|Cri-Cri|Cri Cri,Francisco Gabilondo Soler,Gabilondo Soler|El ratón vaquero;La patita;Caminito de la escuela;El chorrito
manzanero|e|bo|Armando Manzanero|Manzanero|Somos novios;Esta tarde vi llover;Contigo aprendí;Adoro
lara|m|bo|Agustín Lara|Lara,El Flaco de Oro|Granada;Solamente una vez;María bonita;Veracruz
panchos|m|bo|Los Panchos|Trío Los Panchos,Panchos|Sin ti;Rayito de luna;Sin un amor
lila|m|rg|Lila Downs|Downs|La cumbia del mole;Zapata se queda;Mezcalito
consuelo|h|bo|Consuelo Velázquez|Velázquez|Bésame mucho;Amar y vivir;Que seas feliz
carrillo|h|bo|Álvaro Carrillo|Carrillo|La mentira;El andariego;Luz de luna
grever|h|bo|María Grever|Grever|Júrame;Cuando vuelva a tu lado;Te quiero, dijiste
oscar|h|bo|Óscar Chávez||Por ti;Macondo;La niña de Guatemala
dandys|h|bo|Los Dandys|Dandys|Gema;Tres regalos;Como un duende
`;

const MUSICMX = RAW_MUSICMX.trim().split("\n").map((line) => {
  const [code, tier, genre, name, alt, songs] = line.split("|");
  return {
    code,
    tier: { e: "easy", m: "medium", h: "hard" }[tier],
    continent: genre, // primera pista: el género (los nombres están en js/i18n.js)
    name: { es: name, en: name },
    // clues[i] es lo que se muestra; la pista "otra canción" usa la siguiente de la lista.
    clues: songs.split(";").map((s) => ({ es: s, en: s })),
    alt: alt ? alt.split(",") : [],
  };
});

if (typeof module !== "undefined") module.exports = { MUSICMX };
