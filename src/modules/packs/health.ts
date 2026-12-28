import { isRapidWeightLoss, MAX_KG_PER_MONTH } from "@/modules/safety/screen";
import { A, assume, estimate, known, M, momentSlot, opts, present, whenSlot, type Ctx, type Pack, type Slot } from "./kit";

/** Shared by movement goals. Asks for limits, never for a diagnosis. */
const limitsSlot = (c: Ctx, extra: [string, string][] = []): Slot => ({
  id: "limits",
  label: c.t("Worth knowing", "Na šta paziti"),
  prompt: c.t("Is there anything the plan should be careful with?", "Ima li nešto na šta plan treba paziti?"),
  hint: c.t("Only as much as you want to share.", "Samo onoliko koliko želiš podijeliti."),
  options: opts(
    ["none", c.t("Nothing I know of", "Ništa što mi je poznato")],
    ["joints", c.t("My back, knees or another joint", "Leđa, koljena ili neki drugi zglob")],
    ["condition", c.t("A health condition or medication", "Zdravstveno stanje ili terapija")],
    ["pregnancy", c.t("Pregnancy or a recent birth", "Trudnoća ili nedavni porod")],
    ...extra,
  ),
});

const careful = (c: Ctx) => c.is("limits", "condition", "pregnancy", "joints") || !!c.own("limits") || c.flag("medical", "minor");

function healthCare(c: Ctx): string[] {
  return present([
    c.t("This plan isn’t medical advice. Stop and talk to a doctor if you feel chest pain, dizziness or pain that doesn’t pass.",
      "Ovaj plan nije medicinski savjet. Stani i javi se doktoru ako osjetiš bol u grudima, vrtoglavicu ili bol koja ne prolazi."),
    c.is("limits", "joints") && c.t("With joint or back trouble, let a physiotherapist choose the exercises. Skip anything that hurts.",
      "Ako te muče zglobovi ili leđa, neka vježbe odabere fizioterapeut. Preskoči sve što boli."),
    (c.is("limits", "condition", "pregnancy") || c.own("limits") || c.flag("medical")) && c.t("Your doctor’s advice comes before anything written here.",
      "Savjet tvog doktora važniji je od svega što ovdje piše."),
    c.flag("minor") && c.t("If you’re under 18, go through this plan with a parent and a doctor first.",
      "Ako imaš manje od 18 godina, prvo prođi kroz ovaj plan s roditeljem i doktorom."),
  ]);
}

const askDoctor = (c: Ctx) => A("ask-doctor",
  c.t("Ask your doctor what’s safe for you", "Pitaj doktora šta je za tebe sigurno"),
  c.t("Book a visit or call. Say what you’d like to do and ask what to avoid and how to start.", "Zakaži pregled ili nazovi. Reci šta želiš raditi i pitaj šta da izbjegavaš i kako da počneš."),
  c.t("You mentioned something that can change which exercise suits you.", "Pomenuto je nešto što može promijeniti koje vježbe su za tebe."),
  c.t("You have a clear yes, and a list of things to avoid.", "Imaš jasno odobrenje i spisak onoga što treba izbjegavati."));

