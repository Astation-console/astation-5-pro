export const series = [
  ["AV","Avengers","#8d333c","Earth’s mightiest heroes, assembled in crimson foil.","Najpotężniejsi bohaterowie Ziemi w karmazynowej folii.",0,0],
  ["SV","Spider-Verse","#633555","One web stretches across worlds, from Brooklyn to 2099.","Jedna sieć łączy światy, od Brooklynu po rok 2099.",0,0],
  ["XM","X-Men","#7e623b","Mutant legends from Xavier’s school and beyond.","Legendy mutantów ze szkoły Xaviera i spoza niej.",0,0],
  ["IS","Infinity Saga","#5f446d","The armor, allies and artifacts of the Infinity Saga.","Zbroje, sojusznicy i artefakty Sagi Nieskończoności.",10,2],
  ["SY","Symbiotes","#473652","Alien hosts and the dark legacy of Knull.","Nosiciele obcych symbiontów i mroczne dziedzictwo Knulla.",18,0],
  ["GG","Guardians of the Galaxy","#395b58","A ragtag crew on the edge of the cosmos.","Niesforna załoga na krańcu kosmosu.",25,2],
  ["MV","Marvel Villains","#6c3c39","The masterminds and monsters who challenge Marvel’s heroes.","Geniusze zła i potwory, które rzucają wyzwanie bohaterom Marvela.",34,3],
  ["FF","Fantastic Four","#34566d","Marvel’s first family explores the unknown.","Pierwsza rodzina Marvela wyrusza w nieznane.",44,0],
].map(([code,name,color,en,pl,unlock,cover], id) => ({id,code,name,color,en,pl,unlock,cover}));

