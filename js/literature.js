// Literatura: se muestra el título de una obra y hay que adivinar quién la escribió.
// Cada autor tiene varias obras: en cada aparición se muestra una distinta y otra sirve de pista.
// Una línea por autor:
// código|nivel|grupo|autor es|autor en|país|alternativos|obra;obra;obra
// - nivel: e = easy, m = medium, h = hard
// - grupo: la = Latinoamérica, es = España, en = lengua inglesa, eu = Europa continental, an = Antigüedad
// - autor en vacío = igual que en español
// - país: código de país de countries.js, o un texto "español/inglés" si no es un país actual
// - alternativos: otras formas aceptadas al escribir (normalmente solo el apellido), separadas por comas
// - obras: separadas por ";". Cada una es "título es=título en", o solo el título si es igual en ambos
// - cada título debe apuntar a un solo autor de la lista: nada de títulos iguales o casi iguales entre dos autores
const RAW_LITERATURE = `
ggm|e|la|Gabriel García Márquez||co|García Márquez,Gabo|Cien años de soledad=One Hundred Years of Solitude;El amor en los tiempos del cólera=Love in the Time of Cholera;Crónica de una muerte anunciada=Chronicle of a Death Foretold
rulfo|e|la|Juan Rulfo||mx|Rulfo|Pedro Páramo;El llano en llamas=The Burning Plain
neru|e|la|Pablo Neruda||cl|Neruda|Veinte poemas de amor y una canción desesperada=Twenty Love Poems and a Song of Despair;Canto general;Residencia en la tierra=Residence on Earth
borg|e|la|Jorge Luis Borges||ar|Borges|Ficciones;El Aleph=The Aleph;El libro de arena=The Book of Sand
paz|m|la|Octavio Paz||mx|Paz|El laberinto de la soledad=The Labyrinth of Solitude;Piedra de sol=Sunstone;El arco y la lira=The Bow and the Lyre
vll|m|la|Mario Vargas Llosa||pe|Vargas Llosa|La ciudad y los perros=The Time of the Hero;La fiesta del Chivo=The Feast of the Goat;Conversación en La Catedral=Conversation in the Cathedral
cort|m|la|Julio Cortázar||ar|Cortázar|Rayuela=Hopscotch;Historias de cronopios y de famas=Cronopios and Famas;Bestiario=Bestiary
alle|m|la|Isabel Allende||cl|Allende|La casa de los espíritus=The House of the Spirits;Eva Luna;Paula
esqv|m|la|Laura Esquivel||mx|Esquivel|Como agua para chocolate=Like Water for Chocolate;La ley del amor=The Law of Love;Malinche
mist|m|la|Gabriela Mistral||cl|Mistral|Desolación=Desolation;Tala;Lagar
dario|m|la|Rubén Darío||ni|Darío|Azul;Prosas profanas;Cantos de vida y esperanza=Songs of Life and Hope
bene|m|la|Mario Benedetti||uy|Benedetti|La tregua=The Truce;Primavera con una esquina rota=Springtime in a Broken Mirror;Montevideanos
marti|m|la|José Martí||cu|Martí|Versos sencillos=Simple Verses;Ismaelillo;La edad de oro=The Golden Age
sor|h|la|Sor Juana Inés de la Cruz||mx|Sor Juana,Juana Inés de la Cruz|Primero sueño=First Dream;Respuesta a Sor Filotea de la Cruz=Reply to Sister Philothea;Los empeños de una casa=The House of Trials
fuen|h|la|Carlos Fuentes||mx|Fuentes|La muerte de Artemio Cruz=The Death of Artemio Cruz;Aura;La región más transparente=Where the Air Is Clear
bola|h|la|Roberto Bolaño||cl|Bolaño|Los detectives salvajes=The Savage Detectives;2666;Estrella distante=Distant Star
carp|h|la|Alejo Carpentier||cu|Carpentier|El reino de este mundo=The Kingdom of This World;Los pasos perdidos=The Lost Steps;El siglo de las luces=Explosion in a Cathedral
sab|h|la|Ernesto Sabato||ar|Sabato|El túnel=The Tunnel;Sobre héroes y tumbas=On Heroes and Tombs;Abaddón el exterminador=The Angel of Darkness
quir|h|la|Horacio Quiroga||uy|Quiroga|Cuentos de amor de locura y de muerte=Stories of Love, Madness and Death;Cuentos de la selva=Jungle Tales;Anaconda
arre|h|la|Juan José Arreola||mx|Arreola|Confabulario;La feria=The Fair
cast|h|la|Rosario Castellanos||mx|Castellanos|Balún Canán=The Nine Guardians;Oficio de tinieblas=The Book of Lamentations;Mujer que sabe latín
astu|h|la|Miguel Ángel Asturias||gt|Asturias|El señor presidente=Mr. President;Hombres de maíz=Men of Maize;Leyendas de Guatemala=Legends of Guatemala
amado|h|la|Jorge Amado||br|Amado|Doña Flor y sus dos maridos=Dona Flor and Her Two Husbands;Gabriela, clavo y canela=Gabriela, Clove and Cinnamon;Capitanes de la arena=Captains of the Sands
dono|h|la|José Donoso||cl|Donoso|El obsceno pájaro de la noche=The Obscene Bird of Night;Coronación=Coronation;Casa de campo=A House in the Country
cerv|e|es|Miguel de Cervantes||es|Cervantes|Don Quijote de la Mancha=Don Quixote;Novelas ejemplares=Exemplary Novels;La Galatea
zafon|e|es|Carlos Ruiz Zafón||es|Ruiz Zafón,Zafón|La sombra del viento=The Shadow of the Wind;El juego del ángel=The Angel's Game;Marina
lorca|m|es|Federico García Lorca||es|García Lorca,Lorca|La casa de Bernarda Alba=The House of Bernarda Alba;Bodas de sangre=Blood Wedding;Romancero gitano=Gypsy Ballads
lope|m|es|Lope de Vega||es|Lope|Fuenteovejuna;El perro del hortelano=The Dog in the Manger;El caballero de Olmedo=The Knight from Olmedo
queve|m|es|Francisco de Quevedo||es|Quevedo|La vida del Buscón=The Swindler;Los sueños=Dreams
becq|m|es|Gustavo Adolfo Bécquer||es|Bécquer|Rimas y leyendas=Rhymes and Legends;Cartas desde mi celda=Letters from My Cell
jrj|m|es|Juan Ramón Jiménez||es|Jiménez|Platero y yo=Platero and I;Diario de un poeta recién casado=Diary of a Newlywed Poet;Eternidades=Eternities
zorr|m|es|José Zorrilla||es|Zorrilla|Don Juan Tenorio;El zapatero y el rey
reverte|m|es|Arturo Pérez-Reverte||es|Pérez-Reverte,Reverte|El capitán Alatriste=Captain Alatriste;La tabla de Flandes=The Flanders Panel;El club Dumas=The Club Dumas
calder|h|es|Pedro Calderón de la Barca||es|Calderón de la Barca,Calderón|La vida es sueño=Life Is a Dream;El alcalde de Zalamea=The Mayor of Zalamea;El gran teatro del mundo=The Great Theater of the World
unam|h|es|Miguel de Unamuno||es|Unamuno|Niebla=Mist;San Manuel Bueno, mártir=Saint Manuel the Good, Martyr;La tía Tula=Aunt Tula
gald|h|es|Benito Pérez Galdós||es|Pérez Galdós,Galdós|Fortunata y Jacinta=Fortunata and Jacinta;Episodios nacionales=National Episodes;Doña Perfecta
mach|h|es|Antonio Machado||es|Machado|Campos de Castilla=Fields of Castile;Soledades=Solitudes
cela|h|es|Camilo José Cela||es|Cela|La colmena=The Hive;La familia de Pascual Duarte=The Family of Pascual Duarte;Viaje a la Alcarria=Journey to the Alcarria
clarin|h|es|Leopoldo Alas Clarín||es|Clarín,Leopoldo Alas|La Regenta;Su único hijo=His Only Son
tirso|h|es|Tirso de Molina||es|Tirso|El burlador de Sevilla=The Trickster of Seville;Don Gil de las calzas verdes=Don Gil of the Green Breeches
delib|h|es|Miguel Delibes||es|Delibes|El camino=The Path;Cinco horas con Mario=Five Hours with Mario;Los santos inocentes=The Holy Innocents
lafo|h|es|Carmen Laforet||es|Laforet|Nada;La isla y los demonios=The Island and the Demons
shak|e|en|William Shakespeare||gb|Shakespeare|Romeo y Julieta=Romeo and Juliet;Hamlet;Macbeth
orw|e|en|George Orwell||gb|Orwell|1984;Rebelión en la granja=Animal Farm;Homenaje a Cataluña=Homage to Catalonia
rowl|e|en|J. K. Rowling||gb|Rowling|Harry Potter y la piedra filosofal=Harry Potter and the Philosopher's Stone;Harry Potter y el cáliz de fuego=Harry Potter and the Goblet of Fire;Una vacante imprevista=The Casual Vacancy
tolk|e|en|J. R. R. Tolkien||gb|Tolkien|El Señor de los Anillos=The Lord of the Rings;El hobbit=The Hobbit;El Silmarillion=The Silmarillion
aust|e|en|Jane Austen||gb|Austen|Orgullo y prejuicio=Pride and Prejudice;Emma;Sentido y sensibilidad=Sense and Sensibility
dick|e|en|Charles Dickens||gb|Dickens|Oliver Twist;Cuento de Navidad=A Christmas Carol;Grandes esperanzas=Great Expectations
twain|e|en|Mark Twain||us|Twain|Las aventuras de Tom Sawyer=The Adventures of Tom Sawyer;Las aventuras de Huckleberry Finn=Adventures of Huckleberry Finn;El príncipe y el mendigo=The Prince and the Pauper
hem|e|en|Ernest Hemingway||us|Hemingway|El viejo y el mar=The Old Man and the Sea;Por quién doblan las campanas=For Whom the Bell Tolls;Adiós a las armas=A Farewell to Arms
carr|e|en|Lewis Carroll||gb|Carroll|Alicia en el país de las maravillas=Alice's Adventures in Wonderland;A través del espejo=Through the Looking-Glass;La caza del Snark=The Hunting of the Snark
doyle|e|en|Arthur Conan Doyle||gb|Conan Doyle,Doyle|Estudio en escarlata=A Study in Scarlet;El sabueso de los Baskerville=The Hound of the Baskervilles;El mundo perdido=The Lost World
chris|e|en|Agatha Christie||gb|Christie|Asesinato en el Orient Express=Murder on the Orient Express;Diez negritos=And Then There Were None;Muerte en el Nilo=Death on the Nile
king|e|en|Stephen King||us|King|El resplandor=The Shining;Carrie;Misery
wilde|m|en|Oscar Wilde||ie|Wilde|El retrato de Dorian Gray=The Picture of Dorian Gray;La importancia de llamarse Ernesto=The Importance of Being Earnest;El fantasma de Canterville=The Canterville Ghost
poe|m|en|Edgar Allan Poe||us|Poe|El cuervo=The Raven;El gato negro=The Black Cat;La caída de la Casa Usher=The Fall of the House of Usher
shel|m|en|Mary Shelley||gb|Shelley|Frankenstein;El último hombre=The Last Man
stok|m|en|Bram Stoker||ie|Stoker|Drácula=Dracula;La guarida del gusano blanco=The Lair of the White Worm
fitz|m|en|F. Scott Fitzgerald||us|Fitzgerald,Scott Fitzgerald|El gran Gatsby=The Great Gatsby;Suave es la noche=Tender Is the Night;A este lado del paraíso=This Side of Paradise
melv|m|en|Herman Melville||us|Melville|Moby Dick=Moby-Dick;Bartleby, el escribiente=Bartleby, the Scrivener;Billy Budd
stev|m|en|Robert Louis Stevenson||gb|Stevenson|La isla del tesoro=Treasure Island;El extraño caso del doctor Jekyll y el señor Hyde=Strange Case of Dr Jekyll and Mr Hyde;La flecha negra=The Black Arrow
defoe|m|en|Daniel Defoe||gb|Defoe|Robinson Crusoe;Moll Flanders;Diario del año de la peste=A Journal of the Plague Year
swift|m|en|Jonathan Swift||ie|Swift|Los viajes de Gulliver=Gulliver's Travels;Una modesta proposición=A Modest Proposal
hux|m|en|Aldous Huxley||gb|Huxley|Un mundo feliz=Brave New World;Las puertas de la percepción=The Doors of Perception;Contrapunto=Point Counter Point
brad|m|en|Ray Bradbury||us|Bradbury|Fahrenheit 451;Crónicas marcianas=The Martian Chronicles;El hombre ilustrado=The Illustrated Man
sali|m|en|J. D. Salinger||us|Salinger|El guardián entre el centeno=The Catcher in the Rye;Franny y Zooey=Franny and Zooey;Nueve cuentos=Nine Stories
stein|m|en|John Steinbeck||us|Steinbeck|Las uvas de la ira=The Grapes of Wrath;De ratones y hombres=Of Mice and Men;Al este del Edén=East of Eden
lee|m|en|Harper Lee||us|Lee|Matar a un ruiseñor=To Kill a Mockingbird;Ve y pon un centinela=Go Set a Watchman
joyce|h|en|James Joyce||ie|Joyce|Ulises=Ulysses;Dublineses=Dubliners;Retrato del artista adolescente=A Portrait of the Artist as a Young Man
woolf|h|en|Virginia Woolf||gb|Woolf|La señora Dalloway=Mrs Dalloway;Al faro=To the Lighthouse;Orlando
faulk|h|en|William Faulkner||us|Faulkner|El ruido y la furia=The Sound and the Fury;Mientras agonizo=As I Lay Dying;Luz de agosto=Light in August
bront|h|en|Charlotte Brontë||gb|Brontë|Jane Eyre;Villette
gold|h|en|William Golding||gb|Golding|El señor de las moscas=Lord of the Flies;Ritos de paso=Rites of Passage
nabo|h|en|Vladimir Nabokov||Rusia y Estados Unidos/Russia and the United States|Nabokov|Lolita;Pálido fuego=Pale Fire;Ada o el ardor=Ada or Ardor
conr|h|en|Joseph Conrad||Polonia y Reino Unido/Poland and the United Kingdom|Conrad|El corazón de las tinieblas=Heart of Darkness;Lord Jim;Nostromo
whit|h|en|Walt Whitman||us|Whitman|Hojas de hierba=Leaves of Grass;Redobles de tambor=Drum-Taps
morr|h|en|Toni Morrison||us|Morrison|Beloved;Ojos azules=The Bluest Eye;La canción de Salomón=Song of Solomon
atw|h|en|Margaret Atwood||ca|Atwood|El cuento de la criada=The Handmaid's Tale;Alias Grace;Oryx y Crake=Oryx and Crake
dant|e|eu|Dante Alighieri||it|Dante|La Divina Comedia=The Divine Comedy;Vida nueva=La Vita Nuova
saint|e|eu|Antoine de Saint-Exupéry||fr|Saint-Exupéry|El principito=The Little Prince;Vuelo nocturno=Night Flight;Tierra de hombres=Wind, Sand and Stars
kafka|e|eu|Franz Kafka||cz|Kafka|La metamorfosis=The Metamorphosis;El proceso=The Trial;El castillo=The Castle
dost|e|eu|Fiódor Dostoievski|Fyodor Dostoevsky|ru|Dostoievski,Dostoyevski,Dostoevsky,Dostoyevsky|Crimen y castigo=Crime and Punishment;Los hermanos Karamázov=The Brothers Karamazov;El idiota=The Idiot
tols|e|eu|León Tolstói|Leo Tolstoy|ru|Tolstói,Tolstoy,Lev Tolstói|Guerra y paz=War and Peace;Ana Karenina=Anna Karenina;Resurrección=Resurrection
hugo|e|eu|Victor Hugo||fr|Hugo|Los miserables=Les Misérables;Nuestra Señora de París=The Hunchback of Notre-Dame;El hombre que ríe=The Man Who Laughs
ande|e|eu|Hans Christian Andersen||dk|Andersen|La sirenita=The Little Mermaid;El patito feo=The Ugly Duckling;La reina de las nieves=The Snow Queen
verne|m|eu|Julio Verne|Jules Verne|fr|Verne|Veinte mil leguas de viaje submarino=Twenty Thousand Leagues Under the Seas;La vuelta al mundo en ochenta días=Around the World in Eighty Days;Viaje al centro de la Tierra=Journey to the Center of the Earth
dumas|m|eu|Alexandre Dumas||fr|Dumas,Alejandro Dumas|Los tres mosqueteros=The Three Musketeers;El conde de Montecristo=The Count of Monte Cristo;La reina Margot=Queen Margot
goet|m|eu|Johann Wolfgang von Goethe||de|Goethe|Fausto=Faust;Las penas del joven Werther=The Sorrows of Young Werther;Las afinidades electivas=Elective Affinities
sara|m|eu|José Saramago||pt|Saramago|Ensayo sobre la ceguera=Blindness;El Evangelio según Jesucristo=The Gospel According to Jesus Christ;La caverna=The Cave
eco|m|eu|Umberto Eco||it|Eco|El nombre de la rosa=The Name of the Rose;El péndulo de Foucault=Foucault's Pendulum;Baudolino
kund|m|eu|Milan Kundera||cz|Kundera|La insoportable levedad del ser=The Unbearable Lightness of Being;La broma=The Joke;El libro de la risa y el olvido=The Book of Laughter and Forgetting
hesse|m|eu|Hermann Hesse||de|Hesse|Siddhartha;El lobo estepario=Steppenwolf;Demian
moli|m|eu|Molière||fr||Tartufo=Tartuffe;El avaro=The Miser;El enfermo imaginario=The Imaginary Invalid
volt|m|eu|Voltaire||fr||Cándido=Candide;Zadig;Cartas filosóficas=Philosophical Letters
maq|m|eu|Nicolás Maquiavelo|Niccolò Machiavelli|it|Maquiavelo,Machiavelli|El príncipe=The Prince;La mandrágora=The Mandrake;Discursos sobre la primera década de Tito Livio=Discourses on Livy
flaub|h|eu|Gustave Flaubert||fr|Flaubert|Madame Bovary;La educación sentimental=Sentimental Education;Salambó=Salammbô
proust|h|eu|Marcel Proust||fr|Proust|En busca del tiempo perdido=In Search of Lost Time;Los placeres y los días=Pleasures and Days
camus|h|eu|Albert Camus||fr|Camus|El extranjero=The Stranger;La peste=The Plague;El mito de Sísifo=The Myth of Sisyphus
mann|h|eu|Thomas Mann||de|Mann|La montaña mágica=The Magic Mountain;La muerte en Venecia=Death in Venice;Los Buddenbrook=Buddenbrooks
chej|h|eu|Antón Chéjov|Anton Chekhov|ru|Chéjov,Chekhov|El jardín de los cerezos=The Cherry Orchard;La gaviota=The Seagull;Tío Vania=Uncle Vanya
bocc|h|eu|Giovanni Boccaccio||it|Boccaccio|El Decamerón=The Decameron;Elegía de Madonna Fiammetta=The Elegy of Lady Fiammetta
ibsen|h|eu|Henrik Ibsen||no|Ibsen|Casa de muñecas=A Doll's House;Hedda Gabler;Peer Gynt
balz|h|eu|Honoré de Balzac||fr|Balzac|Papá Goriot=Père Goriot;Eugenia Grandet=Eugénie Grandet;La piel de zapa=The Wild Ass's Skin
stend|h|eu|Stendhal||fr||Rojo y negro=The Red and the Black;La cartuja de Parma=The Charterhouse of Parma
pess|h|eu|Fernando Pessoa||pt|Pessoa|Libro del desasosiego=The Book of Disquiet;Mensaje=Message
nietz|h|eu|Friedrich Nietzsche||de|Nietzsche|Así habló Zaratustra=Thus Spoke Zarathustra;Más allá del bien y del mal=Beyond Good and Evil;El nacimiento de la tragedia=The Birth of Tragedy
gogol|h|eu|Nikolái Gógol|Nikolai Gogol|ru|Gógol|Almas muertas=Dead Souls;La nariz=The Nose;El capote=The Overcoat
push|h|eu|Aleksandr Pushkin|Alexander Pushkin|ru|Pushkin|Eugenio Oneguin=Eugene Onegin;La hija del capitán=The Captain's Daughter;Borís Godunov=Boris Godunov
remar|h|eu|Erich Maria Remarque||de|Remarque|Sin novedad en el frente=All Quiet on the Western Front;Arco de Triunfo=Arch of Triumph
calv|h|eu|Italo Calvino||it|Calvino|Las ciudades invisibles=Invisible Cities;El barón rampante=The Baron in the Trees;Si una noche de invierno un viajero=If on a Winter's Night a Traveler
home|e|an|Homero|Homer|Antigua Grecia/Ancient Greece||La Odisea=The Odyssey;La Ilíada=The Iliad
plat|m|an|Platón|Plato|Antigua Grecia/Ancient Greece||La República=The Republic;El banquete=The Symposium;Apología de Sócrates=Apology of Socrates
virg|m|an|Virgilio|Virgil|Antigua Roma/Ancient Rome||La Eneida=The Aeneid;Las Geórgicas=The Georgics;Las Bucólicas=The Eclogues
sof|m|an|Sófocles|Sophocles|Antigua Grecia/Ancient Greece||Edipo rey=Oedipus Rex;Antígona=Antigone;Áyax=Ajax
euri|m|an|Eurípides|Euripides|Antigua Grecia/Ancient Greece||Medea;Las bacantes=The Bacchae;Las troyanas=The Trojan Women
esq|h|an|Esquilo|Aeschylus|Antigua Grecia/Ancient Greece||La Orestíada=The Oresteia;Prometeo encadenado=Prometheus Bound;Los persas=The Persians
arist|h|an|Aristófanes|Aristophanes|Antigua Grecia/Ancient Greece||Las nubes=The Clouds;Lisístrata=Lysistrata;Las ranas=The Frogs
`;

// Los nombres de país para la primera pista salen de countries.js (en el navegador ya está cargado).
const LIT_COUNTRIES = typeof COUNTRIES !== "undefined" ? COUNTRIES : require("./countries.js").COUNTRIES;

const LITERATURE = RAW_LITERATURE.trim().split("\n").map((line) => {
  const [code, tier, group, es, en, country, alt, works] = line.split("|");
  const place = country.includes("/")
    ? { es: country.split("/")[0], en: country.split("/")[1] }
    : LIT_COUNTRIES.find((c) => c.code === country).name;
  return {
    code,
    tier: { e: "easy", m: "medium", h: "hard" }[tier],
    continent: group,
    name: { es, en: en || es },
    // clues[i] es lo que se muestra; la pista "otra obra" usa la siguiente de la lista.
    clues: works.split(";").map((w) => {
      const [workEs, workEn] = w.split("=");
      return { es: workEs, en: workEn || workEs };
    }),
    hint1: place,
    alt: alt ? alt.split(",") : [],
  };
});

if (typeof module !== "undefined") module.exports = { LITERATURE };