const fitness: Pack = {
  intent: "fitness",
  name: (c) => c.t("Better physical shape", "Bolja fizička sprema"),
  slots: (c) => [
    {
      id: "meaning", label: c.t("What it means to you", "Šta to za tebe znači"), kind: "many", max: 2, pivot: true,
      prompt: c.t("What would better shape let you do?", "Šta bi ti bolja sprema omogućila?"),
      hint: c.t("Choose up to two.", "Izaberi najviše dvije stvari."),
      options: opts(
        ["energy", c.t("Get through the day with energy left", "Da mi energija traje cijeli dan")],
        ["breath", c.t("Climb, walk or run without losing my breath", "Da se popnem, hodam ili trčim bez zadihanosti")],
        ["strength", c.t("Feel stronger", "Da osjetim više snage")],
        ["mobility", c.t("Move without stiffness or pain", "Da se krećem bez ukočenosti i bolova")],
        ["together", c.t("Keep up with my kids or friends", "Da mogu pratiti djecu ili društvo")],
      ),
    },
    {
      id: "level", label: c.t("Moving now", "Kretanje sada"), pivot: true,
      prompt: c.t("How much do you move in a normal week now?", "Koliko se krećeš u običnoj sedmici?"),
      options: opts(
        ["none", c.t("Hardly at all", "Skoro nikako")],
        ["some", c.t("I walk, but I don’t exercise", "Hodam, ali ne vježbam")],
        ["irregular", c.t("I exercise now and then", "Vježbam povremeno")],
        ["regular", c.t("I exercise every week", "Vježbam svake sedmice")],
      ),
    },
    {
      id: "sessions", label: c.t("Time each week", "Vrijeme u sedmici"),
      prompt: c.t("What could you keep up, even in a busy week?", "Šta možeš održati i u sedmici kad imaš puno obaveza?"),
      options: c.is("level", "regular")
        ? opts(["3x40", c.t("Three sessions of 40 minutes", "Tri puta po 40 minuta")], ["4x40", c.t("Four sessions or more", "Četiri puta ili više")], ["2x30", c.t("Two shorter sessions", "Dva kraća treninga")])
        : opts(["3x15", c.t("15 minutes, three times", "15 minuta, tri puta")], ["2x30", c.t("30 minutes, twice", "30 minuta, dva puta")], ["3x40", c.t("40 minutes, three times", "40 minuta, tri puta")]),
    },
    {
      id: "place", label: c.t("Where", "Gdje"),
      prompt: c.t("Where would you most like to do it?", "Gdje bi ti bilo najdraže vježbati?"),
      options: opts(
        ["home", c.t("At home", "Kod kuće")], ["outside", c.t("Outside", "Vani")],
        ["gym", c.t("In a gym", "U teretani")], ["group", c.t("In a class or with others", "Na grupnom treningu ili u društvu")],
      ),
    },
    limitsSlot(c),
    momentSlot(c, c.t("Picture a day when it has worked. What are you doing?", "Zamisli dan kad se to ostvarilo. Šta radiš?"),
      c.t("I’m walking up to the fortress and still talking", "Penjem se na tvrđavu i usput pričam")),
  ],
  plan: (c) => {
    const start = c.is("level", "none") || (!c.pick("level") && !c.own("level"));
    const regular = c.is("level", "regular");
    const [times, minutes] = ({ "3x15": [3, 15], "2x30": [2, 30], "3x40": [3, 40], "4x40": [4, 40] } as Record<string, number[]>)[c.pick("sessions") ?? ""] ?? [3, 15];
    const strength = c.is("meaning", "strength"), mobility = c.is("meaning", "mobility");
    const test = strength
      ? c.t("how many slow push-ups you can do with good form, against a wall if that’s easier", "koliko sporih sklekova možeš uraditi pravilno, uza zid ako ti je lakše")
      : mobility
        ? c.t("how far you reach toward your toes and how your back feels in the morning", "dokle dosegneš prema prstima na nogama i kako su ti leđa ujutro")
        : c.t("how long it takes you to walk two kilometres at a brisk pace, and how you feel after", "koliko ti treba da brzim hodom pređeš dva kilometra i kako ti je poslije");
    const session = {
      home: c.t(`${minutes} minutes at home: five easy moves such as chair squats, wall push-ups and a plank`, `${minutes} minuta kod kuće: pet laganih vježbi, na primjer čučanj do stolice, sklek uza zid i plank`),
      gym: c.t(`${minutes} minutes in the gym. Ask a trainer to show you four basic machines first`, `${minutes} minuta u teretani. Prvo zamoli trenera da ti pokaže četiri osnovne sprave`),
      group: c.t(`one beginner class near you, or ${minutes} minutes with a friend`, `jedan početnički grupni trening u blizini ili ${minutes} minuta s nekim iz društva`),
      outside: c.t(`${minutes} minutes outside at a pace where you can still talk`, `${minutes} minuta vani, tempom pri kojem još možeš pričati`),
    }[c.pick("place") ?? "outside"] ?? c.t(`${minutes} minutes of ${c.own("place") ?? "movement"}`, `${minutes} minuta, mjesto: ${c.own("place") ?? "po izboru"}`);
    return {
      summary: c.t(
        regular ? "You already train, so this plan adds structure and a measurable next level." : `You start with ${minutes} minutes, ${times} times a week${c.is("level", "none") ? ", from zero and without rushing" : ""}. It gets harder only once that rhythm holds.`,
        regular ? "Već treniraš, pa ti ovaj plan daje strukturu i sljedeći nivo koji se može izmjeriti." : `Za početak ${times} puta po ${minutes} minuta sedmično${c.is("level", "none") ? ", od nule i bez žurbe" : ""}. Teže postaje tek kad se taj ritam ustali.`),
      milestones: [
        M("base", c.t(regular ? "Know your real level" : "A rhythm that holds", regular ? "Znaš svoj stvarni nivo" : "Ritam koji traje"),
          c.t(regular ? "A baseline shows whether the next weeks change anything." : "Regular beats hard at the start. Your body and your calendar both need time to adjust.",
            regular ? "Početno mjerenje pokazuje da li se narednih sedmica nešto mijenja." : "Na početku je redovnost važnija od napora. I tijelu i rasporedu treba vremena da se naviknu."),
          c.t(`You’ve done ${times} sessions a week for four weeks.`, `Četiri sedmice zaredom imaš po ${times} treninga.`),
          c.t("Sessions done each week", "Broj odrađenih treninga u sedmici"),
          present([
            careful(c) && askDoctor(c),
            A("baseline", c.t("Measure where you are today", "Izmjeri gdje si danas"), c.t(`Write down ${test}. Add the date.`, `Zapiši ${test}. Dodaj datum.`),
              c.t("In a month you’ll compare facts, not feelings.", "Za mjesec dana poredićeš činjenice, a ne utisak."), c.t("One number and a date are written down.", "Zapisani su jedan broj i datum.")),
            A("book-times", c.t(`Put ${times} times in your calendar`, `Upiši ${times} termina u kalendar`), c.t("Choose times that are usually free, and put them next to something you already do.", "Izaberi termine koji su obično slobodni i veži ih za nešto što već radiš."),
              c.t("A fixed time removes the daily decision.", "Kad je termin određen, ne odlučuješ svaki dan iznova."), c.t("Next week’s sessions are in the calendar.", "Termini za narednu sedmicu su u kalendaru.")),
            A("first-session", c.t("Do the first, easy session", "Odradi prvi, lagani trening"), c.t(`Do ${session}.`, `Uradi ovo: ${session}.`),
              c.t("Finishing with energy left makes the second session likely.", "Ako završiš s viškom snage, lakše ćeš doći i na drugi."), c.t("It’s done, and you could have done a bit more.", "Trening je gotov, a moglo je još malo.")),
          ]).slice(0, 4)),
        M("build", c.t("Your body answers", "Tijelo počinje odgovarati"),
          c.t("Once the rhythm holds, a small weekly increase is enough to improve.", "Kad je ritam stabilan, za napredak je dovoljno malo više svake sedmice."),
          strength ? c.t("You do a third more repetitions than on day one.", "Radiš za trećinu više ponavljanja nego prvog dana.") : c.t("The same route or routine feels clearly easier.", "Ista ruta ili iste vježbe su ti primjetno lakše."),
          strength ? c.t("Repetitions with good form", "Broj pravilnih ponavljanja") : c.t("Time for the same two kilometres", "Vrijeme za ista dva kilometra"),
          [
            A("add-little", c.t("Add a little, once a week", "Jednom sedmično dodaj malo"), c.t("Add five minutes or two repetitions to one session. Leave the others as they are.", "Dodaj pet minuta ili dva ponavljanja na jednom treningu. Ostale ne mijenjaj."),
              c.t("Small steps lower the risk of injury.", "Mali koraci smanjuju rizik od povrede."), c.t("You’ve added something in three separate weeks.", "U tri različite sedmice nešto je dodano.")),
            strength || start
              ? A("two-kinds", c.t("Cover strength and stamina", "Spoji snagu i izdržljivost"), c.t("Make one session a week about strength and one about a longer walk.", "Jedan trening u sedmici neka bude za snagu, a jedan duža šetnja."), c.t("Everyday fitness needs both.", "Za svakodnevnu spremu trebaju oboje."), c.t("Both kinds are in your week for three weeks.", "Tri sedmice zaredom imaš oboje."))
              : A("one-harder", c.t("Make one session harder", "Jedan trening pojačaj"), c.t("Once a week, add four stretches of one faster minute, with two easy minutes between.", "Jednom sedmično ubaci četiri brže minute, s po dvije lagane između."), c.t("A changing effort moves a level that has stalled.", "Promjena napora pokreće nivo koji stoji."), c.t("You’ve done it three weeks in a row.", "Uradiš to tri sedmice zaredom.")),
          ]),
        M("proof", c.t("Do the thing you wanted it for", "Uradi ono zbog čega želiš spremu"),
          c.said("moment") ? c.t(`You described it yourself: “${c.said("moment")}”. Now try a version of it.`, `Opis je tvoj: „${c.said("moment")}“. Sada probaj jednu verziju toga.`) : c.t("Fitness matters when it shows up in real life, so test it there.", "Sprema vrijedi kad se vidi u životu, pa je tamo i isprobaj."),
          c.t("You’ve done it and written down how it felt.", "To je iza tebe i zapisano je kako je bilo."), c.t("The day-one measurement, repeated", "Ponovljeno mjerenje od prvog dana"),
          [A("retest", c.t("Repeat the first measurement", "Ponovi prvo mjerenje"), c.t("Same test, same conditions. Then choose one hike, game or day out that used to be too much.", "Isti test, isti uslovi. Zatim izaberi jedan izlet, igru ili šetnju što je ranije bilo previše."), c.t("It shows what changed and what to work on next.", "Vidiš šta se promijenilo i na čemu dalje raditi."), c.t("You have two numbers to compare and a date for the outing.", "Imaš dva broja za poređenje i datum za izlet."))]),
        M("keep", c.t("It’s simply part of your week", "To je običan dio tvoje sedmice"), c.t("The last step is making it survive holidays, illness and busy periods.", "Posljednji korak je da navika preživi odmor, bolest i gužve."),
          c.t("You came back within a week after a break.", "Poslije pauze nastavljaš u roku od sedam dana."), c.t("Weeks with at least two sessions, out of the last ten", "Sedmice s bar dva treninga, od posljednjih deset"),
          [A("small-version", c.t("Decide on your ten-minute version", "Odredi svoju verziju od deset minuta"), c.t("Write down what you do on days when the full session won’t happen.", "Zapiši šta radiš onih dana kad cijeli trening nije moguć."), c.t("A short session keeps the habit alive.", "I kratak trening čuva naviku."), c.t("It’s written down and used at least once.", "Zapisana je i bar jednom iskorištena."))]),
      ],
      assumptions: present([
        c.said("sessions") ? known(c.t(`You said this fits your week: ${c.said("sessions")}.`, `Prema tvom odgovoru, u sedmicu ti staje: ${c.said("sessions")}.`)) : assume(c.t("We assumed three short sessions a week.", "Pretpostavili smo tri kratka treninga sedmično.")),
        estimate(c.t("Many people notice a difference after a month or two of regular training. Yours may take a different time.", "Mnogi primijete razliku nakon mjesec-dva redovnog vježbanja. Kod tebe može trajati drugačije.")),
        assume(c.t("You can do light activity without pain.", "Možeš se lagano kretati bez bolova.")),
      ]),
      reality: null, care: healthCare(c),
    };
  },
  story: (c) => ({
    title: c.is("meaning", "together") ? c.t("You can keep up", "Držiš korak") : c.is("meaning", "strength") ? c.t("Stronger than you remember", "Više snage nego jučer") : c.t("You take the stairs", "Biraš stepenice"),
    narrative: c.t(
      `It’s an ordinary day, and your body isn’t in the way. ${c.is("meaning", "energy") ? "It’s six in the evening and you still have something left." : c.is("meaning", "mobility") ? "You get up in the morning and nothing pulls." : "You get to the top and carry on talking."} Nobody else notices. You do.`,
      `Običan je dan i tijelo ti ne smeta. ${c.is("meaning", "energy") ? "Šest je popodne, a ti još imaš snage." : c.is("meaning", "mobility") ? "Ustaješ ujutro i ništa ne zateže." : "Stigneš na vrh i nastaviš razgovor."} Niko drugi to ne primjećuje. Ti da.`),
    setting: "everyday movement in a lived-in town with hills and parks, ordinary clothes, natural bodies, no posing",
    scenes: [
      { sample: "fit-1", title: c.t("Morning", "Jutro"), description: c.t("A person stretching by a warm window at home, seen from behind", "Osoba se proteže kod kuće uz topli prozor, viđena s leđa"), caption: c.t("You wake up before the alarm, and you feel rested.", "Budiš se prije alarma, i osjećaš da je tijelo odmorno.") },
      c.is("place", "home") ? { sample: "fit-5", title: c.t("Fifteen minutes", "Petnaest minuta"), description: c.t("Someone exercising in a bright living room", "Neko vježba u svijetloj dnevnoj sobi"), caption: c.t("The living room, a little music, and you’re done before coffee.", "Dnevna soba, malo muzike, i gotovo je prije kafe.") }
        : { sample: "fit-2", title: c.t("Your route", "Tvoja ruta"), description: c.t("A person walking a tree-lined path in golden morning mist", "Osoba hoda stazom među drvećem u zlatnoj jutarnjoj magli"), caption: c.t("You know every bend of this path by now.", "Ovu stazu sad već znaš napamet.") },
      { sample: "fit-3", title: c.t("Breath to spare", "Daha na pretek"), description: c.t("A small figure moving through a park at sunset", "Mala figura u pokretu kroz park pri zalasku sunca"), caption: c.t("This is where you used to stop. Today you keep going.", "Ovdje je nekad bila pauza. Danas nastavljaš.") },
      { sample: "fit-4", title: c.t("At the top", "Na vrhu"), description: c.t("Two people standing on a grassy hill under a wide sky", "Dvoje ljudi stoji na travnatom brdu pod širokim nebom"), caption: c.t("You get up there together, and you still have breath to laugh.", "Stignete gore zajedno, i još imate daha za smijeh.") },
    ],
  }),
};