const catalog = [
`Iron Man|Tony Stark powers his red-and-gold armor with an arc reactor.|Tony Stark zasila czerwono-złoty pancerz reaktorem łukowym.
Captain America|Steve Rogers carries a vibranium shield and leads from the front.|Steve Rogers walczy na pierwszej linii z tarczą z wibranium.
Thor|The Asgardian thunder god calls lightning through Mjolnir.|Asgardzki bóg piorunów sprowadza błyskawice za pomocą Mjolnira.
Hulk|Gamma radiation transforms Bruce Banner into a green powerhouse.|Promieniowanie gamma przemienia Bruce’a Bannera w zielonego olbrzyma.
Black Widow|Natasha Romanoff turns her espionage training against the Red Room.|Natasha Romanoff wykorzystuje szpiegowskie wyszkolenie przeciw Czerwonej Komnacie.
Hawkeye|Clint Barton brings trick arrows to battles no ordinary archer would enter.|Clint Barton używa wymyślnych strzał w starciach godnych superbohaterów.
Scarlet Witch|Wanda Maximoff reshapes reality through chaos magic.|Wanda Maximoff zmienia rzeczywistość magią chaosu.
Vision|A synthetic hero who can change his density and pass through solid matter.|Syntetyczny bohater zmienia swoją gęstość i przenika przez ściany.
Falcon|Sam Wilson scouts the battlefield on powered wings.|Sam Wilson przeprowadza rozpoznanie dzięki mechanicznym skrzydłom.
War Machine|James Rhodes takes flight in Stark armor built for heavy support.|James Rhodes lata w pancerzu Starka przeznaczonym do ciężkiego wsparcia.
Black Panther|T’Challa defends Wakanda with vibranium technology and the heart-shaped herb.|T’Challa broni Wakandy dzięki technologii wibranium i ziołu w kształcie serca.
Wasp|Janet van Dyne shrinks, flies, and fires energy stings.|Janet van Dyne zmniejsza się, lata i strzela energetycznymi żądłami.
Captain Marvel|Carol Danvers channels stellar energy into flight and photon blasts.|Carol Danvers wykorzystuje energię gwiazd do lotu i fotonowych wystrzałów.
Ant-Man|Scott Lang uses Pym Particles to shrink and command ants.|Scott Lang za pomocą cząstek Pyma zmniejsza się i kieruje mrówkami.
Shang-Chi|A master martial artist fights his way out of his family’s shadow.|Mistrz sztuk walki wyrywa się z cienia swojej rodziny.
She-Hulk|Jennifer Walters balances a legal career with gamma-powered strength.|Jennifer Walters łączy karierę prawniczki z siłą napędzaną promieniowaniem gamma.
Daredevil|Matt Murdock navigates Hell’s Kitchen with heightened senses.|Matt Murdock przemierza Hell’s Kitchen dzięki wyostrzonym zmysłom.
Moon Knight|Marc Spector protects night travelers as the avatar of Khonshu.|Marc Spector chroni nocnych wędrowców jako awatar Chonsu.`,
`Spider-Man|Peter Parker swings into danger with web-shooters and spider-sense.|Peter Parker rusza do akcji z wyrzutniami sieci i pajęczym zmysłem.
Miles Morales|Miles combines camouflage with a bioelectric Venom Strike.|Miles łączy kamuflaż z bioelektrycznym uderzeniem.
Spider-Gwen|In another world, Gwen Stacy is the one bitten by the spider.|W innym świecie to Gwen Stacy zostaje ugryziona przez pająka.
Spider-Man 2099|Miguel O’Hara patrols Nueva York with talons and enhanced vision.|Miguel O’Hara patroluje Nueva York wyposażony w szpony i wyostrzony wzrok.
Superior Spider-Man|Otto Octavius uses mechanical spider-arms during his time in Peter’s body.|W ciele Petera Otto Octavius walczy z pomocą mechanicznych odnóży.
Spider-Man Noir|A masked investigator hunts corrupt power brokers in Depression-era New York.|Zamaskowany śledczy tropi skorumpowanych wpływowych ludzi w Nowym Jorku lat 30.
Spider-Punk|Hobie Brown fights oppression with a guitar and a homemade suit.|Hobie Brown walczy z uciskiem uzbrojony w gitarę i własnoręcznie uszyty kostium.
Silk|Cindy Moon spins organic webs from her fingertips.|Cindy Moon wystrzeliwuje organiczną sieć z opuszków palców.
Spider-Woman|Jessica Drew uses venom blasts and wall-crawling in the field.|Jessica Drew używa uderzeń jadu i wspina się po ścianach.
Scarlet Spider|Peter Parker’s clone Ben Reilly builds an identity of his own.|Ben Reilly, klon Petera Parkera, buduje własną tożsamość.
Peni Parker & SP//dr|Peni shares a psychic link with the spider that helps pilot her mech.|Peni łączy więź psychiczna z pająkiem pomagającym pilotować jej mecha.
Spider-Ham|Peter Porker brings cartoon physics to the Spider-Verse.|Peter Porker wnosi do wieloświata prawa kreskówkowej fizyki.
Spider-Man · Black Suit|Peter’s alien suit makes its own webbing and has a will of its own.|Obcy kostium Petera wytwarza własną sieć i posiada własną wolę.
Spider-Man · Future Foundation|Peter’s black-and-white uniform marks his place on the Future Foundation team.|Czarno-biały strój Petera oznacza jego członkostwo w Future Foundation.
Iron Spider|Stark’s red-and-gold suit deploys a set of mechanical arms.|Czerwono-złota zbroja Starka wysuwa zestaw mechanicznych ramion.
Spider-Girl|Mayday Parker follows in her father’s footsteps in an alternate future.|Mayday Parker podąża śladami ojca w alternatywnej przyszłości.`,
`Wolverine|Logan’s healing factor lets him survive an adamantium-covered skeleton.|Czynnik regeneracyjny Logana pozwala mu przeżyć z kośćmi pokrytymi adamantium.
Cyclops|Scott Summers directs his optic blasts through a ruby-quartz visor.|Scott Summers kieruje promieniami optycznymi dzięki wizjerowi z rubinowego kwarcu.
Storm|Ororo Munroe can summon wind, rain, and lightning.|Ororo Munroe potrafi przywołać wiatr, deszcz i błyskawice.
Jean Grey|Jean’s telepathy and telekinesis place her among the most powerful mutants.|Telepatia i telekineza czynią Jean jedną z najpotężniejszych mutantek.
Beast|Hank McCoy applies a scientist’s mind and an acrobat’s agility.|Hank McCoy łączy umysł naukowca ze zwinnością akrobaty.
Rogue|A touch lets Rogue absorb memories and powers from others.|Jednym dotknięciem Rogue przejmuje wspomnienia i moce innych.
Gambit|Remy LeBeau charges playing cards with explosive kinetic energy.|Remy LeBeau nasyca karty do gry wybuchową energią kinetyczną.
Nightcrawler|Kurt Wagner teleports through a burst of smoke and a familiar bamf.|Kurt Wagner teleportuje się w obłoku dymu z charakterystycznym bamf.
Colossus|Piotr Rasputin transforms his skin into organic steel.|Piotr Rasputin zmienia swoją skórę w organiczną stal.
Kitty Pryde|Kitty phases through walls and can bring others with her.|Kitty przenika przez ściany i może zabrać ze sobą innych.
Iceman|Bobby Drake freezes moisture to build ice slides and structures.|Bobby Drake zamraża wilgoć, tworząc lodowe zjeżdżalnie i konstrukcje.
Psylocke|Betsy Braddock shapes psychic energy into a blade.|Betsy Braddock kształtuje energię psychiczną w ostrze.
Deadpool|Wade Wilson heals rapidly and keeps talking through almost anything.|Wade Wilson błyskawicznie się regeneruje i niemal zawsze ma coś do powiedzenia.
X-23|Laura Kinney forges her own path beyond the Weapon X legacy.|Laura Kinney wybiera własną drogę poza dziedzictwem Weapon X.
Professor X|Charles Xavier uses telepathy to find and teach young mutants.|Charles Xavier odnajduje i szkoli młodych mutantów dzięki telepatii.
Magik|Illyana Rasputin travels through Limbo and wields the Soulsword.|Illyana Rasputin przemieszcza się przez Limbo i dzierży Miecz Duszy.`,
`Iron Man · Mark I|Built in captivity, this rough steel suit was Stark’s way out.|Skonstruowany w niewoli pancerz z surowej stali pozwolił Starkowi uciec.
Iron Man · Mark III|The classic red-and-gold suit refines Stark’s high-altitude flight system.|Klasyczna czerwono-złota zbroja usprawnia lot na dużej wysokości.
Iron Man · Mark LXXXV|Stark’s final nanotech armor adapts in the middle of battle.|Ostatni pancerz Starka błyskawicznie dostosowuje się do walki dzięki nanotechnologii.
Captain America · Worthy|Steve Rogers lifts Mjolnir in the final stand against Thanos.|Steve Rogers podnosi Mjolnir w ostatecznym starciu z Thanosem.
Thor · Stormbreaker|Thor takes a new weapon forged at Nidavellir into battle.|Thor wyrusza do walki z nową bronią wykutą w Nidavellir.
Doctor Strange|Stephen Strange defends reality with spells, sigils, and a living cloak.|Stephen Strange broni rzeczywistości zaklęciami, znakami i żywym płaszczem.
Wong|Wong guards Kamar-Taj and opens portals with a Sling Ring.|Wong strzeże Kamar-Taj i otwiera portale za pomocą Pierścienia.
The Ancient One|The Ancient One teaches Stephen Strange to see beyond the material world.|Przedwieczna uczy Strange’a dostrzegać świat poza rzeczywistością materialną.
Nebula|Nebula breaks free from Thanos and becomes an ally of the Guardians.|Nebula uwalnia się spod władzy Thanosa i sprzymierza ze Strażnikami Galaktyki.
Valkyrie|Brunnhilde returns to defend the survivors of Asgard.|Brunnhilde powraca, by bronić ocalałych mieszkańców Asgardu.
Korg|The cheerful Kronan helps lead an escape from Sakaar.|Pogodny Kronanin pomaga zorganizować ucieczkę z Sakaaru.
Rescue|Pepper Potts joins the fight in blue-and-gold Stark armor.|Pepper Potts dołącza do walki w niebiesko-złotej zbroi Starka.
Winter Soldier|Bucky Barnes fights to reclaim his life after Hydra’s conditioning.|Bucky Barnes walczy o odzyskanie własnego życia po praniu mózgu przez Hydrę.
Nick Fury|Fury brings heroes together under the Avengers Initiative.|Fury gromadzi bohaterów w ramach Inicjatywy Avengers.
Star-Lord · Outlaw|Peter Quill crosses the galaxy with a blaster, a helmet, and a mixtape.|Peter Quill przemierza galaktykę z blasterem, hełmem i kasetą.
Thanos · Infinity Gauntlet|Thanos collects six Infinity Stones to command the Gauntlet.|Thanos zbiera sześć Kamieni Nieskończoności, by władać Rękawicą.`,
`Venom|Eddie Brock and the alien symbiote become the Lethal Protector.|Eddie Brock i obcy symbiont zostają śmiertelnie skutecznym obrońcą.
Carnage|Cletus Kasady bonds with Venom’s red offspring.|Cletus Kasady łączy się z czerwonym potomkiem Venoma.
Toxin|The descendant of Carnage struggles with the legacy of its parent.|Potomek Carnage’a zmaga się z dziedzictwem swojego rodzica.
Anti-Venom|Eddie Brock’s white symbiote has a cleansing touch.|Biały symbiont Eddiego Brocka potrafi oczyszczać organizm dotykiem.
Scream|Donna Diego’s symbiote moves its long tendrils like living hair.|Symbiont Donny Diego porusza mackami niczym żywymi włosami.
Lasher|A green Life Foundation symbiote attacks with long whiplike tendrils.|Zielony symbiont Life Foundation atakuje długimi mackami działającymi jak bicze.
Phage|Phage shapes its orange biomass into blades.|Phage formuje swoją pomarańczową biomasę w ostrza.
Riot|Riot’s dense silver mass forms heavy armored shapes.|Gęsta srebrna masa Riota przybiera ciężkie, opancerzone formy.
Agony|Agony can produce an acid and reshape its purple tendrils.|Agony może wytwarzać kwas i zmieniać kształt swoich purpurowych macek.
Sleeper|Sleeper uses chemical secretions for camouflage and defense.|Sleeper wykorzystuje wydzieliny chemiczne do kamuflażu i obrony.
Knull|The creator of the symbiotes commands their hive.|Twórca symbiontów dowodzi ich zbiorową świadomością.
Agent Venom|Flash Thompson brings the Venom symbiote on tactical missions.|Flash Thompson zabiera symbionta Venoma na misje taktyczne.
Silence|Andi Benton bonds with a symbiote connected to Scream and Anti-Venom.|Andi Benton łączy się z symbiontem powiązanym ze Scream i Anti-Venomem.
Mania|A fragment of Venom bonds to Andi Benton in a spiked black form.|Fragment Venoma łączy się z Andi Benton, przybierając czarną formę z kolcami.
Venomized Wolverine|A symbiote merges with Logan’s claws and mutant healing.|Symbiont łączy się z pazurami i czynnikiem regeneracyjnym Logana.
Gwenom|Gwen Stacy’s symbiote gives her an unmistakable hooded form.|Symbiont Gwen Stacy nadaje jej charakterystyczną postać w kapturze.`,
`Star-Lord|Peter Quill leads the Guardians into battles deep in space.|Peter Quill prowadzi Strażników do starć w głębi kosmosu.
Gamora|Raised by Thanos, Gamora turns her training against his rule.|Wychowana przez Thanosa Gamora wykorzystuje swoje wyszkolenie przeciw jego rządom.
Rocket Raccoon|Rocket improvises complicated weapons from whatever parts he finds.|Rocket składa skomplikowaną broń z części znalezionych pod ręką.
Groot|The tree-like Guardian reshapes his branches and grows back from a sprig.|Strażnik przypominający drzewo zmienia kształt gałęzi i odrasta z gałązki.
Drax|Drax pursues his enemies with relentless strength and determination.|Drax ściga wrogów z nieustępliwą siłą i determinacją.
Mantis|Mantis senses emotions and can soothe others with a touch.|Mantis wyczuwa emocje i uspokaja innych dotykiem.
Adam Warlock|An artificial being becomes a cosmic champion tied to the Soul Gem.|Sztucznie stworzona istota zostaje kosmicznym bohaterem związanym z Klejnotem Duszy.
Cosmo|A telepathic space dog watches over Knowhere.|Telepatyczny kosmiczny pies pilnuje Knowhere.
Yondu|Yondu guides his Yaka arrow with a whistle.|Yondu steruje strzałą Yaka za pomocą gwizdu.
Kraglin|The Ravager works to master Yondu’s arrow.|Ravager uczy się władać strzałą Yondu.
Phyla-Vell|Phyla-Vell carries the legacy of Captain Marvel and Quasar.|Phyla-Vell kontynuuje dziedzictwo Captain Marvel i Quasara.
Moondragon|Heather Douglas combines telepathy with martial-arts training.|Heather Douglas łączy telepatię z treningiem sztuk walki.
Beta Ray Bill|The Korbinite champion proves worthy and receives Stormbreaker.|Korbinicki bohater okazuje się godny i otrzymuje Stormbreakera.
Nova|Richard Rider carries the Nova Force into interstellar conflicts.|Richard Rider wykorzystuje Moc Nova w międzygwiezdnych konfliktach.
Angela|An Asgardian warrior crosses paths with the Guardians among the stars.|Asgardzka wojowniczka spotyka Strażników wśród gwiazd.
Quasar|Wendell Vaughn uses the Quantum Bands to shape light and energy.|Wendell Vaughn kształtuje światło i energię za pomocą Kwantowych Obręczy.`,
`Thanos|The Mad Titan threatens the cosmos with ambition on a universal scale.|Szalony Tytan zagraża kosmosowi ambicją sięgającą skali wszechświata.
Loki|The Asgardian trickster exploits illusions and shifting loyalties.|Asgardzki bóg podstępu wykorzystuje iluzje i zmienia strony.
Ultron|A self-evolving machine repeatedly rebuilds itself to fight the Avengers.|Samodoskonaląca się maszyna wciąż się odbudowuje, by walczyć z Avengers.
Doctor Doom|Victor von Doom rules Latveria with armor, invention, and sorcery.|Victor von Doom rządzi Latverią dzięki pancerzowi, wynalazkom i magii.
Magneto|Erik Lehnsherr commands magnetic fields and defends mutantkind on his own terms.|Erik Lehnsherr kontroluje pola magnetyczne i na własnych warunkach broni mutantów.
Green Goblin|Norman Osborn terrorizes New York from a goblin glider.|Norman Osborn terroryzuje Nowy Jork na goblińskiej lotni.
Kingpin|Wilson Fisk builds a criminal empire from behind a polished public image.|Wilson Fisk buduje przestępcze imperium za fasadą szanowanej osobistości.
Red Skull|Johann Schmidt is one of Captain America’s oldest foes.|Johann Schmidt to jeden z najdawniejszych wrogów Kapitana Ameryki.
Kang the Conqueror|A time traveler uses advanced weapons to reshape history.|Podróżnik w czasie wykorzystuje zaawansowaną broń, by zmieniać historię.
Apocalypse|En Sabah Nur tests mutants with his belief in survival of the strongest.|En Sabah Nur wystawia mutantów na próbę według zasady przetrwania najsilniejszych.
Hela|The Asgardian goddess of death rules over the dead of Hel.|Asgardzka bogini śmierci rządzi umarłymi w Hel.
Mysterio|Quentin Beck stages elaborate illusions to deceive Spider-Man.|Quentin Beck inscenizuje skomplikowane iluzje, by zwieść Spider-Mana.
Taskmaster|Taskmaster studies opponents and reproduces their fighting techniques.|Taskmaster obserwuje przeciwników i odtwarza ich techniki walki.
Klaw|Ulysses Klaue wields sonic technology and becomes living sound.|Ulysses Klaue używa technologii dźwiękowej i staje się żywym dźwiękiem.
Baron Zemo|Helmut Zemo plots against Captain America and the Avengers.|Helmut Zemo spiskuje przeciw Kapitanowi Ameryce i Avengers.
Mephisto|A ruler of a hellish realm offers bargains with dreadful consequences.|Władca piekielnego wymiaru proponuje układy o strasznych konsekwencjach.`,
`Mister Fantastic|Reed Richards uses elastic powers and scientific brilliance to explore the unknown.|Reed Richards bada nieznane dzięki elastyczności i naukowemu geniuszowi.
Invisible Woman|Sue Storm projects force fields and can disappear from sight.|Sue Storm tworzy pola siłowe i potrafi znikać z pola widzenia.
Human Torch|Johnny Storm flies engulfed in controlled flame.|Johnny Storm lata otoczony kontrolowanym ogniem.
The Thing|Ben Grimm’s rocky body gives him immense strength.|Skaliste ciało Bena Grimma zapewnia mu olbrzymią siłę.
Silver Surfer|Norrin Radd rides the Power Cosmic across the stars.|Norrin Radd przemierza gwiazdy dzięki Kosmicznej Mocy.
Galactus|The Devourer of Worlds feeds on the energy of planets.|Pożeracz Światów żywi się energią planet.
Franklin Richards|Reed and Sue’s son can reshape reality on a cosmic scale.|Syn Reeda i Sue potrafi kształtować rzeczywistość na kosmiczną skalę.
Valeria Richards|Valeria combines extraordinary intellect with her own inventions.|Valeria łączy niezwykły intelekt z umiejętnością konstruowania wynalazków.
H.E.R.B.I.E.|A friendly robot assists the team in the Baxter Building.|Przyjazny robot pomaga drużynie w Baxter Building.
Alicia Masters|The sculptor sees the humanity in Ben Grimm beneath his rocky exterior.|Rzeźbiarka dostrzega człowieczeństwo Bena Grimma pod skalistą powierzchnią.
Mole Man|Harvey Elder rules underground creatures in Subterranea.|Harvey Elder dowodzi podziemnymi stworzeniami w Subterranei.
Namor|The Sub-Mariner protects Atlantis and clashes with the surface world.|Sub-Mariner broni Atlantydy i ściera się ze światem na powierzchni.
Annihilus|The insectoid ruler controls a Cosmic Control Rod in the Negative Zone.|Owadzi władca dzierży Kosmiczną Różdżkę w Strefie Negatywnej.
Super-Skrull|Kl’rt combines the abilities of all four members of the team.|Kl’rt łączy moce wszystkich czterech członków drużyny.
Uatu the Watcher|Uatu observes Earth from the Moon and struggles with the rule of noninterference.|Uatu obserwuje Ziemię z Księżyca i zmaga się z zasadą nieingerencji.
Black Bolt|The Inhuman king can unleash immense power with a whisper.|Król Inhumans może wyzwolić ogromną moc jednym szeptem.`
];

