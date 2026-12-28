// Música internacional: se muestra el título de una canción y hay que adivinar de quién es.
// Cada artista tiene varias canciones: en cada aparición se muestra una distinta y otra sirve de pista.
// Los artistas mexicanos van aparte, en js/musicmx.js.
// Una línea por artista:
// código|nivel|grupo|nombre|país|alternativos|canción;canción;canción
// - nivel: e = easy, m = medium, h = hard
// - grupo: rk = rock, pp = pop, ur = hip hop, R&B y soul, la = latina y en español
// - país: código de país de countries.js, o un texto "español/inglés" si hace falta otra cosa
// - alternativos: otras formas aceptadas al escribir, separadas por comas
// - canciones: separadas por ";". El título se muestra igual en los dos idiomas.
// - cada título debe apuntar a un solo artista de la lista (cuidado con versiones y duetos)
const RAW_MUSIC = `
beatles|e|rk|The Beatles|gb|Beatles,Los Beatles|Hey Jude;Let It Be;Yesterday;Come Together
queen|e|rk|Queen|gb||Bohemian Rhapsody;We Will Rock You;Don't Stop Me Now
stones|e|rk|The Rolling Stones|gb|Rolling Stones,Los Rolling Stones,Stones|(I Can't Get No) Satisfaction;Paint It Black;Start Me Up
elvis|e|rk|Elvis Presley|us|Elvis,Presley|Jailhouse Rock;Hound Dog;Suspicious Minds
nirvana|e|rk|Nirvana|us||Smells Like Teen Spirit;Come as You Are;Lithium
acdc|e|rk|AC/DC|au|ACDC,AC DC|Highway to Hell;Back in Black;Thunderstruck
guns|e|rk|Guns N' Roses|us|Guns N Roses,Guns and Roses,GNR,Guns|Sweet Child o' Mine;November Rain;Welcome to the Jungle
coldplay|e|rk|Coldplay|gb||Yellow;Viva la Vida;Fix You
floyd|m|rk|Pink Floyd|gb|Floyd|Another Brick in the Wall;Wish You Were Here;Comfortably Numb
zeppelin|m|rk|Led Zeppelin|gb|Zeppelin,Led Zep|Stairway to Heaven;Whole Lotta Love;Kashmir
u2|m|rk|U2|ie||With or Without You;Sunday Bloody Sunday;Beautiful Day
metallica|m|rk|Metallica|us||Enter Sandman;Nothing Else Matters;Master of Puppets
bowie|m|rk|David Bowie|gb|Bowie|Space Oddity;Heroes;Life on Mars?
eagles|m|rk|Eagles|us|The Eagles|Hotel California;Take It Easy;Life in the Fast Lane
rhcp|m|rk|Red Hot Chili Peppers|us|RHCP,Red Hot,Chili Peppers,Los Red Hot|Californication;Under the Bridge;Can't Stop
linkin|m|rk|Linkin Park|us|Linkin|In the End;Numb;Crawling
oasis|m|rk|Oasis|gb||Wonderwall;Don't Look Back in Anger;Champagne Supernova
greenday|m|rk|Green Day|us||Basket Case;American Idiot;Boulevard of Broken Dreams
bonjovi|m|rk|Bon Jovi|us||Livin' on a Prayer;It's My Life;Always
dylan|h|rk|Bob Dylan|us|Dylan|Like a Rolling Stone;Blowin' in the Wind;The Times They Are a-Changin'
doors|h|rk|The Doors|us|Doors|Light My Fire;Riders on the Storm;Break On Through
radiohead|h|rk|Radiohead|gb||Creep;Karma Police;Paranoid Android
hendrix|h|rk|Jimi Hendrix|us|Hendrix|Purple Haze;Little Wing;Voodoo Child (Slight Return)
clash|h|rk|The Clash|gb|Clash|London Calling;Should I Stay or Should I Go;Rock the Casbah
ccr|h|rk|Creedence Clearwater Revival|us|Creedence,CCR|Have You Ever Seen the Rain;Bad Moon Rising;Fortunate Son
police|h|rk|The Police|gb|Police|Every Breath You Take;Roxanne;Message in a Bottle
cure|h|rk|The Cure|gb|Cure|Friday I'm in Love;Boys Don't Cry;Lovesong
bruce|h|rk|Bruce Springsteen|us|Springsteen|Born to Run;Born in the U.S.A.;Dancing in the Dark
aerosmith|h|rk|Aerosmith|us||Dream On;I Don't Want to Miss a Thing;Walk This Way
mj|e|pp|Michael Jackson|us|Jackson|Thriller;Billie Jean;Beat It
madonna|e|pp|Madonna|us||Like a Virgin;Vogue;Material Girl
swift|e|pp|Taylor Swift|us|Swift|Shake It Off;Love Story;Anti-Hero
adele|e|pp|Adele|gb||Rolling in the Deep;Someone Like You;Hello
gaga|e|pp|Lady Gaga|us|Gaga|Bad Romance;Poker Face;Just Dance
abba|e|pp|ABBA|se||Dancing Queen;Mamma Mia;Waterloo
britney|e|pp|Britney Spears|us|Britney,Spears|...Baby One More Time;Toxic;Oops!... I Did It Again
sheeran|e|pp|Ed Sheeran|gb|Sheeran|Shape of You;Perfect;Thinking Out Loud
bruno|e|pp|Bruno Mars|us|Bruno|Just the Way You Are;Grenade;Locked Out of Heaven
elton|m|pp|Elton John|gb|Elton|Rocket Man;Your Song;Tiny Dancer
beegees|m|pp|Bee Gees|Reino Unido y Australia/United Kingdom and Australia|The Bee Gees,Los Bee Gees|Stayin' Alive;How Deep Is Your Love;Night Fever
billie|m|pp|Billie Eilish|us|Eilish|Bad Guy;Ocean Eyes;Birds of a Feather
dua|m|pp|Dua Lipa|gb||Levitating;Don't Start Now;New Rules
katy|m|pp|Katy Perry|us||Firework;Roar;California Gurls
weeknd|m|pp|The Weeknd|ca|Weeknd|Blinding Lights;Starboy;Save Your Tears
bieber|m|pp|Justin Bieber|ca|Bieber|Baby;Love Yourself;Peaches
harry|m|pp|Harry Styles|gb|Styles|As It Was;Watermelon Sugar;Adore You
celine|m|pp|Céline Dion|ca|Dion|My Heart Will Go On;Because You Loved Me;It's All Coming Back to Me Now
bts|m|pp|BTS|kr||Dynamite;Butter;Boy with Luv
sinatra|m|pp|Frank Sinatra|us|Sinatra|My Way;Fly Me to the Moon;Strangers in the Night
jlo|m|pp|Jennifer Lopez|us|JLo,J Lo,Lopez|On the Floor;Jenny from the Block;Let's Get Loud
gmichael|h|pp|George Michael|gb||Careless Whisper;Faith;Freedom! '90
cyndi|h|pp|Cyndi Lauper|us|Lauper|Girls Just Want to Have Fun;Time After Time;True Colors
aha|h|pp|a-ha|no|aha,a ha|Take On Me;The Sun Always Shines on T.V.
depeche|h|pp|Depeche Mode|gb|Depeche|Enjoy the Silence;Personal Jesus;Just Can't Get Enough
daft|h|pp|Daft Punk|fr||One More Time;Get Lucky;Harder, Better, Faster, Stronger
olivia|h|pp|Olivia Rodrigo|us|Rodrigo|Drivers License;Good 4 U;Vampire
eminem|e|ur|Eminem|us||Lose Yourself;The Real Slim Shady;Without Me
beyonce|e|ur|Beyoncé|us||Single Ladies (Put a Ring on It);Halo;Crazy in Love
rihanna|e|ur|Rihanna|bb||Umbrella;Diamonds;We Found Love
marley|e|ur|Bob Marley|jm|Marley,Bob Marley and the Wailers,Bob Marley & The Wailers|No Woman, No Cry;Three Little Birds;Redemption Song
whitney|m|ur|Whitney Houston|us|Whitney,Houston|I Will Always Love You;I Wanna Dance with Somebody;Greatest Love of All
stevie|m|ur|Stevie Wonder|us|Stevie|Superstition;I Just Called to Say I Love You;Isn't She Lovely
prince|m|ur|Prince|us||Purple Rain;Kiss;When Doves Cry
drake|m|ur|Drake|ca||Hotline Bling;God's Plan;One Dance
amy|m|ur|Amy Winehouse|gb|Winehouse|Rehab;Back to Black;You Know I'm No Good
aretha|h|ur|Aretha Franklin|us|Aretha|Respect;Think;(You Make Me Feel Like) A Natural Woman
kendrick|h|ur|Kendrick Lamar|us|Kendrick,Lamar|HUMBLE.;Alright;Not Like Us
tupac|h|ur|2Pac|us|Tupac,Tupac Shakur|California Love;Dear Mama;Keep Ya Head Up
kanye|h|ur|Kanye West|us|Kanye,Ye|Gold Digger;Jesus Walks;Flashing Lights
marvin|h|ur|Marvin Gaye|us|Gaye|What's Going On;Sexual Healing;Let's Get It On
raych|h|ur|Ray Charles|us||Hit the Road Jack;Georgia on My Mind;What'd I Say
alicia|h|ur|Alicia Keys|us||Fallin';No One;If I Ain't Got You
shakira|e|la|Shakira|co||Hips Don't Lie;Waka Waka (Esto es África);Antología
badbunny|e|la|Bad Bunny|Puerto Rico/Puerto Rico|El Conejo Malo|Tití me preguntó;Callaíta;Yo perreo sola
daddy|e|la|Daddy Yankee|Puerto Rico/Puerto Rico||Gasolina;Lo que pasó, pasó;Con calma
ricky|e|la|Ricky Martin|Puerto Rico/Puerto Rico||Livin' la Vida Loca;La copa de la vida;María
juanes|m|la|Juanes|co||La camisa negra;A Dios le pido;Me enamora
fonsi|m|la|Luis Fonsi|Puerto Rico/Puerto Rico|Fonsi|Imagíname sin ti;No me doy por vencido;Échame la culpa
soda|m|la|Soda Stereo|ar|Soda|De música ligera;Persiana americana;Cuando pase el temblor
celia|m|la|Celia Cruz|cu|Celia|La vida es un carnaval;La negra tiene tumbao;Quimbara
marc|m|la|Marc Anthony|us||Vivir mi vida;Valió la pena;Y hubo alguien
juanlu|m|la|Juan Luis Guerra|do|Guerra|Ojalá que llueva café;Burbujas de amor;La bilirrubina
vives|m|la|Carlos Vives|co|Vives|La gota fría;Fruta fresca;Volví a nacer
balvin|m|la|J Balvin|co|Balvin|Ginza;Ay vamos;Rojo
karolg|m|la|Karol G|co||Provenza;Bichota;Si antes te hubiera conocido
rosalia|m|la|Rosalía|es||Malamente;Despechá;Saoko
enrique|m|la|Enrique Iglesias|es||Bailando;Experiencia religiosa;Súbeme la radio
mecano|m|la|Mecano|es||Hijo de la Luna;Me colé en una fiesta;Mujer contra mujer
aventura|m|la|Aventura|us||Obsesión;Dile al amor;Un beso
cerati|h|la|Gustavo Cerati|ar|Cerati|Crimen;Puente;Cactus
blades|h|la|Rubén Blades|pa|Blades|Pedro Navaja;Plástico;Decisiones
lavoe|h|la|Héctor Lavoe|Puerto Rico/Puerto Rico|Lavoe|Mi gente;Periódico de ayer;Aguanile
julio|h|la|Julio Iglesias|es||Me olvidé de vivir;La vida sigue igual;Hey!
sabina|h|la|Joaquín Sabina|es|Sabina|19 días y 500 noches;Y nos dieron las diez;Contigo
serrat|h|la|Joan Manuel Serrat|es|Serrat|Mediterráneo;Penélope;Cantares
heroes|h|la|Héroes del Silencio|es|Héroes|Entre dos tierras;Maldito duende;La chispa adecuada
charly|h|la|Charly García|ar|Charly|Demoliendo hoteles;Nos siguen pegando abajo;Los dinosaurios
fito|h|la|Fito Páez|ar|Páez,Fito|Mariposa tecknicolor;El amor después del amor;11 y 6
silvio|h|la|Silvio Rodríguez|cu|Silvio|Ojalá;Unicornio;La maza
calle13|h|la|Calle 13|Puerto Rico/Puerto Rico||Latinoamérica;Atrévete-te-te;Muerte en Hawaii
estefan|h|la|Gloria Estefan|Cuba y Estados Unidos/Cuba and the United States|Estefan|Conga;Mi tierra;Con los años que me quedan
`;

// Los nombres de país para la primera pista salen de countries.js (en el navegador ya está cargado).
const MUSIC_COUNTRIES = typeof COUNTRIES !== "undefined" ? COUNTRIES : require("./countries.js").COUNTRIES;

const MUSIC = RAW_MUSIC.trim().split("\n").map((line) => {
  const [code, tier, group, name, country, alt, songs] = line.split("|");
  const place = country.includes("/")
    ? { es: country.split("/")[0], en: country.split("/")[1] }
    : MUSIC_COUNTRIES.find((c) => c.code === country).name;
  return {
    code,
    tier: { e: "easy", m: "medium", h: "hard" }[tier],
    continent: group,
    name: { es: name, en: name },
    // clues[i] es lo que se muestra; la pista "otra canción" usa la siguiente de la lista.
    clues: songs.split(";").map((s) => ({ es: s, en: s })),
    hint1: place,
    alt: alt ? alt.split(",") : [],
  };
});

if (typeof module !== "undefined") module.exports = { MUSIC };
