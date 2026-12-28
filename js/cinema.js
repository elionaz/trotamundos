// Cine: se muestra el título de una película y hay que adivinar quién la dirigió.
// Cada director tiene varias películas: en cada aparición se muestra una distinta y otra sirve de pista.
// Una línea por director:
// código|nivel|grupo|nombre es|nombre en|país|alternativos|película;película;película
// - nivel: e = easy, m = medium, h = hard
// - grupo: hc = clásicos de Hollywood, us = Hollywood contemporáneo, eu = Europa,
//   la = Latinoamérica y España, as = Asia
// - nombre en vacío = igual que en español
// - país: código de país de countries.js, o un texto "español/inglés" si hace falta otra cosa
// - alternativos: otras formas aceptadas al escribir (normalmente solo el apellido), separadas por comas
// - películas: separadas por ";". Cada una es "título es=título en", o solo el título si es igual en ambos
// - cada título debe apuntar a un solo director de la lista
const RAW_CINEMA = `
spiel|e|us|Steven Spielberg||us|Spielberg|Tiburón=Jaws;E.T. el extraterrestre=E.T. the Extra-Terrestrial;Jurassic Park;La lista de Schindler=Schindler's List
lucas|e|us|George Lucas||us|Lucas|La guerra de las galaxias (1977)=Star Wars (1977);American Graffiti;THX 1138
camer|e|us|James Cameron||ca|Cameron|Titanic;Avatar;Terminator=The Terminator
nolan|e|us|Christopher Nolan||gb|Nolan|El origen=Inception;Interestelar=Interstellar;Oppenheimer
taran|e|us|Quentin Tarantino||us|Tarantino|Pulp Fiction;Kill Bill;Bastardos sin gloria=Inglourious Basterds
burton|e|us|Tim Burton||us|Burton|El joven manos de tijera=Edward Scissorhands;Beetlejuice;El gran pez=Big Fish
scors|e|us|Martin Scorsese||us|Scorsese|Taxi Driver;Buenos muchachos=Goodfellas;El lobo de Wall Street=The Wolf of Wall Street
copp|e|us|Francis Ford Coppola||us|Coppola,Francis Coppola|El padrino=The Godfather;Apocalipsis ahora=Apocalypse Now;La conversación=The Conversation
jackson|e|us|Peter Jackson||nz|Jackson|El Señor de los Anillos: La comunidad del anillo=The Lord of the Rings: The Fellowship of the Ring;King Kong (2005);Criaturas celestiales=Heavenly Creatures
rscott|e|us|Ridley Scott||gb|Scott|Gladiador=Gladiator;Alien: el octavo pasajero=Alien;Thelma y Louise=Thelma & Louise
zemeck|e|us|Robert Zemeckis||us|Zemeckis|Volver al futuro=Back to the Future;Forrest Gump;Náufrago=Cast Away
fincher|m|us|David Fincher||us|Fincher|El club de la pelea=Fight Club;Seven: los siete pecados capitales=Se7en;La red social=The Social Network
coen|m|us|Joel y Ethan Coen|Joel and Ethan Coen|us|Coen,Hermanos Coen,Los hermanos Coen,Coen brothers,The Coen brothers,Joel Coen,Ethan Coen|Fargo;El gran Lebowski=The Big Lebowski;Sin lugar para los débiles=No Country for Old Men
wesand|m|us|Wes Anderson||us||El gran hotel Budapest=The Grand Budapest Hotel;Los excéntricos Tenenbaum=The Royal Tenenbaums;Moonrise Kingdom
allen|m|us|Woody Allen||us|Allen|Annie Hall;Medianoche en París=Midnight in Paris;Manhattan
eastwood|e|us|Clint Eastwood||us|Eastwood|Los imperdonables=Unforgiven;Golpes del destino=Million Dollar Baby;Gran Torino
gerwig|e|us|Greta Gerwig||us|Gerwig|Barbie;Lady Bird;Mujercitas (2019)=Little Women (2019)
spike|m|us|Spike Lee||us||Haz lo correcto=Do the Right Thing;Malcolm X;El infiltrado del KKKlan=BlacKkKlansman
peele|m|us|Jordan Peele||us|Peele|¡Huye!=Get Out;Nosotros=Us;¡Nop!=Nope
chazelle|m|us|Damien Chazelle||us|Chazelle|La La Land;Whiplash;El primer hombre en la Luna=First Man
shyam|m|us|M. Night Shyamalan||India y Estados Unidos/India and the United States|Shyamalan,Night Shyamalan|Sexto sentido=The Sixth Sense;Señales=Signs;El protegido=Unbreakable
lasseter|e|us|John Lasseter||us|Lasseter|Toy Story;Cars;Bichos: una aventura en miniatura=A Bug's Life
villen|m|us|Denis Villeneuve||ca|Villeneuve|Duna (2021)=Dune (2021);La llegada=Arrival;Incendies
wach|e|us|Lana y Lilly Wachowski|Lana and Lilly Wachowski|us|Wachowski,Las Wachowski,Hermanas Wachowski,The Wachowskis,Wachowskis,Lana Wachowski,Lilly Wachowski|Matrix=The Matrix;El destino de Júpiter=Jupiter Ascending;Meteoro=Speed Racer
pta|h|us|Paul Thomas Anderson||us|PTA|Petróleo sangriento=There Will Be Blood;Magnolia;Boogie Nights
lynch|h|us|David Lynch||us|Lynch|Terciopelo azul=Blue Velvet;Mulholland Drive;El hombre elefante=The Elephant Man
scopp|h|us|Sofia Coppola||us||Perdidos en Tokio=Lost in Translation;Las vírgenes suicidas=The Virgin Suicides;María Antonieta=Marie Antoinette
bigelow|h|us|Kathryn Bigelow||us|Bigelow|Zona de miedo=The Hurt Locker;La noche más oscura=Zero Dark Thirty;Punto de quiebra=Point Break
depalma|h|us|Brian De Palma||us|De Palma|Caracortada=Scarface;Los intocables=The Untouchables;Carrie
aronof|h|us|Darren Aronofsky||us|Aronofsky|El cisne negro=Black Swan;Réquiem por un sueño=Requiem for a Dream;La ballena=The Whale
docter|h|us|Pete Docter||us|Docter|Up;Intensa-mente=Inside Out;Monsters, Inc.
demme|h|us|Jonathan Demme||us|Demme|El silencio de los inocentes=The Silence of the Lambs;Filadelfia=Philadelphia
darab|h|us|Frank Darabont||us|Darabont|Sueño de fuga=The Shawshank Redemption;Milagros inesperados=The Green Mile
hitch|e|hc|Alfred Hitchcock||gb|Hitchcock|Psicosis=Psycho;Los pájaros=The Birds;Vértigo=Vertigo;La ventana indiscreta=Rear Window
chaplin|e|hc|Charles Chaplin|Charlie Chaplin|gb|Chaplin,Charlie Chaplin,Charlot|Tiempos modernos=Modern Times;El gran dictador=The Great Dictator;Luces de la ciudad=City Lights
kubr|e|hc|Stanley Kubrick||us|Kubrick|2001: Odisea del espacio=2001: A Space Odyssey;El resplandor=The Shining;La naranja mecánica=A Clockwork Orange
welles|m|hc|Orson Welles||us|Welles|Ciudadano Kane=Citizen Kane;Sed de mal=Touch of Evil;La dama de Shanghái=The Lady from Shanghai
wilder|m|hc|Billy Wilder||Austria y Estados Unidos/Austria and the United States|Wilder|Una Eva y dos Adanes=Some Like It Hot;El apartamento=The Apartment;El ocaso de una vida=Sunset Boulevard
lean|m|hc|David Lean||gb|Lean|Lawrence de Arabia=Lawrence of Arabia;El puente sobre el río Kwai=The Bridge on the River Kwai;Doctor Zhivago
ford|h|hc|John Ford||us|Ford|La diligencia=Stagecoach;Las uvas de la ira=The Grapes of Wrath;El hombre quieto=The Quiet Man
capra|h|hc|Frank Capra||us|Capra|¡Qué bello es vivir!=It's a Wonderful Life;Caballero sin espada=Mr. Smith Goes to Washington;Sucedió una noche=It Happened One Night
curtiz|h|hc|Michael Curtiz||Hungría y Estados Unidos/Hungary and the United States|Curtiz|Casablanca;Alma en suplicio=Mildred Pierce
fleming|h|hc|Victor Fleming||us|Fleming|Lo que el viento se llevó=Gone with the Wind;El mago de Oz=The Wizard of Oz
wyler|h|hc|William Wyler||us|Wyler|Ben-Hur (1959);Vacaciones en Roma=Roman Holiday
huston|h|hc|John Huston||us|Huston|El halcón maltés=The Maltese Falcon;El tesoro de Sierra Madre=The Treasure of the Sierra Madre;La reina africana=The African Queen
keaton|h|hc|Buster Keaton||us|Keaton|Las siete ocasiones=Seven Chances;El moderno Sherlock Holmes=Sherlock Jr.
fellini|m|eu|Federico Fellini||it|Fellini|La dolce vita;Ocho y medio=8½;La strada;Amarcord
leone|e|eu|Sergio Leone||it|Leone|El bueno, el malo y el feo=The Good, the Bad and the Ugly;Érase una vez en América=Once Upon a Time in America;Por un puñado de dólares=A Fistful of Dollars
benigni|e|eu|Roberto Benigni||it|Benigni|La vida es bella=Life Is Beautiful;El tigre y la nieve=The Tiger and the Snow
tornat|m|eu|Giuseppe Tornatore||it|Tornatore|Cinema Paradiso;Malena=Malèna;La leyenda del pianista en el océano=The Legend of 1900
jeunet|m|eu|Jean-Pierre Jeunet||fr|Jeunet|Amélie;Micmacs;Largo domingo de noviazgo=A Very Long Engagement
besson|m|eu|Luc Besson||fr|Besson|El perfecto asesino=Léon: The Professional;El quinto elemento=The Fifth Element;Azul profundo=The Big Blue
boyle|m|eu|Danny Boyle||gb|Boyle|Trainspotting;Quisiera ser millonario=Slumdog Millionaire;127 horas=127 Hours
bergman|h|eu|Ingmar Bergman||se|Bergman|El séptimo sello=The Seventh Seal;Persona;Fresas salvajes=Wild Strawberries
truff|h|eu|François Truffaut||fr|Truffaut|Los 400 golpes=The 400 Blows;Jules y Jim=Jules and Jim;La noche americana=Day for Night
godard|h|eu|Jean-Luc Godard||Francia y Suiza/France and Switzerland|Godard|Sin aliento=Breathless;El desprecio=Contempt;Pierrot el loco=Pierrot le Fou
tarkov|h|eu|Andréi Tarkovski|Andrei Tarkovsky|ru|Tarkovski,Tarkovsky|Solaris (1972);Stalker;El espejo=Mirror
lang|h|eu|Fritz Lang||Austria y Alemania/Austria and Germany|Lang|Metrópolis=Metropolis;M, el vampiro de Düsseldorf=M (1931)
eisen|h|eu|Serguéi Eisenstein|Sergei Eisenstein|ru|Eisenstein|El acorazado Potemkin=Battleship Potemkin;Alejandro Nevski=Alexander Nevsky;Iván el Terrible=Ivan the Terrible
desica|h|eu|Vittorio De Sica||it|De Sica|Ladrón de bicicletas=Bicycle Thieves;Umberto D.;Milagro en Milán=Miracle in Milan
polan|h|eu|Roman Polanski||Polonia y Francia/Poland and France|Polanski|El pianista=The Pianist;Chinatown;El bebé de Rosemary=Rosemary's Baby
trier|h|eu|Lars von Trier||dk|von Trier,Trier|Bailando en la oscuridad=Dancer in the Dark;Dogville;Melancolía=Melancholia
haneke|h|eu|Michael Haneke||at|Haneke|La cinta blanca=The White Ribbon;Amour;Caché
herzog|h|eu|Werner Herzog||de|Herzog|Fitzcarraldo;Aguirre, la ira de Dios=Aguirre, the Wrath of God
wenders|h|eu|Wim Wenders||de|Wenders|Las alas del deseo=Wings of Desire;París, Texas=Paris, Texas;Perfect Days
lanth|h|eu|Yorgos Lanthimos||gr|Lanthimos|La favorita=The Favourite;Pobres criaturas=Poor Things;Langosta=The Lobster
deltoro|e|la|Guillermo del Toro||mx|del Toro|El laberinto del fauno=Pan's Labyrinth;La forma del agua=The Shape of Water;El espinazo del diablo=The Devil's Backbone
cuaron|e|la|Alfonso Cuarón||mx|Cuarón|Roma (2018);Gravedad=Gravity;Y tu mamá también
inarr|e|la|Alejandro González Iñárritu||mx|González Iñárritu,Iñárritu|Amores perros;Birdman;El renacido=The Revenant
almod|e|la|Pedro Almodóvar||es|Almodóvar|Todo sobre mi madre=All About My Mother;Volver;Hable con ella=Talk to Her
bunuel|m|la|Luis Buñuel||España y México/Spain and Mexico|Buñuel|Los olvidados=The Young and the Damned;Un perro andaluz=Un Chien Andalou;El ángel exterminador=The Exterminating Angel;Viridiana
amen|m|la|Alejandro Amenábar||es|Amenábar|Los otros=The Others;Mar adentro=The Sea Inside;Abre los ojos=Open Your Eyes
campa|m|la|Juan José Campanella||ar|Campanella|El secreto de sus ojos=The Secret in Their Eyes;El hijo de la novia=Son of the Bride;Metegol=Underdogs
arau|m|la|Alfonso Arau||mx|Arau|Como agua para chocolate=Like Water for Chocolate;Un paseo por las nubes=A Walk in the Clouds
estrada|m|la|Luis Estrada||mx|Estrada|La ley de Herodes=Herod's Law;El infierno=El Infierno;La dictadura perfecta=The Perfect Dictatorship
szifron|m|la|Damián Szifron||ar|Szifron|Relatos salvajes=Wild Tales;Tiempo de valientes=On Probation
bayona|m|la|J. A. Bayona||es|Bayona,Juan Antonio Bayona|La sociedad de la nieve=Society of the Snow;Lo imposible=The Impossible;El orfanato=The Orphanage
ismael|m|la|Ismael Rodríguez||mx|Rodríguez|Nosotros los pobres=We the Poor;Tizoc;Los tres García=The Three Garcias
meir|h|la|Fernando Meirelles||br|Meirelles|Ciudad de Dios=City of God;El jardinero fiel=The Constant Gardener;Los dos papas=The Two Popes
salles|h|la|Walter Salles||br|Salles|Estación Central=Central Station;Diarios de motocicleta=The Motorcycle Diaries;Aún estoy aquí=I'm Still Here
indio|h|la|Emilio Fernández||mx|Fernández,El Indio Fernández,Indio Fernández,Emilio El Indio Fernández|María Candelaria;Enamorada;La perla=The Pearl
ripst|h|la|Arturo Ripstein||mx|Ripstein|El castillo de la pureza=The Castle of Purity;Profundo carmesí=Deep Crimson;El lugar sin límites=The Place Without Limits
cazals|h|la|Felipe Cazals||mx|Cazals|Canoa;El apando;Las Poquianchis
larrain|h|la|Pablo Larraín||cl|Larraín|Jackie;Spencer;El conde=El Conde
erice|h|la|Víctor Erice||es|Erice|El espíritu de la colmena=The Spirit of the Beehive;El sur=El Sur;Cerrar los ojos=Close Your Eyes
gavald|h|la|Roberto Gavaldón||mx|Gavaldón|Macario;El gallo de oro=The Golden Cockerel
miyaz|e|as|Hayao Miyazaki||jp|Miyazaki|El viaje de Chihiro=Spirited Away;Mi vecino Totoro=My Neighbor Totoro;La princesa Mononoke=Princess Mononoke
kuros|m|as|Akira Kurosawa||jp|Kurosawa|Los siete samuráis=Seven Samurai;Rashomon;Ran
bong|m|as|Bong Joon-ho||kr|Bong,Bong Joon ho|Parásitos=Parasite;Memorias de un asesino=Memories of Murder;El huésped=The Host
anglee|m|as|Ang Lee||Taiwán/Taiwan||El tigre y el dragón=Crouching Tiger, Hidden Dragon;Secreto en la montaña=Brokeback Mountain;Una aventura extraordinaria=Life of Pi
shinkai|m|as|Makoto Shinkai||jp|Shinkai|Your Name;El tiempo contigo=Weathering with You;Suzume
wong|h|as|Wong Kar-wai||Hong Kong/Hong Kong|Wong,Wong Kar wai|Deseando amar=In the Mood for Love;Chungking Express;Happy Together
park|h|as|Park Chan-wook||kr|Park,Park Chan wook|Oldboy (2003);La doncella=The Handmaiden;La decisión de partir=Decision to Leave
zhang|h|as|Zhang Yimou||cn|Zhang,Yimou|Héroe=Hero;La casa de las dagas voladoras=House of Flying Daggers;La linterna roja=Raise the Red Lantern
ozu|h|as|Yasujiro Ozu||jp|Ozu|Cuentos de Tokio=Tokyo Story;Primavera tardía=Late Spring
koreeda|h|as|Hirokazu Kore-eda||jp|Kore-eda,Koreeda|Un asunto de familia=Shoplifters;De tal padre, tal hijo=Like Father, Like Son;Nadie sabe=Nobody Knows
ray|h|as|Satyajit Ray||in|Ray|Pather Panchali;El salón de música=The Music Room
takah|h|as|Isao Takahata||jp|Takahata|La tumba de las luciérnagas=Grave of the Fireflies;El cuento de la princesa Kaguya=The Tale of the Princess Kaguya
`;

// Los nombres de país para la primera pista salen de countries.js (en el navegador ya está cargado).
const CINEMA_COUNTRIES = typeof COUNTRIES !== "undefined" ? COUNTRIES : require("./countries.js").COUNTRIES;

const CINEMA = RAW_CINEMA.trim().split("\n").map((line) => {
  const [code, tier, group, es, en, country, alt, films] = line.split("|");
  const place = country.includes("/")
    ? { es: country.split("/")[0], en: country.split("/")[1] }
    : CINEMA_COUNTRIES.find((c) => c.code === country).name;
  return {
    code,
    tier: { e: "easy", m: "medium", h: "hard" }[tier],
    continent: group,
    name: { es, en: en || es },
    // clues[i] es lo que se muestra; la pista "otra película" usa la siguiente de la lista.
    clues: films.split(";").map((f) => {
      const [filmEs, filmEn] = f.split("=");
      return { es: filmEs, en: filmEn || filmEs };
    }),
    hint1: place,
    alt: alt ? alt.split(",") : [],
  };
});

if (typeof module !== "undefined") module.exports = { CINEMA };