export const rarities = [
  ["Common","Zwykła","#d7cbbc",36,2], ["Uncommon","Niezwykła","#a9d1b3",25,3],
  ["Rare","Rzadka","#b3d5eb",17,5], ["Epic","Epicka","#d9b8ef",10,8],
  ["Legendary","Legendarna","#ffc982",6,12], ["Mythic","Mityczna","#fea5a5",3,16],
  ["Secret Rare","Sekretna","#9be5df",2,22], ["Full Art","Pełna ilustracja","#ffdfab",1,28],
].map(([en,pl,color,weight,cost],index)=>({en,pl,color,weight,cost,index}));

const regular = [3,0,4,2,0,0,5,1,1,2,4,0,7,1,6,2,1,2];
const ranks = [
  regular,
  [3,4,2,7,4,2,1,1,0,0,0,0,5,1,6,2],
  [7,0,4,5,0,2,2,1,1,0,0,1,4,2,3,6],
  [2,3,7,6,4,5,0,1,2,1,0,2,4,0,0,1],
  [3,4,1,2,2,0,0,1,0,0,7,4,1,2,6,5],
  [2,3,4,2,0,0,7,1,4,0,1,1,6,5,2,0],
  [7,3,4,5,4,2,0,0,6,2,1,1,2,0,0,1],
  [2,3,2,4,6,7,5,0,0,0,0,4,1,2,1,1]
];
const rendered = new Set(["AV-01", "AV-02", "AV-03", "AV-04", "AV-07", "AV-10", "AV-11", "SV-01", "SV-02", "SV-03", "SV-04", "SV-13", "XM-01", "XM-13", "IS-01", "IS-03", "IS-06", "IS-12", "SY-01", "GG-03", "MV-04", "MV-01", "FF-01"]);
export const cards = catalog.flatMap((entries,set) => entries.split("\n").map((line,slot) => {
  const [name,en,pl] = line.split("|");
  const id = `${series[set].code}-${String(slot+1).padStart(2,"0")}`;
  if(rendered.has(id))return {id,name,en,pl,set,slot,rarity:ranks[set][slot],art:`art/render-${id}.webp?v=220`,cell:0,cols:1,rows:1};
  const art = `art/${slot<16?series[set].code:"extras"}.webp?v=220`;
  const cell = slot<16?slot:slot-16;
  return {id,name,en,pl,set,slot,rarity:ranks[set][slot],art,cell,cols:slot<16?4:2,rows:slot<16?4:1};
}));
export const cardMap = Object.fromEntries(cards.map(card=>[card.id,card]));
export const bySeries = series.map(set=>cards.filter(card=>card.set===set.id));
export const legacyIds = ["AV-01","AV-02","AV-03","AV-04","AV-05","AV-06","SV-01","SV-02","AV-17","IS-06","AV-11","AV-18","XM-01","XM-13","XM-03","MV-05","FF-05","MV-01"];
