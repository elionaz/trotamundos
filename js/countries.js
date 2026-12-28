// Datos de los 195 países (193 miembros de la ONU + Vaticano y Palestina).
// Una línea por país: código|nivel|continente|nombre es|nombre en|capital es|capital en|alternativos
// - nivel: e = easy, m = medium, h = hard
// - nombre/capital en inglés vacío = igual que en español
// - alternativos: otros nombres aceptados al escribir, separados por comas
const RAW_COUNTRIES = `
al|m|eu|Albania||Tirana|
ad|h|eu|Andorra||Andorra la Vieja|Andorra la Vella
at|e|eu|Austria||Viena|Vienna
by|m|eu|Bielorrusia|Belarus|Minsk|
be|e|eu|Bélgica|Belgium|Bruselas|Brussels
ba|m|eu|Bosnia y Herzegovina|Bosnia and Herzegovina|Sarajevo||Bosnia,Bosnia-Herzegovina
bg|m|eu|Bulgaria||Sofía|Sofia
hr|e|eu|Croacia|Croatia|Zagreb|
cy|m|eu|Chipre|Cyprus|Nicosia|
cz|e|eu|República Checa|Czech Republic|Praga|Prague|Chequia,Czechia
dk|e|eu|Dinamarca|Denmark|Copenhague|Copenhagen
ee|m|eu|Estonia||Tallin|Tallinn
fi|e|eu|Finlandia|Finland|Helsinki|
fr|e|eu|Francia|France|París|Paris
de|e|eu|Alemania|Germany|Berlín|Berlin
gr|e|eu|Grecia|Greece|Atenas|Athens
hu|m|eu|Hungría|Hungary|Budapest|
is|m|eu|Islandia|Iceland|Reikiavik|Reykjavik
ie|e|eu|Irlanda|Ireland|Dublín|Dublin
it|e|eu|Italia|Italy|Roma|Rome
lv|m|eu|Letonia|Latvia|Riga|
li|h|eu|Liechtenstein||Vaduz|
lt|m|eu|Lituania|Lithuania|Vilna|Vilnius
lu|m|eu|Luxemburgo|Luxembourg|Luxemburgo|Luxembourg
mt|h|eu|Malta||La Valeta|Valletta
md|h|eu|Moldavia|Moldova|Chisináu|Chișinău
mc|m|eu|Mónaco|Monaco|Mónaco|Monaco
me|h|eu|Montenegro||Podgorica|
nl|e|eu|Países Bajos|Netherlands|Ámsterdam|Amsterdam|Holanda,Holland,The Netherlands
mk|h|eu|Macedonia del Norte|North Macedonia|Skopie|Skopje|Macedonia
no|e|eu|Noruega|Norway|Oslo|
pl|e|eu|Polonia|Poland|Varsovia|Warsaw
pt|e|eu|Portugal||Lisboa|Lisbon
ro|m|eu|Rumanía|Romania|Bucarest|Bucharest
ru|e|eu|Rusia|Russia|Moscú|Moscow
sm|h|eu|San Marino||San Marino|
rs|m|eu|Serbia||Belgrado|Belgrade
sk|m|eu|Eslovaquia|Slovakia|Bratislava|
si|m|eu|Eslovenia|Slovenia|Liubliana|Ljubljana
es|e|eu|España|Spain|Madrid|
se|e|eu|Suecia|Sweden|Estocolmo|Stockholm
ch|e|eu|Suiza|Switzerland|Berna|Bern
ua|e|eu|Ucrania|Ukraine|Kiev|Kyiv
gb|e|eu|Reino Unido|United Kingdom|Londres|London|UK,Gran Bretaña,Great Britain
va|h|eu|Ciudad del Vaticano|Vatican City|Ciudad del Vaticano|Vatican City|Vaticano,Vatican,Santa Sede,Holy See
af|m|as|Afganistán|Afghanistan|Kabul|
am|m|as|Armenia||Ereván|Yerevan
az|m|as|Azerbaiyán|Azerbaijan|Bakú|Baku
bh|h|as|Baréin|Bahrain|Manama||Bahrein
bd|m|as|Bangladés|Bangladesh|Daca|Dhaka
bt|h|as|Bután|Bhutan|Timbu|Thimphu
bn|h|as|Brunéi|Brunei|Bandar Seri Begawan|
kh|m|as|Camboya|Cambodia|Nom Pen|Phnom Penh
cn|e|as|China||Pekín|Beijing
ge|m|as|Georgia||Tiflis|Tbilisi
in|e|as|India||Nueva Delhi|New Delhi
id|e|as|Indonesia||Yakarta|Jakarta
ir|m|as|Irán|Iran|Teherán|Tehran
iq|m|as|Irak|Iraq|Bagdad|Baghdad
il|e|as|Israel||Jerusalén|Jerusalem
jp|e|as|Japón|Japan|Tokio|Tokyo
jo|m|as|Jordania|Jordan|Amán|Amman
kz|m|as|Kazajistán|Kazakhstan|Astaná|Astana|Kazajstán
kw|h|as|Kuwait||Ciudad de Kuwait|Kuwait City
kg|h|as|Kirguistán|Kyrgyzstan|Biskek|Bishkek
la|h|as|Laos||Vientián|Vientiane
lb|m|as|Líbano|Lebanon|Beirut|
my|m|as|Malasia|Malaysia|Kuala Lumpur|
mv|h|as|Maldivas|Maldives|Malé|
mn|m|as|Mongolia||Ulán Bator|Ulaanbaatar
mm|h|as|Myanmar||Naipyidó|Naypyidaw|Birmania,Burma
np|e|as|Nepal||Katmandú|Kathmandu
kp|m|as|Corea del Norte|North Korea|Pionyang|Pyongyang
om|h|as|Omán|Oman|Mascate|Muscat
pk|e|as|Pakistán|Pakistan|Islamabad|
ps|m|as|Palestina|Palestine|Ramala|Ramallah
ph|e|as|Filipinas|Philippines|Manila||The Philippines
qa|m|as|Catar|Qatar|Doha|
sa|e|as|Arabia Saudita|Saudi Arabia|Riad|Riyadh|Arabia Saudí
sg|m|as|Singapur|Singapore|Singapur|Singapore
kr|e|as|Corea del Sur|South Korea|Seúl|Seoul
lk|m|as|Sri Lanka||Sri Jayawardenapura Kotte|
sy|m|as|Siria|Syria|Damasco|Damascus
tj|h|as|Tayikistán|Tajikistan|Dusambé|Dushanbe
th|e|as|Tailandia|Thailand|Bangkok|
tl|h|as|Timor Oriental|Timor-Leste|Dili||East Timor
tr|e|as|Turquía|Turkey|Ankara||Türkiye
tm|h|as|Turkmenistán|Turkmenistan|Asjabad|Ashgabat
ae|m|as|Emiratos Árabes Unidos|United Arab Emirates|Abu Dabi|Abu Dhabi|EAU,UAE,Emiratos
uz|h|as|Uzbekistán|Uzbekistan|Taskent|Tashkent
vn|e|as|Vietnam||Hanói|Hanoi
ye|h|as|Yemen||Saná|Sanaa
dz|m|af|Argelia|Algeria|Argel|Algiers
ao|m|af|Angola||Luanda|
bj|h|af|Benín|Benin|Porto Novo|Porto-Novo
bw|h|af|Botsuana|Botswana|Gaborone|
bf|h|af|Burkina Faso||Uagadugú|Ouagadougou
bi|h|af|Burundi||Gitega|
cv|h|af|Cabo Verde|Cape Verde|Praia|
cm|m|af|Camerún|Cameroon|Yaundé|Yaoundé
cf|h|af|República Centroafricana|Central African Republic|Bangui|
td|h|af|Chad||Yamena|N'Djamena
km|h|af|Comoras|Comoros|Moroni|
cg|h|af|República del Congo|Republic of the Congo|Brazzaville||Congo,Congo-Brazzaville
cd|m|af|República Democrática del Congo|Democratic Republic of the Congo|Kinsasa|Kinshasa|RDC,DRC,RD Congo,DR Congo,Congo-Kinshasa
ci|m|af|Costa de Marfil|Ivory Coast|Yamusukro|Yamoussoukro|Côte d'Ivoire
dj|h|af|Yibuti|Djibouti|Yibuti|Djibouti
eg|e|af|Egipto|Egypt|El Cairo|Cairo
gq|h|af|Guinea Ecuatorial|Equatorial Guinea|Malabo|
er|h|af|Eritrea||Asmara|
sz|h|af|Esuatini|Eswatini|Mbabane||Suazilandia,Swaziland
et|m|af|Etiopía|Ethiopia|Adís Abeba|Addis Ababa
ga|h|af|Gabón|Gabon|Libreville|
gm|h|af|Gambia||Banjul||The Gambia
gh|m|af|Ghana||Acra|Accra
gn|h|af|Guinea||Conakri|Conakry
gw|h|af|Guinea-Bisáu|Guinea-Bissau|Bisáu|Bissau
ke|e|af|Kenia|Kenya|Nairobi|
ls|h|af|Lesoto|Lesotho|Maseru|
lr|h|af|Liberia||Monrovia|
ly|m|af|Libia|Libya|Trípoli|Tripoli
mg|m|af|Madagascar||Antananarivo|
mw|h|af|Malaui|Malawi|Lilongüe|Lilongwe
ml|h|af|Malí|Mali|Bamako|
mr|h|af|Mauritania||Nuakchot|Nouakchott
mu|h|af|Mauricio|Mauritius|Port Louis|
ma|e|af|Marruecos|Morocco|Rabat|
mz|m|af|Mozambique||Maputo|
na|h|af|Namibia||Windhoek|
ne|h|af|Níger|Niger|Niamey|
ng|e|af|Nigeria||Abuya|Abuja
rw|h|af|Ruanda|Rwanda|Kigali|
st|h|af|Santo Tomé y Príncipe|São Tomé and Príncipe|Santo Tomé|São Tomé
sn|m|af|Senegal||Dakar|
sc|h|af|Seychelles||Victoria|
sl|h|af|Sierra Leona|Sierra Leone|Freetown|
so|m|af|Somalia||Mogadiscio|Mogadishu
za|e|af|Sudáfrica|South Africa|Pretoria|
ss|h|af|Sudán del Sur|South Sudan|Yuba|Juba
sd|m|af|Sudán|Sudan|Jartum|Khartoum
tz|m|af|Tanzania||Dodoma|
tg|h|af|Togo||Lomé|
tn|m|af|Túnez|Tunisia|Túnez|Tunis
ug|m|af|Uganda||Kampala|
zm|h|af|Zambia||Lusaka|
zw|m|af|Zimbabue|Zimbabwe|Harare|
ag|h|na|Antigua y Barbuda|Antigua and Barbuda|Saint John's|
bs|m|na|Bahamas||Nasáu|Nassau|The Bahamas
bb|h|na|Barbados||Bridgetown|
bz|h|na|Belice|Belize|Belmopán|Belmopan
ca|e|na|Canadá|Canada|Ottawa|
cr|m|na|Costa Rica||San José|
cu|e|na|Cuba||La Habana|Havana
dm|h|na|Dominica||Roseau|
do|m|na|República Dominicana|Dominican Republic|Santo Domingo|
sv|m|na|El Salvador||San Salvador|
gd|h|na|Granada|Grenada|Saint George's|
gt|m|na|Guatemala||Ciudad de Guatemala|Guatemala City
ht|m|na|Haití|Haiti|Puerto Príncipe|Port-au-Prince
hn|m|na|Honduras||Tegucigalpa|
jm|e|na|Jamaica||Kingston|
mx|e|na|México|Mexico|Ciudad de México|Mexico City|Méjico
ni|m|na|Nicaragua||Managua|
pa|m|na|Panamá|Panama|Ciudad de Panamá|Panama City
kn|h|na|San Cristóbal y Nieves|Saint Kitts and Nevis|Basseterre||St Kitts and Nevis
lc|h|na|Santa Lucía|Saint Lucia|Castries||St Lucia
vc|h|na|San Vicente y las Granadinas|Saint Vincent and the Grenadines|Kingstown||San Vicente,Saint Vincent,St Vincent and the Grenadines
tt|m|na|Trinidad y Tobago|Trinidad and Tobago|Puerto España|Port of Spain
us|e|na|Estados Unidos|United States|Washington D. C.|Washington, D.C.|EEUU,USA,US,Estados Unidos de América,United States of America
ar|e|sa|Argentina||Buenos Aires|
bo|m|sa|Bolivia||Sucre|
br|e|sa|Brasil|Brazil|Brasilia|Brasília
cl|e|sa|Chile||Santiago|
co|e|sa|Colombia||Bogotá|
ec|m|sa|Ecuador||Quito|
gy|h|sa|Guyana||Georgetown|
py|m|sa|Paraguay||Asunción|
pe|e|sa|Perú|Peru|Lima|
sr|h|sa|Surinam|Suriname|Paramaribo|
uy|e|sa|Uruguay||Montevideo|
ve|e|sa|Venezuela||Caracas|
au|e|oc|Australia||Canberra|
fj|h|oc|Fiyi|Fiji|Suva|
ki|h|oc|Kiribati||Tarawa|
mh|h|oc|Islas Marshall|Marshall Islands|Majuro|
fm|h|oc|Micronesia||Palikir|
nr|h|oc|Nauru||Yaren|
nz|e|oc|Nueva Zelanda|New Zealand|Wellington|
pw|h|oc|Palaos|Palau|Ngerulmud|
pg|h|oc|Papúa Nueva Guinea|Papua New Guinea|Port Moresby|
ws|h|oc|Samoa||Apia|
sb|h|oc|Islas Salomón|Solomon Islands|Honiara|
to|h|oc|Tonga||Nukualofa|Nuku'alofa
tv|h|oc|Tuvalu||Funafuti|
vu|h|oc|Vanuatu||Port Vila|
`;

const TIER_NAMES = { e: "easy", m: "medium", h: "hard" };

const COUNTRIES = RAW_COUNTRIES.trim().split("\n").map((line) => {
  const [code, tier, continent, es, en, capEs, capEn, alt] = line.split("|");
  return {
    code,
    tier: TIER_NAMES[tier],
    continent,
    name: { es, en: en || es },
    capital: { es: capEs, en: capEn || capEs },
    alt: alt ? alt.split(",") : [],
  };
});

if (typeof module !== "undefined") module.exports = { COUNTRIES };