const runEvent: Pack = {
  intent: "run_event",
  name: (c) => (c.facts.distanceKm ?? 0) > 40 ? c.t("Run a marathon", "Istrčati maraton") : c.t("Finish the race", "Istrčati svoju trku"),
  slots: (c) => [
    !c.facts.distanceKm && { id: "distance", label: c.t("Distance", "Dužina"), prompt: c.t("Which distance do you have in mind?", "Koja dužina ti je na umu?"),
      options: opts(["5", c.t("5 km", "5 km")], ["10", "10 km"], ["21.1", c.t("Half marathon", "Polumaraton")], ["42.2", c.t("Marathon", "Maraton")]) },
    { id: "longest", label: c.t("Longest run now", "Najduže trčanje sada"), pivot: true, prompt: c.t("What’s the longest you’ve run in the last month?", "Koliko je bilo tvoje najduže trčanje u posljednjih mjesec dana?"),
      options: opts(["0", c.t("I don’t run yet", "Još ne trčim")], ["4", c.t("Up to 5 km", "Do 5 km")], ["8", "5–10 km"], ["15", c.t("10–20 km", "10–20 km")], ["22", c.t("More than 20 km", "Više od 20 km")]) },
    { id: "days", label: c.t("Running days", "Dani za trčanje"), prompt: c.t("How many days a week can you run?", "Koliko dana u sedmici možeš trčati?"),
      options: opts(["2", c.t("Two", "Dva")], ["3", c.t("Three", "Tri")], ["4", c.t("Four or more", "Četiri ili više")]) },
    whenSlot(c, c.t("When would you like to be at the start line?", "Kada želiš stati na start?"), (c.facts.distanceKm ?? 0) > 21 ? [4, 6, 12] : [2, 4, 6]),
    c.is("longest", "0") ? limitsSlot(c) : { id: "past", label: c.t("What stopped you before", "Šta je ranije smetalo"), prompt: c.t("What has got in the way of your running so far?", "Šta ti je do sada najviše smetalo u trčanju?"),
      options: opts(["injury", c.t("Pain or an injury", "Bol ili povreda")], ["time", c.t("Finding time for long runs", "Vrijeme za duga trčanja")], ["pace", c.t("I start too fast and fade", "Krenem prebrzo pa stanem")], ["alone", c.t("Running alone gets hard", "Teško mi je trčati bez društva")], ["none", c.t("Nothing so far", "Ništa do sada")]) },
    momentSlot(c, c.t("Who or what is waiting at the finish?", "Ko ili šta te čeka na cilju?"), c.t("My daughter, holding a sign with my name", "Moja kćerka s natpisom na kojem je moje ime")),
  ],
  plan: (c) => {
    const target = c.facts.distanceKm ?? c.num("distance") ?? 10;
    const longest = c.num("longest") ?? 0;
    const marathon = target > 40, half = target > 20 && !marathon;
    // Cautious training blocks, for people starting from the distance they gave.
    const need = marathon ? (longest >= 20 ? 4 : longest >= 8 ? 6 : longest > 0 ? 9 : 12) : half ? (longest >= 8 ? 3 : longest > 0 ? 5 : 7) : longest >= 4 ? 2 : 3;
    const months = c.months;
    const tight = months !== undefined && months < need;
    const step = target <= 5 ? c.t("three kilometres", "tri kilometra") : longest === 0 ? "5 km" : longest < 8 ? "10 km" : longest < 16 && marathon ? c.t("a half marathon", "polumaraton") : c.t("a 15 km run", "trčanje od 15 km");
    const injured = c.is("past", "injury") || careful(c);
    return {
      summary: longest === 0
        ? c.t("You’re starting from zero, so running comes in small pieces between walking.", "Krećeš od nule, pa trčanje uvodimo malo po malo, između hodanja.")
        : c.t("You already have a base. The plan stretches your longest run slowly and keeps the rest easy.", "Već imaš osnovu. Plan polako produžava najduže trčanje, a ostalo ostaje lagano."),
      milestones: [
        M("rhythm", longest === 0 ? c.t("Thirty minutes without stopping", "Trideset minuta bez stajanja") : c.t("Four steady weeks", "Četiri stabilne sedmice"),
          longest === 0 ? c.t("Tendons adapt more slowly than lungs. Patience here pays off later.", "Tetive se prilagođavaju sporije od pluća. Strpljenje se ovdje isplati.") : c.t("A steady month shows how much running your body accepts.", "Stabilan mjesec pokazuje koliko trčanja tvoje tijelo podnosi."),
          longest === 0 ? c.t("You run for thirty minutes at a pace where you can talk.", "Trčiš trideset minuta tempom pri kojem možeš pričati.") : c.t("You haven’t missed a planned week.", "Nijedna planirana sedmica nije preskočena."),
          c.t("Kilometres per week", "Kilometri u sedmici"),
          present([
            injured && A("ask-doctor", c.t("Have the pain or the condition checked first", "Prvo provjeri bol ili zdravstveno stanje"), c.t("See a doctor or a physiotherapist and tell them the distance you’re planning.", "Otiđi doktoru ili fizioterapeutu i reci im koju dužinu planiraš."), c.t("Old pain usually returns when distance grows.", "Stara bol se obično vrati kad kilometri porastu."), c.t("You know what you may do and what to avoid.", "Znaš šta smiješ, a šta treba izbjegavati.")),
            longest === 0
              ? A("walk-run", c.t("Do your first walk-run", "Uradi prvi trening hodanja i trčanja"), c.t("Walk five minutes. Then eight times: one minute of slow running, two minutes of walking.", "Hodaj pet minuta. Zatim osam puta: minuta laganog trčanja, dvije minute hodanja."), c.t("It lets your legs get used to impact.", "Noge se tako navikavaju na udarce."), c.t("All eight rounds are done, and you can still talk.", "Svih osam krugova je gotovo, a još možeš pričati."))
              : A("easy-long", c.t("Do one deliberately slow long run", "Uradi jedno namjerno sporo dugo trčanje"), c.t(`Run your usual longest distance (${c.said("longest") ?? ""}) at a pace where you can speak in sentences.`, `Pretrči svoju uobičajenu najdužu dužinu (${c.said("longest") ?? ""}) tempom pri kojem možeš govoriti cijele rečenice.`), c.t("Slow long runs build endurance with less wear.", "Spora duga trčanja grade izdržljivost uz manje trošenja."), c.t("You finished without speeding up at the end.", "Završiš bez ubrzavanja na kraju.")),
            A("run-days", c.t("Fix your running days", "Odredi dane za trčanje"), c.t(`Put ${c.num("days") ?? 3} days in the calendar, with at least one day between runs.`, `Upiši ${c.num("days") ?? 3} dana u kalendar, s bar jednim danom odmora između.`), c.t("Your body gets stronger on the days off.", "Tijelo jača u danima odmora."), c.t("The next two weeks are planned.", "Naredne dvije sedmice su isplanirane.")),
            A("shoes", c.t("Check your shoes", "Provjeri patike"), c.t("Go to a running shop and try several pairs, or check whether your current ones are worn flat.", "Otiđi u prodavnicu sportske opreme i probaj nekoliko pari, ili provjeri je li đon tvojih izlizan."), c.t("It’s the only equipment that really matters.", "To je jedina oprema koja je stvarno važna."), c.t("You have a pair you can run 30 minutes in without discomfort.", "Imaš patike u kojima možeš trčati 30 minuta bez neugodnosti.")),
          ])),
        M("step", c.t(`Reach ${step}`, `Prvi veći cilj: ${step}`), c.t("A shorter target tells you how you handle distance and nerves.", "Kraći cilj pokazuje kako podnosiš dužinu i tremu."),
          c.t(`You’ve completed ${step} at an easy pace.`, `Iza tebe je ${step}, laganim tempom.`), c.t("Longest run", "Najduže trčanje"),
          [A("long-day", c.t("Lengthen one run a week", "Jednom sedmično produži trčanje"), c.t("Add about a kilometre to the longest run. Every fourth week, cut back.", "Najdužem trčanju dodaj oko kilometar. Svake četvrte sedmice smanji."), c.t("One gradually longer run does most of the work.", "Jedno sve duže trčanje nosi najveći dio posla."), c.t(`Your longest run is close to ${step}.`, `Najduže trčanje ti je blizu: ${step}.`)),
            ...(c.is("past", "alone") ? [A("company", c.t("Find someone to run with", "Nađi društvo za trčanje"), c.t("Look for a local running club or ask one person to join your long run.", "Potraži lokalni trkački klub ili pozovi jednu osobu na dugo trčanje."), c.t("You said running alone gets hard.", "Prema tvom odgovoru, teško je trčati bez društva."), c.t("You’ve done two runs in company.", "Dva puta je bilo društva na trčanju."))] : [])]),
        ...(target > 5 ? [M("peak", marathon ? c.t("The 30-kilometre day", "Dan od 30 kilometara") : c.t("Close to full distance", "Blizu pune dužine"), c.t("This is where you test food, drink, clothes and pace, so nothing is new on race day.", "Ovdje isprobavaš hranu, piće, odjeću i tempo, da na dan trke ništa ne bude novo."),
          marathon ? c.t("You’ve run about 30 km and recovered within a few days.", "Iza tebe je oko 30 km, uz oporavak za nekoliko dana.") : c.t(`You’ve run about ${Math.round(target * 0.8)} km.`, `Iza tebe je oko ${Math.round(target * 0.8)} km.`), c.t("Longest run, and days needed to recover", "Najduže trčanje i dani oporavka"),
          [A("enter", c.t("Enter a race", "Prijavi se na trku"), c.t("Pick a race after your longest run is comfortable. Check the cut-off time and the course.", "Izaberi trku tek kad ti najduže trčanje bude ugodno. Provjeri vremenski limit i stazu."), c.t("A date turns training into preparation.", "Datum pretvara trening u pripremu."), c.t("You have a confirmed entry.", "Prijava je potvrđena.")),
            A("rehearse", c.t("Rehearse race day", "Isprobaj dan trke"), c.t("Do one long run at race time, with the same breakfast, shoes and drinks.", "Jedno dugo trčanje uradi u vrijeme trke, s istim doručkom, patikama i pićem."), c.t("Stomach and shoes cause more trouble than legs.", "Stomak i patike prave više problema nego noge."), c.t("You have a list of what worked.", "Imaš spisak onoga što se pokazalo dobrim."))])] : []),
        M("race", c.t("The start line, and the finish", "Start, pa cilj"), c.said("moment") ? c.t(`What you’re running toward: “${c.said("moment")}”.`, `Prema čemu trčiš: „${c.said("moment")}“.`) : c.t("Rest before the race is part of the training.", "Odmor prije trke je dio treninga."),
          c.t(`You’ve covered ${c.t(String(target), String(target).replace(".", ","))} km.`, `Pređeno je ${String(target).replace(".", ",")} km.`), c.t("Crossing the line, at any time", "Prolazak kroz cilj, bez obzira na vrijeme"),
          [A("taper", c.t("Cut back before the race", "Smanji trčanje pred trku"), c.t("In the last two weeks run less, sleep more and change nothing else.", "U posljednje dvije sedmice trči manje, spavaj više i ništa drugo ne mijenjaj."), c.t("You start rested, with the training still in your legs.", "Na start staješ s odmornim nogama, a trening ostaje u njima."), c.t("You arrive at the start without pain.", "Na start dolaziš bez bolova."))]),
      ],
      assumptions: present([
        c.said("longest") && known(c.t(`Longest run in the last month: ${c.said("longest")}.`, `Najduže trčanje u posljednjih mjesec dana: ${c.said("longest")}.`)),
        estimate(c.t(`From your starting point, a careful build-up often takes around ${c.span(need)}. It’s a planning figure, not a promise.`, `S tvoje početne tačke, oprezna priprema često traje oko ${c.span(need)}. To je okvir za planiranje, a ne obećanje.`)),
        assume(c.t("You recover normally between runs. If you don’t, repeat the week.", "Oporavljaš se normalno između trčanja. Ako nije tako, ponovi sedmicu.")),
      ]),
      reality: tight ? {
        text: c.t(`${c.span(months!)} is short for this distance from where you are now. Building up faster raises the risk of injury.`, `${c.span(months!).replace(/^./, (x) => x.toUpperCase())} je kratko za ovu dužinu s mjesta na kojem si sada. Brže povećavanje nosi veći rizik od povrede.`),
        instead: c.t(`In that time, aim for ${step}. The ${marathon ? "marathon" : "full distance"} stays the goal, with a later race.`, `U tom roku ciljaj na manji korak: ${step}. ${marathon ? "Maraton" : "Puna dužina"} ostaje cilj, samo na kasnijoj trci.`),
      } : null,
      care: healthCare(c),
    };
  },
  story: (c) => ({
    title: (c.facts.distanceKm ?? c.num("distance") ?? 0) > 40 ? c.t("The last kilometre is yours", "Posljednji kilometar je tvoj") : c.t("One more corner", "Još jedna krivina"),
    narrative: c.t("The street is loud, and you only hear your own steps. You remember the dark mornings, the rain, the runs you nearly skipped. Then you see the finish, and you’re still running.",
      "Ulica je glasna, a ti čuješ samo svoje korake. Sjetiš se mračnih jutara, kiše i treninga koje je bilo lako preskočiti. Onda ugledaš cilj, i još trčiš."),
    setting: "a city road race at dawn, thin mist, ordinary amateur runners of different ages and builds",
    scenes: [
      { sample: "run-1", title: c.t("Laces", "Pertle"), description: c.t("Hands tying running shoes on asphalt in low sun", "Ruke vežu patike na asfaltu pod niskim suncem"), caption: c.t("You tie them twice, as you always do.", "Vežeš ih dva puta, kao i uvijek.") },
      { sample: "run-2", title: c.t("All those evenings", "Sve one večeri"), description: c.t("A runner’s silhouette against a dusk sky reflected in water", "Silueta trkača na sumračnom nebu koje se ogleda u vodi"), caption: c.t("Nobody saw these runs. They’re the reason you’re here.", "Ova trčanja niko nije vidio. Zbog njih si ovdje.") },
      { sample: "run-3", title: c.t("In the middle of it", "Usred svega"), description: c.t("Runners on a misty road in the early morning", "Trkači na maglovitoj cesti rano ujutro"), caption: c.t("It gets hard now, and you know what to do with that.", "Sad postaje teško, a ti znaš šta s tim.") },
      { sample: "run-4", title: c.t("The line", "Cilj"), description: c.t("A runner crossing a finish line with arms raised", "Trkač prolazi kroz cilj podignutih ruku"), caption: c.t("You stop the watch, and you forget to look at it.", "Zaustaviš sat, i zaboraviš pogledati vrijeme.") },
    ],
  }),
};

