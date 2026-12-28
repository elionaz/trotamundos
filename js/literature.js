// Literatura: se muestra el título de una obra y hay que adivinar quién la escribió.
// Una línea por autor:
// código|nivel|grupo|autor es|autor en|obra es|obra en|otra obra es|otra obra en|país|alternativos
// - nivel: e = easy, m = medium, h = hard
// - grupo: la = Latinoamérica, es = España, en = lengua inglesa, eu = Europa continental, an = Antigüedad
// - país: código de país de countries.js, o un texto "español/inglés" si no es un país actual
// - los campos en inglés vacíos = igual que en español
// - alternativos: otras formas aceptadas al escribir (normalmente solo el apellido)
const RAW_LITERATURE = `
ggm|e|la|Gabriel García Márquez||Cien años de soledad|One Hundred Years of Solitude|El amor en los tiempos del cólera|Love in the Time of Cholera|co|García Márquez,Gabo
cerv|e|es|Miguel de Cervantes||Don Quijote de la Mancha|Don Quixote|Novelas ejemplares|Exemplary Novels|es|Cervantes
shak|e|en|William Shakespeare||Romeo y Julieta|Romeo and Juliet|Hamlet||gb|Shakespeare
home|e|an|Homero|Homer|La Odisea|The Odyssey|La Ilíada|The Iliad|Antigua Grecia/Ancient Greece
dant|e|eu|Dante Alighieri||La Divina Comedia|The Divine Comedy|Vida nueva|La Vita Nuova|it|Dante
orw|e|en|George Orwell||1984||Rebelión en la granja|Animal Farm|gb|Orwell
saint|e|eu|Antoine de Saint-Exupéry||El principito|The Little Prince|Vuelo nocturno|Night Flight|fr|Saint-Exupéry
rowl|e|en|J. K. Rowling||Harry Potter y la piedra filosofal|Harry Potter and the Philosopher's Stone|Una vacante imprevista|The Casual Vacancy|gb|Rowling
tolk|e|en|J. R. R. Tolkien||El Señor de los Anillos|The Lord of the Rings|El hobbit|The Hobbit|gb|Tolkien
rulfo|e|la|Juan Rulfo||Pedro Páramo||El llano en llamas|The Burning Plain|mx|Rulfo
neru|e|la|Pablo Neruda||Veinte poemas de amor y una canción desesperada|Twenty Love Poems and a Song of Despair|Canto general||cl|Neruda
kafka|e|eu|Franz Kafka||La metamorfosis|The Metamorphosis|El proceso|The Trial|cz|Kafka
dost|e|eu|Fiódor Dostoievski|Fyodor Dostoevsky|Crimen y castigo|Crime and Punishment|Los hermanos Karamázov|The Brothers Karamazov|ru|Dostoievski,Dostoyevski,Dostoevsky,Dostoyevsky
tols|e|eu|León Tolstói|Leo Tolstoy|Guerra y paz|War and Peace|Ana Karenina|Anna Karenina|ru|Tolstói,Tolstoy,Lev Tolstói
hugo|e|eu|Victor Hugo||Los miserables|Les Misérables|Nuestra Señora de París|The Hunchback of Notre-Dame|fr|Hugo
aust|e|en|Jane Austen||Orgullo y prejuicio|Pride and Prejudice|Emma||gb|Austen
dick|e|en|Charles Dickens||Oliver Twist||Cuento de Navidad|A Christmas Carol|gb|Dickens
twain|e|en|Mark Twain||Las aventuras de Tom Sawyer|The Adventures of Tom Sawyer|Las aventuras de Huckleberry Finn|Adventures of Huckleberry Finn|us|Twain
hem|e|en|Ernest Hemingway||El viejo y el mar|The Old Man and the Sea|Por quién doblan las campanas|For Whom the Bell Tolls|us|Hemingway
borg|e|la|Jorge Luis Borges||Ficciones||El Aleph|The Aleph|ar|Borges
paz|m|la|Octavio Paz||El laberinto de la soledad|The Labyrinth of Solitude|Piedra de sol|Sunstone|mx|Paz
vll|m|la|Mario Vargas Llosa||La ciudad y los perros|The Time of the Hero|La fiesta del Chivo|The Feast of the Goat|pe|Vargas Llosa
cort|m|la|Julio Cortázar||Rayuela|Hopscotch|Historias de cronopios y de famas|Cronopios and Famas|ar|Cortázar
alle|m|la|Isabel Allende||La casa de los espíritus|The House of the Spirits|Eva Luna||cl|Allende
lorca|m|es|Federico García Lorca||La casa de Bernarda Alba|The House of Bernarda Alba|Bodas de sangre|Blood Wedding|es|García Lorca,Lorca
lope|m|es|Lope de Vega||Fuenteovejuna||El perro del hortelano|The Dog in the Manger|es|Lope
queve|m|es|Francisco de Quevedo||La vida del Buscón|The Swindler|Los sueños|Dreams|es|Quevedo
becq|m|es|Gustavo Adolfo Bécquer||Rimas y leyendas|Rhymes and Legends|Cartas desde mi celda|Letters from My Cell|es|Bécquer
wilde|m|en|Oscar Wilde||El retrato de Dorian Gray|The Picture of Dorian Gray|La importancia de llamarse Ernesto|The Importance of Being Earnest|ie|Wilde
poe|m|en|Edgar Allan Poe||El cuervo|The Raven|El gato negro|The Black Cat|us|Poe
shel|m|en|Mary Shelley||Frankenstein||El último hombre|The Last Man|gb|Shelley
stok|m|en|Bram Stoker||Drácula|Dracula|La guarida del gusano blanco|The Lair of the White Worm|ie|Stoker
verne|m|eu|Julio Verne|Jules Verne|Veinte mil leguas de viaje submarino|Twenty Thousand Leagues Under the Seas|La vuelta al mundo en ochenta días|Around the World in Eighty Days|fr|Verne
dumas|m|eu|Alexandre Dumas||Los tres mosqueteros|The Three Musketeers|El conde de Montecristo|The Count of Monte Cristo|fr|Dumas,Alejandro Dumas
goet|m|eu|Johann Wolfgang von Goethe||Fausto|Faust|Las penas del joven Werther|The Sorrows of Young Werther|de|Goethe
virg|m|an|Virgilio|Virgil|La Eneida|The Aeneid|Las Geórgicas|The Georgics|Antigua Roma/Ancient Rome
sof|m|an|Sófocles|Sophocles|Edipo rey|Oedipus Rex|Antígona|Antigone|Antigua Grecia/Ancient Greece
fitz|m|en|F. Scott Fitzgerald||El gran Gatsby|The Great Gatsby|Suave es la noche|Tender Is the Night|us|Fitzgerald,Scott Fitzgerald
melv|m|en|Herman Melville||Moby Dick|Moby-Dick|Bartleby, el escribiente|Bartleby, the Scrivener|us|Melville
sara|m|eu|José Saramago||Ensayo sobre la ceguera|Blindness|El Evangelio según Jesucristo|The Gospel According to Jesus Christ|pt|Saramago
sor|h|la|Sor Juana Inés de la Cruz||Primero sueño|First Dream|Respuesta a Sor Filotea de la Cruz|Reply to Sister Philothea|mx|Sor Juana,Juana Inés de la Cruz
fuen|h|la|Carlos Fuentes||La muerte de Artemio Cruz|The Death of Artemio Cruz|Aura||mx|Fuentes
bola|h|la|Roberto Bolaño||Los detectives salvajes|The Savage Detectives|2666||cl|Bolaño
carp|h|la|Alejo Carpentier||El reino de este mundo|The Kingdom of This World|Los pasos perdidos|The Lost Steps|cu|Carpentier
calder|h|es|Pedro Calderón de la Barca||La vida es sueño|Life Is a Dream|El alcalde de Zalamea|The Mayor of Zalamea|es|Calderón de la Barca,Calderón
unam|h|es|Miguel de Unamuno||Niebla|Mist|San Manuel Bueno, mártir|Saint Manuel the Good, Martyr|es|Unamuno
gald|h|es|Benito Pérez Galdós||Fortunata y Jacinta|Fortunata and Jacinta|Episodios nacionales|National Episodes|es|Pérez Galdós,Galdós
mach|h|es|Antonio Machado||Campos de Castilla|Fields of Castile|Soledades|Solitudes|es|Machado
joyce|h|en|James Joyce||Ulises|Ulysses|Dublineses|Dubliners|ie|Joyce
woolf|h|en|Virginia Woolf||La señora Dalloway|Mrs Dalloway|Al faro|To the Lighthouse|gb|Woolf
faulk|h|en|William Faulkner||El ruido y la furia|The Sound and the Fury|Mientras agonizo|As I Lay Dying|us|Faulkner
bront|h|en|Charlotte Brontë||Jane Eyre||Villette||gb|Brontë
flaub|h|eu|Gustave Flaubert||Madame Bovary||La educación sentimental|Sentimental Education|fr|Flaubert
proust|h|eu|Marcel Proust||En busca del tiempo perdido|In Search of Lost Time|Los placeres y los días|Pleasures and Days|fr|Proust
camus|h|eu|Albert Camus||El extranjero|The Stranger|La peste|The Plague|fr|Camus
mann|h|eu|Thomas Mann||La montaña mágica|The Magic Mountain|La muerte en Venecia|Death in Venice|de|Mann
chej|h|eu|Antón Chéjov|Anton Chekhov|El jardín de los cerezos|The Cherry Orchard|La gaviota|The Seagull|ru|Chéjov,Chekhov
bocc|h|eu|Giovanni Boccaccio||El Decamerón|The Decameron|Elegía de Madonna Fiammetta|The Elegy of Lady Fiammetta|it|Boccaccio
ovid|h|an|Ovidio|Ovid|Las metamorfosis|Metamorphoses|El arte de amar|The Art of Love|Antigua Roma/Ancient Rome
esq|h|an|Esquilo|Aeschylus|La Orestíada|The Oresteia|Prometeo encadenado|Prometheus Bound|Antigua Grecia/Ancient Greece
`;

// Los nombres de país para la primera pista salen de countries.js (en el navegador ya está cargado).
const LIT_COUNTRIES = typeof COUNTRIES !== "undefined" ? COUNTRIES : require("./countries.js").COUNTRIES;

const LITERATURE = RAW_LITERATURE.trim().split("\n").map((line) => {
  const [code, tier, group, es, en, workEs, workEn, otherEs, otherEn, country, alt] = line.split("|");
  const place = country.includes("/")
    ? { es: country.split("/")[0], en: country.split("/")[1] }
    : LIT_COUNTRIES.find((c) => c.code === country).name;
  return {
    code,
    tier: { e: "easy", m: "medium", h: "hard" }[tier],
    continent: group,
    name: { es, en: en || es },
    clue: { es: workEs, en: workEn || workEs },
    hint1: place,
    capital: { es: otherEs, en: otherEn || otherEs },
    alt: alt ? alt.split(",") : [],
  };
});

if (typeof module !== "undefined") module.exports = { LITERATURE };
