// Los 118 elementos de la tabla periódica, con la misma forma que los países de countries.js
// para que el quiz los trate igual (continent = categoría del elemento, capital = número atómico).
// Una línea por elemento: símbolo|nivel|categoría|nombre es|nombre en|número atómico|alternativos
// - nivel: e = easy, m = medium, h = hard
// - categoría: nm no metal, ng gas noble, ak alcalino, ae alcalinotérreo, ml metaloide,
//   ha halógeno, tm metal de transición, pt otros metales, la lantánido, ac actínido
const RAW_ELEMENTS = `
H|e|nm|Hidrógeno|Hydrogen|1
He|e|ng|Helio|Helium|2
Li|e|ak|Litio|Lithium|3
Be|m|ae|Berilio|Beryllium|4
B|m|ml|Boro|Boron|5
C|e|nm|Carbono|Carbon|6
N|e|nm|Nitrógeno|Nitrogen|7
O|e|nm|Oxígeno|Oxygen|8
F|e|ha|Flúor|Fluorine|9
Ne|e|ng|Neón|Neon|10
Na|e|ak|Sodio|Sodium|11
Mg|e|ae|Magnesio|Magnesium|12
Al|e|pt|Aluminio|Aluminium|13|Aluminum
Si|e|ml|Silicio|Silicon|14
P|e|nm|Fósforo|Phosphorus|15
S|e|nm|Azufre|Sulfur|16|Sulphur
Cl|e|ha|Cloro|Chlorine|17
Ar|e|ng|Argón|Argon|18
K|e|ak|Potasio|Potassium|19
Ca|e|ae|Calcio|Calcium|20
Sc|h|tm|Escandio|Scandium|21
Ti|e|tm|Titanio|Titanium|22
V|m|tm|Vanadio|Vanadium|23
Cr|m|tm|Cromo|Chromium|24
Mn|m|tm|Manganeso|Manganese|25
Fe|e|tm|Hierro|Iron|26
Co|m|tm|Cobalto|Cobalt|27
Ni|e|tm|Níquel|Nickel|28
Cu|e|tm|Cobre|Copper|29
Zn|e|tm|Zinc|Zinc|30|Cinc
Ga|m|pt|Galio|Gallium|31
Ge|m|ml|Germanio|Germanium|32
As|m|ml|Arsénico|Arsenic|33
Se|m|nm|Selenio|Selenium|34
Br|m|ha|Bromo|Bromine|35
Kr|m|ng|Kriptón|Krypton|36|Criptón
Rb|m|ak|Rubidio|Rubidium|37
Sr|m|ae|Estroncio|Strontium|38
Y|h|tm|Itrio|Yttrium|39
Zr|m|tm|Circonio|Zirconium|40|Zirconio
Nb|h|tm|Niobio|Niobium|41
Mo|m|tm|Molibdeno|Molybdenum|42
Tc|h|tm|Tecnecio|Technetium|43
Ru|h|tm|Rutenio|Ruthenium|44
Rh|h|tm|Rodio|Rhodium|45
Pd|m|tm|Paladio|Palladium|46
Ag|e|tm|Plata|Silver|47
Cd|m|tm|Cadmio|Cadmium|48
In|h|pt|Indio|Indium|49
Sn|m|pt|Estaño|Tin|50
Sb|m|ml|Antimonio|Antimony|51
Te|h|ml|Telurio|Tellurium|52|Teluro
I|e|ha|Yodo|Iodine|53|Iodo
Xe|m|ng|Xenón|Xenon|54
Cs|m|ak|Cesio|Caesium|55|Cesium
Ba|m|ae|Bario|Barium|56
La|h|la|Lantano|Lanthanum|57
Ce|h|la|Cerio|Cerium|58
Pr|h|la|Praseodimio|Praseodymium|59
Nd|h|la|Neodimio|Neodymium|60
Pm|h|la|Prometio|Promethium|61|Promecio
Sm|h|la|Samario|Samarium|62
Eu|h|la|Europio|Europium|63
Gd|h|la|Gadolinio|Gadolinium|64
Tb|h|la|Terbio|Terbium|65
Dy|h|la|Disprosio|Dysprosium|66
Ho|h|la|Holmio|Holmium|67
Er|h|la|Erbio|Erbium|68
Tm|h|la|Tulio|Thulium|69
Yb|h|la|Iterbio|Ytterbium|70
Lu|h|la|Lutecio|Lutetium|71
Hf|h|tm|Hafnio|Hafnium|72
Ta|h|tm|Tantalio|Tantalum|73|Tántalo
W|m|tm|Wolframio|Tungsten|74|Tungsteno,Wolfram,Volframio
Re|h|tm|Renio|Rhenium|75
Os|h|tm|Osmio|Osmium|76
Ir|h|tm|Iridio|Iridium|77
Pt|e|tm|Platino|Platinum|78
Au|e|tm|Oro|Gold|79
Hg|e|tm|Mercurio|Mercury|80
Tl|h|pt|Talio|Thallium|81
Pb|e|pt|Plomo|Lead|82
Bi|m|pt|Bismuto|Bismuth|83
Po|m|pt|Polonio|Polonium|84
At|h|ha|Astato|Astatine|85
Rn|m|ng|Radón|Radon|86
Fr|m|ak|Francio|Francium|87
Ra|m|ae|Radio|Radium|88
Ac|h|ac|Actinio|Actinium|89
Th|h|ac|Torio|Thorium|90
Pa|h|ac|Protactinio|Protactinium|91
U|e|ac|Uranio|Uranium|92
Np|h|ac|Neptunio|Neptunium|93
Pu|m|ac|Plutonio|Plutonium|94
Am|h|ac|Americio|Americium|95
Cm|h|ac|Curio|Curium|96
Bk|h|ac|Berkelio|Berkelium|97|Berquelio
Cf|h|ac|Californio|Californium|98
Es|h|ac|Einstenio|Einsteinium|99|Einsteinio
Fm|h|ac|Fermio|Fermium|100
Md|h|ac|Mendelevio|Mendelevium|101
No|h|ac|Nobelio|Nobelium|102
Lr|h|ac|Lawrencio|Lawrencium|103|Laurencio
Rf|h|tm|Rutherfordio|Rutherfordium|104
Db|h|tm|Dubnio|Dubnium|105
Sg|h|tm|Seaborgio|Seaborgium|106
Bh|h|tm|Bohrio|Bohrium|107
Hs|h|tm|Hasio|Hassium|108|Hassio
Mt|h|tm|Meitnerio|Meitnerium|109
Ds|h|tm|Darmstatio|Darmstadtium|110|Darmstadtio
Rg|h|tm|Roentgenio|Roentgenium|111
Cn|h|tm|Copernicio|Copernicium|112
Nh|h|pt|Nihonio|Nihonium|113
Fl|h|pt|Flerovio|Flerovium|114
Mc|h|pt|Moscovio|Moscovium|115
Lv|h|pt|Livermorio|Livermorium|116
Ts|h|ha|Teneso|Tennessine|117|Tenesino
Og|h|ng|Oganesón|Oganesson|118
`;

const ELEMENTS = RAW_ELEMENTS.trim().split("\n").map((line) => {
  const [symbol, tier, category, es, en, number, alt] = line.split("|");
  return {
    code: symbol.toLowerCase(),
    symbol,
    tier: { e: "easy", m: "medium", h: "hard" }[tier],
    continent: category,
    name: { es, en },
    capital: { es: number, en: number },
    alt: alt ? alt.split(",") : [],
  };
});

if (typeof module !== "undefined") module.exports = { ELEMENTS };