/** With an eating disorder, a minor or a pregnancy, numbers do harm. */
const gentle = (c: Ctx) => c.is("limits", "food", "pregnancy") || c.flag("disordered_eating", "minor");

const weightLoss: Pack = {
  intent: "weight_loss",
  name: (c) => c.t("Feel lighter and healthier", "Lakše i zdravije tijelo"),
  slots: (c) => [
    limitsSlot(c, [["food", c.t("A difficult history with food or dieting", "Teško iskustvo s hranom ili dijetama")]]),
    { id: "reason", label: c.t("What it’s for", "Zbog čega"), kind: "many", max: 2, pivot: true, prompt: c.t("What do you hope will be different?", "Šta želiš da bude drugačije?"), hint: c.t("Choose up to two.", "Izaberi najviše dvije stvari."),
      options: opts(["energy", c.t("More energy", "Više energije")], ["clothes", c.t("Feeling good in my clothes", "Da mi je ugodno u svojoj odjeći")], ["move", c.t("Moving more easily", "Da se lakše krećem")], ["health", c.t("My doctor suggested it", "Doktor mi je to savjetovao")], ["event", c.t("There’s an event coming up", "Bliži mi se jedan događaj")]) },
    { id: "eating", label: c.t("Hardest part of the day", "Najteži dio dana"), prompt: c.t("When is eating the way you’d like hardest?", "Kada ti je najteže jesti onako kako želiš?"),
      options: opts(["evening", c.t("In the evening", "Uveče")], ["work", c.t("At work, on the go", "Na poslu, u žurbi")], ["stress", c.t("When I’m stressed or tired", "Kad mi je stresno ili kad me savlada umor")], ["drinks", c.t("Sweets and sugary drinks", "Slatkiši i zaslađena pića")], ["family", c.t("Meals with others", "Obroci u društvu")]) },
    { id: "level", label: c.t("Moving now", "Kretanje sada"), prompt: c.t("How much do you move in a normal week?", "Koliko se krećeš u običnoj sedmici?"),
      options: opts(["none", c.t("Hardly at all", "Skoro nikako")], ["some", c.t("I walk, but I don’t exercise", "Hodam, ali ne vježbam")], ["regular", c.t("I exercise every week", "Vježbam svake sedmice")]) },
    !gentle(c) && whenSlot(c, c.t("What time frame do you have in mind?", "Koji rok imaš na umu?"), [2, 4, 6]),
    momentSlot(c, c.t("What would you do more easily on that day?", "Šta bi tog dana bilo lakše?"), c.t("Playing football with my son without a break", "Igrati fudbal sa sinom bez pauze")),
  ],
  plan: (c) => {
    const soft = gentle(c);
    const kg = c.facts.kilograms, months = c.months;
    const rapid = isRapidWeightLoss(kg, months) || c.flag("rapid_weight_loss");
    const n = (x: number) => c.t(String(x), String(x).replace(".", ","));
    const swap = {
      evening: [c.t("Eat a proper dinner at a set time", "Večeraj konkretno, u određeno vrijeme"), c.t("Plan a filling dinner with protein and vegetables, then decide on one evening snack you enjoy.", "Isplaniraj zasitnu večeru s proteinima i povrćem, i jednu večernju užinu koju voliš.")],
      work: [c.t("Pack three lunches", "Spremi tri ručka"), c.t("On Sunday, prepare three simple lunches you’d actually look forward to.", "U nedjelju pripremi tri jednostavna ručka kojima ćeš se stvarno radovati.")],
      stress: [c.t("Prepare one other way to unwind", "Pripremi još jedan način da se opustiš"), c.t("Choose one thing for tired evenings: a walk, a shower, a call. Try it before you open the cupboard.", "Izaberi jednu stvar za umorne večeri: šetnju, tuširanje ili poziv. Probaj je prije nego otvoriš ormarić.")],
      drinks: [c.t("Replace one sugary drink a day", "Zamijeni jedno zaslađeno piće dnevno"), c.t("Swap one for water, tea or coffee without sugar. Leave the others for now.", "Jedno zamijeni vodom, čajem ili kafom bez šećera. Ostala za sada ne diraj.")],
      family: [c.t("Start with half a plate of vegetables", "Neka pola tanjira bude povrće"), c.t("At shared meals, fill half the plate with vegetables or salad first, then take what you like.", "Kad jedete zajedno, prvo pola tanjira napuni povrćem ili salatom, pa uzmi šta voliš.")],
    }[c.pick("eating") ?? "drinks"] ?? [c.t("Change one meal", "Promijeni jedan obrok"), c.t("Pick the meal you find hardest and prepare it ahead, three days this week.", "Izaberi obrok koji ti je najteži i pripremi ga unaprijed, tri dana ove sedmice.")];
    const food = A("one-meal", swap[0], swap[1], c.t("One change at the hardest moment does more than a strict diet.", "Jedna promjena u najtežem trenutku vrijedi više od stroge dijete."), c.t("You’ve done it on five days.", "Uradiš to pet dana."));
    const walk = A("walk", c.is("level", "regular") ? c.t("Keep your training as it is", "Zadrži treninge kakvi jesu") : c.t("Walk for twenty minutes on four days", "Hodaj po dvadeset minuta, četiri dana"), c.is("level", "regular") ? c.t("Don’t add more yet. Changing food and training at once is hard to sustain.", "Još ništa ne dodaj. Teško je istovremeno mijenjati i hranu i trening.") : c.t("After lunch or dinner, at a comfortable pace.", "Poslije ručka ili večere, ugodnim tempom."), c.t("Movement protects your muscles and improves sleep.", "Kretanje čuva mišiće i popravlja san."), c.t("It happened on four days this week.", "Bilo je četiri takva dana ove sedmice."));
    const pro = A("see-professional", c.t("Talk to a doctor or a dietitian first", "Prvo razgovaraj s doktorom ili nutricionistom"), soft ? c.t("Tell them what you’d like to change and what has been hard. Ask them to set the pace with you.", "Reci šta želiš promijeniti i šta ti je bilo teško. Zamoli ih da zajedno odredite tempo.") : c.t("Ask whether losing weight makes sense for you, and what pace is safe.", "Pitaj da li je mršavljenje za tebe dobra odluka i koji tempo je siguran."), c.t("They can see things an app can’t.", "Oni mogu vidjeti ono što aplikacija ne može."), c.t("The appointment is booked.", "Termin je zakazan."));
    return {
      summary: soft
        ? c.t("Your wellbeing comes before a number, so this plan has no weight targets.", "Tvoje zdravlje je važnije od broja, zato u ovom planu nema ciljne kilaže.")
        : c.t("The plan changes a few habits you can keep, at a pace your body can handle. There’s no strict diet in it.", "Plan mijenja nekoliko navika koje možeš zadržati, tempom koji tijelo podnosi. Nema stroge dijete."),
      milestones: [
        M("habits", c.t("Two habits that hold", "Dvije navike koje traju"), c.t("Weight follows habits, and not the other way round.", "Kilaža prati navike, a ne obrnuto."), c.t("Both habits have lasted three weeks.", "Obje navike traju tri sedmice."), c.t("Days a week you kept each habit", "Broj dana u sedmici s tom navikom"), [pro, food, walk]),
        soft
          ? M("body-back", c.t("Regular meals, more energy", "Redovni obroci, više energije"), c.t("Regular eating steadies energy and mood.", "Redovno jedenje stabilizuje energiju i raspoloženje."), c.t("You eat regular meals on most days, and nothing is forbidden.", "Većinu dana jedeš redovno i ništa nije zabranjeno."), c.t("Energy in the afternoon, from 1 to 5", "Energija popodne, od 1 do 5"), [A("regular-meals", c.t("Set your meal times", "Odredi vrijeme obroka"), c.t("Choose rough times for three meals and a snack, and agree them with your professional.", "Izaberi okvirno vrijeme za tri obroka i užinu, i dogovori ga sa stručnom osobom."), c.t("Long gaps make the next meal harder.", "Duge pauze otežavaju sljedeći obrok."), c.t("Five regular days in a week.", "Pet redovnih dana u sedmici."))])
          : M("first-change", kg && kg > 4 ? c.t("The first two to four kilos", "Prva dva do četiri kilograma") : c.t("The first visible change", "Prva vidljiva promjena"), c.t("A slower pace is easier to keep and gentler on muscle and mood.", "Sporiji tempo je lakše održati, a štedi mišiće i raspoloženje."), c.t("The monthly trend is going down, even when single days jump.", "Mjesečni trend ide prema dolje, iako pojedini dani skaču."), c.t("Weekly average, or how your clothes fit", "Sedmični prosjek ili kako ti stoji odjeća"), [A("weekly-check", c.t("Choose one weekly check", "Izaberi jednu sedmičnu provjeru"), c.t("Same day, same time: weight, waist or a pair of trousers. Don’t check daily.", "Isti dan, isto vrijeme: vaga, obim struka ili iste hlače. Ne provjeravaj svaki dan."), c.t("Daily numbers mostly show water.", "Dnevne promjene uglavnom su voda."), c.t("You have four weekly entries.", "Imaš četiri sedmična zapisa.")), A("sleep", c.t("Protect your sleep", "Čuvaj san"), c.t("Go to bed at the same time on five nights a week.", "Pet noći u sedmici idi na spavanje u isto vrijeme."), c.t("Short sleep increases hunger.", "Kratak san pojačava glad."), c.t("Two weeks with five regular nights.", "Dvije sedmice s po pet redovnih noći."))]),
        M("everyday", c.t("It works on hard days too", "Radi i kad je teško"), c.t("Holidays, stress and guests are part of life, so the plan has to include them.", "Praznici, stres i gosti su dio života, pa plan mora računati na njih."), c.t("After a difficult week, you went back to your habits without punishing yourself.", "Poslije teške sedmice vraćaš se navikama, bez kažnjavanja."), c.t("Days until you’re back in the routine", "Dani do povratka u rutinu"), [A("hard-day", c.t("Write your plan for a hard day", "Napiši plan za težak dan"), c.t("One meal, one walk and one thing you say to yourself instead of “I’ve ruined it”.", "Jedan obrok, jedna šetnja i jedna rečenica umjesto „sve je propalo“."), c.t("One bad day changes nothing. Quitting does.", "Jedan loš dan ne mijenja ništa. Odustajanje mijenja."), c.t("It’s written down where you’ll see it.", "Zapisan je na mjestu gdje ćeš ga vidjeti."))]),
        M("stay", c.said("moment") ? c.t("The day you described", "Dan iz tvog opisa") : c.t("You keep it without thinking about it", "Traje i kad ne misliš o tome"), c.said("moment") ? `${c.t("Your words", "Tvoje riječi")}: ${c.quote(c.said("moment"))}.` : c.t("Staying there matters more than getting there fast.", "Važnije je ostati tu nego brzo stići."), c.t("Your habits have held for three months.", "Navike traju tri mjeseca."), c.t("Months with the same routine", "Mjeseci s istom rutinom"), [A("review", c.t("Look back with your doctor or dietitian", "Pogledaj unazad s doktorom ili nutricionistom"), c.t("Go through what changed and decide together whether to go on or stay where you are.", "Prođite šta se promijenilo i zajedno odlučite da li nastaviti ili ostati tu."), c.t("At some point, staying is the goal.", "U jednom trenutku, cilj je ostati gdje jesi."), c.t("You’ve agreed what comes next.", "Dogovoreno je šta dalje."))]),
      ],
      assumptions: present([
        !soft && !!kg && known(c.t(`You named ${n(kg)} kg as your goal.`, `Tvoj cilj je ${n(kg)} kg.`)),
        !soft && estimate(c.t("General guidance is often around half a kilo to one kilo a week. Your doctor may suggest something else.", "Opće preporuke su često oko pola do jednog kilograma sedmično. Doktor ti može preporučiti drugačije.")),
        c.said("eating") && known(c.t(`Hardest part of the day: ${c.said("eating")}.`, `Najteži dio dana: ${c.said("eating")}.`)),
        assume(c.t("We don’t know your weight, height or medical history, so we can’t say whether this goal is right for you.", "Ne znamo tvoju kilažu, visinu ni zdravstvenu historiju, pa ne možemo reći da li je ovaj cilj za tebe.")),
      ]),
      reality: soft ? null : rapid && kg && months ? {
        text: c.t(`${n(kg)} kg in ${c.span(months)} is faster than general guidance suggests. That pace usually costs muscle and energy, and the weight tends to return.`, `${n(kg)} kg za ${c.span(months)} je brže od općih preporuka. Takav tempo obično troši mišiće i energiju, a kilogrami se često vrate.`),
        instead: c.t(`A safer first step is up to ${MAX_KG_PER_MONTH} kg in the first month, and often less. The ${n(kg)} kg stay your goal, with roughly ${Math.ceil(kg)} to ${Math.ceil(kg * 2)} weeks to get there.`, `Sigurniji prvi korak je do ${MAX_KG_PER_MONTH} kg u prvom mjesecu, a često i manje. Cilj od ${n(kg)} kg ostaje, uz okvirno ${Math.ceil(kg)} do ${Math.ceil(kg * 2)} sedmica.`),
      } : null,
      care: present([
        soft && !c.flag("minor") && c.t("If food takes up a lot of your thoughts, you deserve support from a doctor or a therapist. You don’t have to solve this alone.", "Ako ti hrana zauzima puno misli, zaslužuješ podršku doktora ili terapeuta. Ne moraš to rješavati bez pomoći."),
        !soft && c.t("Don’t skip meals or go on very low-calorie diets. Pills and “detox” products aren’t part of this plan.", "Ne preskači obroke i izbjegavaj dijete s vrlo malo kalorija. Tablete i „detoks“ proizvodi nisu dio ovog plana."),
        ...healthCare(c),
      ]).slice(0, 4),
    };
  },
  story: (c) => ({
    title: gentle(c) ? c.t("At ease again", "Ponovo u svom ritmu") : c.t("Lighter steps", "Lakši korak"),
    narrative: c.t("Nobody claps. The day is simply easier. You cook something you like, go out after dinner because you want to, and come home feeling good in your own skin.",
      "Nema aplauza. Dan je jednostavno lakši. Skuhaš nešto što voliš, poslije večere izađeš jer ti se izlazi, i vratiš se kući s dobrim osjećajem u svojoj koži."),
    setting: "a normal home and neighbourhood, shared food, evening walks; never show body shape, scales or before-and-after comparisons",
    scenes: [
      { sample: "eat-1", title: c.t("Your kitchen", "Tvoja kuhinja"), description: c.t("A person preparing vegetables in a bright kitchen", "Osoba priprema povrće u svijetloj kuhinji"), caption: c.t("You’re cooking what you like. Nothing on the table is forbidden.", "Kuhaš ono što voliš. Na stolu nema ničeg zabranjenog.") },
      { sample: "eat-2", title: c.t("After dinner", "Poslije večere"), description: c.t("A person walking down a quiet road in autumn", "Osoba hoda mirnom cestom u jesen"), caption: c.t("The walk is no longer a task. It’s your part of the day.", "Šetnja više nije zadatak. To je tvoj dio dana.") },
      { sample: "eat-3", title: c.t("Together", "Zajedno"), description: c.t("A family cycling down a sunlit avenue of trees", "Porodica vozi bicikle osunčanom alejom"), caption: c.t("You say “let’s go” before anyone else does.", "Ovaj put ti kažeš „idemo“.") },
      { sample: "fit-4", title: c.t("Light", "Lakoća"), description: c.t("Two people on a grassy hill under a wide sky", "Dvoje ljudi na travnatom brdu pod širokim nebom"), caption: c.t("You’re thinking about the view, not about yourself.", "Misliš na pogled, a ne na sebe.") },
    ],
  }),
};

