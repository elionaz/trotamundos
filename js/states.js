// Los 32 estados de México (31 estados + Ciudad de México). En pantalla se muestra una
// descripción del estado y hay que adivinar cuál es.
// Una línea por estado:
// código|nivel|región|nombre es|nombre en|descripción es|descripción en|otro dato es|otro dato en|alternativos
// - nivel: e = easy, m = medium, h = hard
// - región: no = Norte, ob = Occidente y Bajío, ce = Centro, su = Sur y Sureste
// - los campos en inglés vacíos = igual que en español
const RAW_STATES = `
ags|h|ob|Aguascalientes||Sede de la Feria Nacional de San Marcos|Home of the San Marcos National Fair|Tierra del grabador José Guadalupe Posada|Homeland of engraver José Guadalupe Posada
bc|e|no|Baja California||Tijuana, la frontera más cruzada del mundo, está aquí|Tijuana, the world's busiest border crossing, is here|Capital: Mexicali|
bcs|m|no|Baja California Sur||Los Cabos y su arco de piedra sobre el mar|Los Cabos and its stone arch over the sea|Capital: La Paz|
cam|h|su|Campeche||Una ciudad amurallada contra piratas y la zona maya de Calakmul|A city walled against pirates, and the Maya site of Calakmul|Está en la península de Yucatán, frente al Golfo de México|On the Yucatán Peninsula, facing the Gulf of Mexico
chis|e|su|Chiapas||Palenque, el Cañón del Sumidero y San Cristóbal de las Casas|Palenque, the Sumidero Canyon and San Cristóbal de las Casas|Capital: Tuxtla Gutiérrez|
chih|e|no|Chihuahua||El estado más grande del país, con las Barrancas del Cobre|The largest state in the country, home to the Copper Canyon|Ciudad Juárez es su ciudad más poblada|Ciudad Juárez is its most populous city
cdmx|e|ce|Ciudad de México|Mexico City|El Zócalo, Chapultepec y Xochimilco|The Zócalo, Chapultepec and Xochimilco|Fue Tenochtitlan, la capital de los mexicas|It was once Tenochtitlan, the Mexica capital|CDMX,DF,Distrito Federal
coah|m|no|Coahuila||Tierra de dinosaurios y de las pozas de Cuatro Ciénegas|Dinosaur country and the pools of Cuatro Ciénegas|Capital: Saltillo||Coahuila de Zaragoza
col|h|ob|Colima||Uno de los estados más pequeños, con un volcán muy activo y el puerto de Manzanillo|One of the smallest states, with a very active volcano and the port of Manzanillo|Está en la costa del Pacífico, junto a Jalisco|On the Pacific coast, next to Jalisco
dgo|h|no|Durango||Tierra de alacranes y de escenarios de películas del oeste|Land of scorpions and Western movie sets|Aquí nació Pancho Villa|Pancho Villa was born here
gto|m|ob|Guanajuato||El Callejón del Beso, las momias y el Festival Cervantino|The Alley of the Kiss, the mummies and the Cervantino Festival|Aquí empezó la Independencia, en Dolores|Independence began here, in Dolores
gro|e|su|Guerrero||Acapulco y sus clavadistas de La Quebrada|Acapulco and its La Quebrada cliff divers|Capital: Chilpancingo|
hgo|h|ce|Hidalgo||Los atlantes de Tula y los pastes|The Atlantean figures of Tula, and pastes|Capital: Pachuca|
jal|e|ob|Jalisco||Cuna del tequila y del mariachi|Birthplace of tequila and mariachi|Capital: Guadalajara|
mex|m|ce|Estado de México|State of Mexico|Las pirámides de Teotihuacán y el Nevado de Toluca|The pyramids of Teotihuacan and the Nevado de Toluca|Capital: Toluca||México,Edomex,Mexico State,Mexico
mich|m|ob|Michoacán||Santuario de la mariposa monarca y el lago de Pátzcuaro|Monarch butterfly sanctuary and Lake Pátzcuaro|Capital: Morelia|
mor|m|ce|Morelos||La «ciudad de la eterna primavera» y la tierra de Emiliano Zapata|The "city of eternal spring" and the land of Emiliano Zapata|Capital: Cuernavaca|
nay|h|ob|Nayarit||Una riviera con Sayulita y las Islas Marietas|A riviera with Sayulita and the Marietas Islands|Capital: Tepic|
nl|e|no|Nuevo León||El Cerro de la Silla y la carne asada|Cerro de la Silla and carne asada|Capital: Monterrey|
oax|e|su|Oaxaca||Monte Albán, la Guelaguetza, mezcal y siete moles|Monte Albán, the Guelaguetza, mezcal and seven moles|Aquí nació Benito Juárez|Benito Juárez was born here
pue|e|ce|Puebla||Mole poblano, talavera y la batalla del 5 de mayo|Mole poblano, Talavera pottery and the Battle of Cinco de Mayo|Aquí está la gran pirámide de Cholula|Home of the Great Pyramid of Cholula
qro|m|ce|Querétaro||Un acueducto de 74 arcos y la Peña de Bernal|A 74-arch aqueduct and the Peña de Bernal monolith|Aquí se promulgó la Constitución de 1917|The 1917 Constitution was enacted here
qroo|e|su|Quintana Roo||Cancún, Tulum y la Riviera Maya|Cancún, Tulum and the Riviera Maya|Capital: Chetumal|
slp|h|ob|San Luis Potosí||La Huasteca, el jardín surrealista de Xilitla y Real de Catorce|The Huasteca, the surrealist garden of Xilitla and Real de Catorce|Aquí está la cascada de Tamul|Home of the Tamul waterfall
sin|m|no|Sinaloa||Mazatlán, su carnaval y el aguachile|Mazatlán, its carnival and aguachile|Capital: Culiacán|
son|m|no|Sonora||Desierto de sahuaros frente al Mar de Cortés|Saguaro desert by the Sea of Cortez|Capital: Hermosillo|
tab|h|su|Tabasco||Las cabezas olmecas de La Venta y mucho cacao|The Olmec heads of La Venta and lots of cacao|Capital: Villahermosa|
tamps|h|no|Tamaulipas||La esquina noreste del país: Tampico, Reynosa y Matamoros|The country's northeast corner: Tampico, Reynosa and Matamoros|Capital: Ciudad Victoria|
tlax|h|ce|Tlaxcala||El estado más pequeño del país; sus guerreros se aliaron con Hernán Cortés|The smallest state; its warriors allied with Hernán Cortés|Famoso por el pulque y los tapetes de Huamantla|Known for pulque and the sawdust carpets of Huamantla
ver|e|su|Veracruz||Un gran puerto, el son jarocho, El Tajín y el Pico de Orizaba|A great port, son jarocho, El Tajín and Pico de Orizaba|Capital: Xalapa|
yuc|e|su|Yucatán||Chichén Itzá, cenotes y cochinita pibil|Chichén Itzá, cenotes and cochinita pibil|Capital: Mérida|
zac|m|ob|Zacatecas||Una ciudad minera de cantera rosa bajo el Cerro de la Bufa|A pink-stone mining city beneath Cerro de la Bufa|Pancho Villa ganó aquí una batalla decisiva en 1914|Pancho Villa won a decisive battle here in 1914
`;

const STATES = RAW_STATES.trim().split("\n").map((line) => {
  const [code, tier, region, es, en, clueEs, clueEn, factEs, factEn, alt] = line.split("|");
  return {
    code,
    tier: { e: "easy", m: "medium", h: "hard" }[tier],
    continent: region,
    name: { es, en: en || es },
    clue: { es: clueEs, en: clueEn || clueEs },
    capital: { es: factEs, en: factEn || factEs },
    alt: alt ? alt.split(",") : [],
  };
});

if (typeof module !== "undefined") module.exports = { STATES };