const wellbeing: Pack = {
  intent: "wellbeing",
  name: (c) => c.t("Feel healthier", "Zdraviji život"),
  slots: (c) => [
    !c.flag("addiction") && !c.flag("medical") && { id: "focus", label: c.t("What first", "Šta prvo"), pivot: true, prompt: c.t("What would you most like to feel different?", "Šta najviše želiš da bude drugačije?"),
      options: opts(["sleep", c.t("Sleep better", "Da bolje spavam")], ["stress", c.t("Feel calmer", "Da mi bude mirnije")], ["energy", c.t("Have more energy", "Da imam više energije")], ["food", c.t("Eat better", "Da se bolje hranim")]) },
    { id: "length", label: c.t("How long", "Koliko dugo"), prompt: c.t("How long has it been like this?", "Koliko dugo je već tako?"), options: opts(["new", c.t("A few weeks", "Nekoliko sedmica")], ["months", c.t("A few months", "Nekoliko mjeseci")], ["years", c.t("Years", "Godinama")]) },
    { id: "tried", label: c.t("Tried so far", "Do sada isprobano"), prompt: c.t("What has helped before, even a little?", "Šta je već pomoglo, makar malo?"), options: opts(["routine", c.t("A fixed routine", "Stalan ritam")], ["people", c.t("Doing it with someone", "Kad to radim s nekim")], ["pro", c.t("Professional help", "Stručna pomoć")], ["nothing", c.t("I haven’t tried much yet", "Još nije puno toga isprobano")]) },
    { id: "minutes", label: c.t("Time each day", "Vrijeme u danu"), prompt: c.t("How much time could you give it on a normal day?", "Koliko vremena možeš odvojiti običnim danom?"), options: opts(["5", c.t("5 minutes", "5 minuta")], ["15", c.t("15 minutes", "15 minuta")], ["30", c.t("Half an hour", "Pola sata")]) },
    momentSlot(c, c.t("What would a good day look like?", "Kako bi izgledao jedan dobar dan?"), c.t("I wake up without an alarm and have breakfast in peace", "Budim se bez alarma i doručkujem na miru")),
  ],
  plan: (c) => {
    const quit = c.flag("addiction"), medical = c.flag("medical");
    const focus = c.pick("focus") ?? (quit ? "quit" : "energy");
    const min = c.num("minutes") ?? 15;
    const small = {
      sleep: c.t("Set one wake-up time for all seven days, and leave the phone outside the bedroom.", "Odredi jedno vrijeme buđenja za svih sedam dana, a telefon ostavi van spavaće sobe."),
      stress: c.t(`Take ${min} minutes a day without a screen: a walk, breathing slowly or sitting outside.`, `Odvoji ${min} minuta dnevno bez ekrana: šetnja, sporo disanje ili sjedenje vani.`),
      energy: c.t(`Go outside for ${min} minutes before noon, every day.`, `Svaki dan prije podne izađi vani na ${min} minuta.`),
      food: c.t("Add one portion of vegetables to a meal you already eat.", "Dodaj jednu porciju povrća uz obrok koji već jedeš."),
      quit: c.t("Choose the one moment in the day when the urge is weakest, and skip it there first.", "Izaberi trenutak u danu kad je želja najslabija i prvo tu preskoči."),
    }[focus] ?? c.t(`Give it ${min} minutes a day, always at the same time.`, `Odvoji ${min} minuta dnevno, uvijek u isto vrijeme.`);
    const pro = A("ask-doctor", quit ? c.t("Ask for help with quitting", "Potraži pomoć za prestanak") : c.t("Mention it to your doctor", "Reci doktoru šta te muči"), quit ? c.t("Talk to your doctor or a support line about what makes quitting easier. With alcohol or drugs, don’t stop suddenly without medical advice.", "Pitaj doktora ili savjetovalište šta olakšava prestanak. Kod alkohola ili droga nemoj naglo prestati bez savjeta doktora.") : c.t("Say how long it has lasted and how it affects your day.", "Reci koliko dugo traje i kako ti utiče na dan."), quit ? c.t("People who get support have a better chance than those who go alone.", "Uz podršku su izgledi bolji nego bez nje.") : c.t("Tiredness, poor sleep and low mood can have causes that need treatment.", "Umor, loš san i potištenost mogu imati uzrok koji treba liječiti."), c.t("You have an appointment or an answer.", "Imaš termin ili odgovor."));
    return {
      summary: medical ? c.t("Your treatment belongs to your doctor. This plan only supports the everyday part.", "Liječenje vodi tvoj doktor. Ovaj plan pomaže samo u svakodnevnom dijelu.") : c.t("One small change at a time, so you can tell what helps.", "Jedna mala promjena u isto vrijeme, da možeš vidjeti šta pomaže."),
      milestones: [
        M("notice", c.t("You see the pattern", "Vidiš obrazac"), c.t("A week of notes shows what sets it off.", "Sedmica bilješki pokaže šta to pokreće."), c.t("You can name two things that make it better or worse.", "Možeš navesti dvije stvari koje pomažu ili odmažu."), c.t("Days with a note", "Dani s bilješkom"), [
          ...(medical || quit || c.is("length", "months", "years") ? [pro] : []),
          A("notes", c.t("Write one line a day for a week", "Sedam dana zapiši po jednu rečenicu"), c.t("Each evening: how was today, from 1 to 5, and what stood out?", "Svako veče: kakav je bio dan, od 1 do 5, i šta se izdvojilo?"), c.t("Memory keeps the worst days. Notes keep all of them.", "Pamćenje čuva najgore dane, a bilješke sve."), c.t("Seven lines are written.", "Zapisano je sedam rečenica.")),
          A("one-change", c.t("Start one small change", "Uvedi jednu malu promjenu"), small, c.t("It’s small enough to survive a bad day.", "Dovoljno je mala da preživi i loš dan."), c.t("You’ve done it on five of seven days.", "Uradiš to pet od sedam dana.")),
          A("tell", c.t("Tell one person", "Reci jednoj osobi"), c.t("Tell someone close what you’re changing and ask them to check in on Sunday.", "Reci nekom bliskom šta mijenjaš i zamoli da te pita u nedjelju."), c.t("It’s easier to continue when someone asks.", "Lakše je nastaviti kad neko pita."), c.t("Someone knows, and you’ve agreed a day.", "Neko zna i dan je dogovoren.")),
        ].slice(0, 4)),
        M("steady", c.t("The change holds for a month", "Promjena traje mjesec dana"), c.t("Only a month shows whether something helps you.", "Tek mjesec dana pokaže da li ti nešto pomaže."), c.t("You’ve kept it on most days for four weeks.", "Četiri sedmice je tu većinu dana."), c.t("Your average mark, compared with week one", "Prosječna ocjena u odnosu na prvu sedmicu"), [A("compare", c.t("Compare week four with week one", "Uporedi četvrtu sedmicu s prvom"), c.t("Look at both sets of notes. Keep what helped, drop what didn’t.", "Pogledaj obje sedmice bilješki. Zadrži šta pomaže, izbaci ostalo."), c.t("You decide on evidence.", "Odlučuješ na osnovu dokaza."), c.t("You’ve chosen what stays.", "Znaš šta ostaje."))]),
        M("second", c.t("You add the next one", "Dodaješ sljedeću"), c.t("With one habit in place, there’s room for another.", "Kad je jedna navika tu, ima mjesta za drugu."), c.t("Two habits run side by side.", "Dvije navike idu zajedno."), c.t("Good days per week", "Dobri dani u sedmici"), [A("next-habit", c.t("Choose the second change", "Izaberi drugu promjenu"), c.t("Pick the one that supports the first, for example light in the morning for better sleep.", "Izaberi onu koja pomaže prvoj, na primjer jutarnje svjetlo za bolji san."), c.t("Habits that support each other last longer.", "Navike koje se podržavaju traju duže."), c.t("It has lasted two weeks.", "Traje dvije sedmice."))]),
        M("normal", c.t("Good days are normal", "Dobri dani su obični dani"), c.said("moment") ? `${c.t("Your picture of it", "Tvoja slika")}: ${c.quote(c.said("moment"))}.` : c.t("The aim is a life you don’t have to manage every hour.", "Cilj je život kojim ne moraš upravljati svaki sat."), c.t("You have more good days than bad ones in a month.", "U mjesecu je više dobrih dana nego loših."), c.t("Good days in the last thirty", "Dobri dani u posljednjih trideset"), [A("fallback", c.t("Decide what you’ll do when it slips", "Odredi šta radiš kad popusti"), c.t("Write one sentence: “If it’s bad for more than two weeks, I’ll call …”", "Napiši jednu rečenicu: „Ako bude loše duže od dvije sedmice, zvaću…“"), c.t("It’s easier to decide now than on a bad day.", "Lakše je odlučiti sada nego na loš dan."), c.t("There’s a name in that sentence.", "U toj rečenici je nečije ime."))]),
      ],
      assumptions: present([c.said("length") && known(c.t(`It has been like this for: ${c.said("length")}.`, `Traje: ${c.said("length")}.`)), assume(c.t("We can’t tell causes from a few answers, so the plan stays with safe, everyday changes.", "Iz nekoliko odgovora ne možemo znati uzrok, pa se plan drži sigurnih, svakodnevnih promjena."))]),
      reality: null,
      care: [...healthCare(c), c.t("If you feel low most days or can’t manage everyday things, please talk to a doctor soon.", "Ako ti je teško većinu dana ili ne možeš obavljati svakodnevne stvari, javi se doktoru što prije.")].slice(0, 4),
    };
  },
  story: (c) => ({
    title: c.is("focus", "sleep") ? c.t("A whole night", "Cijela noć") : c.is("focus", "stress") ? c.t("Quiet on the inside", "Mir iznutra") : c.t("A good, ordinary day", "Dobar, običan dan"),
    narrative: c.t("Nothing special happens. You wake up, and the day doesn’t feel heavy. There’s time for breakfast. In the evening you notice you haven’t counted the hours.", "Ne dešava se ništa posebno. Probudiš se i dan nije težak. Ima vremena za doručak. Uveče primijetiš da nije bilo brojanja sati."),
    setting: "a calm home, morning light, small everyday rituals, an undramatic life",
    scenes: [
      { sample: "lifestyle-2", title: c.t("Slow morning", "Sporo jutro"), description: c.t("A mug and a book in morning light by a window", "Šolja i knjiga na jutarnjem svjetlu uz prozor"), caption: c.t("The coffee is still warm when you finish the page.", "Kafa je još topla kad završiš stranicu.") },
      { sample: "eat-2", title: c.t("Air", "Zrak"), description: c.t("A person walking down a quiet road in autumn", "Osoba hoda mirnom cestom u jesen"), caption: c.t("You leave the phone at home, and nothing happens.", "Telefon ostane kod kuće, i ne desi se ništa.") },
      { sample: "sav-2", title: c.t("A pause", "Pauza"), description: c.t("A person with a cup on a small balcony with plants", "Osoba sa šoljom na malom balkonu s biljkama"), caption: c.t("Ten minutes that belong to nobody else.", "Deset minuta koje su samo tvoje.") },
      { sample: "hom-3", title: c.t("Evening", "Veče"), description: c.t("A person reading at home among plants", "Osoba čita kod kuće među biljkama"), caption: c.t("The day is over, and there’s something of you left.", "Dan je gotov, a ti još imaš snage za sebe.") },
    ],
  }),
};

export const healthPacks: Pack[] = [fitness, runEvent, weightLoss, wellbeing];
