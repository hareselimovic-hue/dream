import { plain } from "@/i18n/locale";
import { INSTRUMENTS, languageName } from "@/modules/goal-intelligence/subjects";
import { A, assume, estimate, known, M, momentSlot, opts, present, whenSlot, type Ctx, type Pack, type StoryPlan } from "./kit";

const minutesSlot = (c: Ctx) => ({
  id: "minutes", label: c.t("Time each day", "Vrijeme u danu"),
  prompt: c.t("How much time could you find on most days?", "Koliko vremena možeš naći većinu dana?"),
  options: opts(["10", c.t("10 minutes", "10 minuta")], ["20", c.t("20 minutes", "20 minuta")], ["45", c.t("45 minutes or more", "45 minuta ili više")], ["weekend", c.t("Only at weekends", "Samo vikendom")]),
});

const rhythm = (c: Ctx) => (c.is("minutes", "weekend") ? c.t("two weekend sessions of 45 minutes", "dva termina od 45 minuta vikendom") : c.t(`${c.num("minutes") ?? 15} minutes a day, five days a week`, `${c.num("minutes") ?? 15} minuta dnevno, pet dana u sedmici`));

const learnLanguage: Pack = {
  intent: "learn_language",
  name: (c) => { const l = languageName(c.facts.subject, c.loc); return c.facts.subject ? c.t(`Learn ${l.name}`, `Naučiti ${l.name}`) : c.t("Learn a new language", "Naučiti novi jezik"); },
  slots: (c) => {
    const l = languageName(c.facts.subject, c.loc);
    return [
      !c.facts.subject && { id: "language", label: c.t("Language", "Jezik"), kind: "text", prompt: c.t("Which language is it?", "Koji je to jezik?"), placeholder: c.t("Spanish", "Španski") },
      { id: "use", label: c.t("What you need it for", "Za šta ti treba"), pivot: true, prompt: c.t(`What do you want to do ${l.inIt}?`, `Šta želiš moći ${l.inIt}?`), options: opts(["talk", c.t("Talk to people when I travel", "Pričati s ljudima na putovanju")], ["family", c.t("Speak with family or a partner", "Pričati s porodicom ili partnerom")], ["work", c.t("Use it at work", "Koristiti ga na poslu")], ["live", c.t("Live there", "Živjeti tamo")], ["culture", c.t("Films, books and music without subtitles", "Filmove, knjige i muziku bez prevoda")]) },
      c.facts.fromScratch ? false : { id: "level", label: c.t("Level now", "Nivo sada"), pivot: true, prompt: c.t("Where are you now?", "Gdje si sada?"), options: opts(["zero", c.t("At the very beginning", "Na samom početku")], ["words", c.t("I know some words and phrases", "Znam poneku riječ i frazu")], ["understand", c.t("I understand a lot, but don’t speak", "Puno razumijem, ali ne pričam")], ["speak", c.t("I speak, with mistakes", "Pričam, s greškama")]) },
      minutesSlot(c),
      c.is("use", "work", "live") ? { id: "proof", label: c.t("Certificate", "Certifikat"), prompt: c.t("Do you need a certificate?", "Treba li ti certifikat?"), options: opts(["yes", c.t("Yes, a recognised one", "Da, priznat certifikat")], ["no", c.t("No, I just need to manage", "Ne, važno je da se snađem")], ["unsure", c.t("I don’t know yet", "Još ne znam")]) } : whenSlot(c, c.t("Is there a date you’re learning for?", "Ima li datum za koji učiš?"), [3, 6, 12]),
      momentSlot(c, c.t(`What’s the first thing you’d like to say ${l.inIt}, and to whom?`, `Šta bi bilo prvo što želiš reći ${l.inIt}, i kome?`), c.t("Order dinner for the whole table, without pointing", "Naručiti večeru za cijeli sto, bez pokazivanja prstom")),
    ];
  },
  plan: (c) => {
    const l = c.facts.subject ? languageName(c.facts.subject, c.loc) : c.own("language") ? { name: c.own("language")!, inIt: c.t("in the language", "na tom jeziku") } : languageName(undefined, c.loc);
    const zero = c.facts.fromScratch || c.is("level", "zero", "words") || !c.said("level");
    const silent = c.is("level", "understand");
    const topic = ({ talk: c.t("ordering, asking the way and small talk", "naručivanje, pitanje za put i kratak razgovor"), family: c.t("the everyday things you talk about at home", "svakodnevne stvari o kojima pričate kod kuće"), work: c.t("introducing yourself, a short call and an email from your job", "predstavljanje, kratak poziv i mail iz tvog posla"), live: c.t("a doctor’s visit, a flat viewing and an office counter", "odlazak doktoru, razgledanje stana i šalter"), culture: c.t("one film scene, one song and one page of a book", "jedna scena iz filma, jedna pjesma i jedna stranica knjige") } as Record<string, string>)[c.pick("use") ?? "talk"] ?? c.own("use") ?? c.t("your own topic", "tvoja tema");
    const tight = c.months !== undefined && c.months <= 3 && zero;
    return {
      summary: zero ? c.t(`You start with sentences you’ll really use: ${topic}. Grammar follows as you need it.`, `Krećeš od rečenica koje ćeš stvarno koristiti: ${topic}. Gramatika dolazi usput.`) : silent ? c.t("You already understand a lot, so this plan is mostly about speaking.", "Već puno razumiješ, pa je ovaj plan najviše o govoru.") : c.t("You already speak. The plan makes you more precise in the situations that matter to you.", "Već pričaš. Plan gradi sigurnost u situacijama koje su ti važne."),
      milestones: [
        M("start", zero ? c.t("Your first fifty sentences", "Prvih pedeset rečenica") : c.t("Speaking every week", "Pričaš svake sedmice"), zero ? c.t("Whole sentences can be used right away. Single words can’t.", "Cijelu rečenicu možeš odmah upotrijebiti, a samu riječ teško.") : c.t("Speaking improves only by speaking.", "Govor se popravlja samo govorom."), zero ? c.t("You can say them aloud without looking.", "Možeš ih izgovoriti naglas bez gledanja.") : c.t("You’ve had four conversations in a month.", "Iza tebe su četiri razgovora u mjesec dana."), zero ? c.t("Sentences you say without looking", "Rečenice koje govoriš bez gledanja") : c.t("Minutes of speaking per week", "Minuta govora sedmično"), [
          zero ? A("ten-sentences", c.t("Choose your first ten sentences", "Izaberi svojih prvih deset rečenica"), c.t(`Topic: ${topic}. Find them in a course or ask a speaker, listen, and repeat them aloud.`, `Tema: ${topic}. Nađi ih u kursu ili pitaj nekog ko govori jezik, poslušaj i ponovi naglas.`), c.t("What you’ll use this month stays in your memory.", "Ono što koristiš ovog mjeseca ostaje u pamćenju."), c.t("You can say all ten without notes.", "Svih deset možeš reći bez papira."))
            : A("record", c.t("Record yourself for two minutes", "Snimi se dvije minute"), c.t(`Talk about ${topic}. Don’t stop to correct yourself. Note three places where you got stuck.`, `Pričaj na temu: ${topic}. Ne zaustavljaj se zbog grešaka. Zapiši tri mjesta gdje je zapelo.`), c.t("Those three places are your next lessons.", "Ta tri mjesta su tvoje sljedeće lekcije."), c.t("You have the recording and three notes.", "Imaš snimak i tri bilješke.")),
          A("slot", c.t("Give it a fixed place in your day", "Daj mu stalno mjesto u danu"), c.t(`Plan for ${rhythm(c)}. Attach it to something you already do, such as coffee or the bus.`, `Plan: ${rhythm(c)}. Veži ga za nešto što već radiš, na primjer kafu ili vožnju.`), c.t("Short and frequent works better for memory than long and rare.", "Za pamćenje je bolje kratko i često nego dugo i rijetko."), c.t("You’ve kept it for a week.", "Traje već sedmicu.")),
          A("speaker", c.t("Find one person to talk to", "Nađi jednu osobu za razgovor"), c.t("A tutor, a language exchange or an acquaintance. Agree on one half-hour.", "Nastavnik, razmjena jezika ili neko poznat. Dogovorite jednih pola sata."), silent ? c.t("You understand but don’t speak, so this matters most for you.", "Razumiješ, a ne pričaš, pa ti je ovo najvažnije.") : c.t("A real person gives you a reason to prepare.", "Stvarna osoba ti daje razlog da se pripremiš."), c.t("The first half-hour is agreed.", "Prvih pola sata je dogovoreno.")),
        ]),
        M("talk", c.t("Your first real conversation", "Prvi pravi razgovor"), c.t("Ten minutes of getting by changes how you see yourself in the language.", "Deset minuta snalaženja promijeni tvoj osjećaj za jezik."), c.t("You’ve talked for ten minutes without switching languages.", "Deset minuta razgovora bez prelaska na drugi jezik."), c.t("Minutes without switching", "Minute bez prelaska na drugi jezik"), [
          A("rescue", c.t("Learn five rescue phrases", "Nauči pet fraza za spas"), c.t("“Could you say that again?”, “more slowly, please”, “how do you say…?” and two of your own.", "„Možete li ponoviti?“, „sporije, molim“, „kako se kaže…?“ i dvije svoje."), c.t("They keep a conversation going when a word is missing.", "Održe razgovor kad ti riječ nedostaje."), c.t("You’ve used three of them with someone.", "Tri su iskorištene u razgovoru.")),
          A("input", c.t("Listen to something you like", "Slušaj nešto što voliš"), c.t("Ten minutes a day: a podcast for learners, a series or songs. First with text, then without.", "Deset minuta dnevno: podcast za učenike, serija ili pjesme. Prvo s tekstom, pa bez."), c.t("Your ear has to get used to the speed.", "Uho se mora naviknuti na brzinu."), c.t("You understand one episode without reading.", "Jednu epizodu razumiješ bez čitanja.")),
        ]),
        M("own-topic", c.t(`You manage your own topic`, `Snalaziš se u svojoj temi`), c.t(`The topic you chose: ${topic}.`, `Tema koju želiš: ${topic}.`), c.t("You’ve handled one real situation in the language.", "Jedna stvarna situacija je riješena na tom jeziku."), c.t("Real situations handled", "Riješene stvarne situacije"), [
          c.is("proof", "yes") ? A("mock-exam", c.t("Take one mock exam", "Uradi jedan probni ispit"), c.t("Find out which certificate your employer or institution accepts, then try an official sample test.", "Saznaj koji certifikat priznaje poslodavac ili ustanova, pa uradi zvanični probni test."), c.t("Certificates have different rules and expiry dates.", "Certifikati imaju različita pravila i rokove važenja."), c.t("You know your result and your weakest part.", "Znaš rezultat i svoj najslabiji dio."))
            : A("real-use", c.t("Use it once where it counts", "Upotrijebi ga jednom gdje je važno"), c.t("Write a message, make a call or order in the language. Prepare, then do it.", "Napiši poruku, nazovi ili naruči na tom jeziku. Pripremi se, pa uradi."), c.t("Real use shows you what to learn next.", "Stvarna upotreba pokaže šta dalje učiti."), c.t("They understood you, and you got the answer you needed.", "Druga strana te razumije i dobijaš odgovor koji ti treba.")),
        ]),
        M("natural", c.t("The language is part of your life", "Jezik je dio tvog života"), c.said("moment") ? `${c.t("What you wanted to say", "Šta želiš reći")}: ${c.quote(c.said("moment"))}.` : c.t("From here on, you use it instead of studying it.", "Odavde ga koristiš, a ne samo učiš."), c.t("You spend an hour a week in the language because you enjoy it.", "Sat sedmično provodiš na tom jeziku jer uživaš."), c.t("Hours per week in the language, by choice", "Sati sedmično na tom jeziku, iz užitka"), [A("ritual", c.t("Choose a lasting ritual", "Izaberi stalan ritual"), c.t("A weekly call, a book club, a series evening. Something that would be missed if it stopped.", "Sedmični poziv, čitalački klub, veče serija. Nešto što bi nedostajalo da prestane."), c.t("A language you don’t use fades.", "Jezik koji ne koristiš blijedi."), c.t("It has happened four times.", "Četiri puta je održan."))]),
      ],
      assumptions: present([known(c.t(`Language: ${l.name}. Pace: ${rhythm(c)}.`, `Jezik: ${l.name}. Tempo: ${rhythm(c)}.`)), c.said("level") && known(c.t(`Level now: ${c.said("level")}.`, `Nivo sada: ${c.said("level")}.`)), estimate(c.t("How fast you progress depends on the language, your practice and what you already speak, so there’s no date by level.", "Brzina zavisi od jezika, vježbe i jezika koje već znaš, pa uz nivoe nema datuma."))]),
      reality: tight ? { text: c.t(`In ${c.span(c.months!)} from the beginning you can learn to get by, but not to speak freely about everything.`, `Za ${c.span(c.months!)}, od početka, možeš naučiti da se snađeš, ali ne i slobodno pričati o svemu.`), instead: c.t(`Aim for ten minutes of conversation on one topic: ${topic}. Speaking freely stays the goal.`, `Ciljaj na deset minuta razgovora o jednoj temi: ${topic}. Slobodan govor ostaje cilj.`) } : null,
      care: [],
    };
  },
  story: (c) => {
    const l = languageName(c.facts.subject, c.loc); const italian = c.facts.subject === "italian";
    return {
      title: c.t("You didn’t translate it in your head", "Bez prevođenja u glavi"),
      narrative: c.t(`Someone says something fast ${l.inIt}, and you laugh a second later than the others. Then not even that second. You only notice on the way home that you’d been speaking for an hour.`, `Neko brzo kaže nešto ${l.inIt}, i nasmiješ se sekundu poslije ostalih. Onda nestane i ta sekunda. Tek na putu kući primijetiš da je razgovor trajao cijeli sat.`),
      setting: `everyday life ${italian ? "in an ordinary Italian town" : `among people who speak ${languageName(c.facts.subject, "en").name}`}, cafés and streets, conversation, warm natural light`,
      scenes: [
        { sample: "lan-1", title: c.t("The first notebook", "Prva sveska"), description: c.t("Headphones and a notebook on a wooden table", "Slušalice i sveska na drvenom stolu"), caption: c.t("The first page has more corrections than words.", "Na prvoj stranici je više ispravki nego riječi.") },
        italian ? { sample: "lan-2", title: c.t("The street", "Ulica"), description: c.t("A narrow Italian street with yellow and ochre houses", "Uska italijanska ulica sa žutim i oker kućama"), caption: c.t("You read the signs before you notice you’re reading.", "Čitaš natpise prije nego primijetiš da čitaš.") }
          : { sample: "travel-1", title: c.t("On the way", "Na putu"), description: c.t("Green countryside through a train window", "Zeleni krajolik kroz prozor voza"), caption: c.t("The announcement comes, and you understand it.", "Čuješ najavu na razglasu, i razumiješ je.") },
        { sample: "lan-4", title: c.t("“The usual?”", "„Kao i obično?“"), description: c.t("A person talking to someone behind a counter", "Osoba razgovara s nekim za pultom"), caption: c.t("You order for everyone, and nobody answers in English.", "Naručiš za sve, i niko ti ne odgovori na engleskom.") },
        { sample: "lan-3", title: c.t("An hour later", "Sat kasnije"), description: c.t("Two people in conversation at a café table", "Dvije osobe u razgovoru za stolom kafića"), caption: c.t("You’re telling a story, and they’re waiting for the end.", "Pričaš priču, a oni čekaju kraj.") },
      ],
    };
  },
};

const learnInstrument: Pack = {
  intent: "learn_instrument",
  name: (c) => { const i = INSTRUMENTS[c.facts.subject ?? ""]; return i ? c.t(`Play the ${i.en}`, `Svirati ${i.acc}`) : c.t("Play an instrument", "Svirati instrument"); },
  slots: (c) => {
    const i = INSTRUMENTS[c.facts.subject ?? ""];
    return [
      { id: "access", label: c.t("Instrument", "Instrument"), pivot: true, prompt: i ? c.t(`Do you have ${i.article}${i.en} to practise on?`, `Imaš li ${i.acc} za vježbanje?`) : c.t("Do you have an instrument to practise on?", "Imaš li instrument za vježbanje?"), options: opts(["yes", c.t("Yes, at home", "Da, kod kuće")], ["elsewhere", c.t("I can use one somewhere", "Mogu vježbati kod nekoga")], ["no", c.t("Not yet", "Još ne")]) },
      !c.facts.fromScratch && { id: "level", label: c.t("Experience", "Iskustvo"), prompt: c.t("Have you played before?", "Imaš li već neko iskustvo u sviranju?"), options: opts(["never", c.t("Never", "Nikakvo")], ["child", c.t("As a child, long ago", "Iz djetinjstva, davno")], ["other", c.t("I play something else", "Sviram nešto drugo")], ["bit", c.t("A few songs", "Nekoliko pjesama")]) },
      { id: "music", label: c.t("Music you want to play", "Muzika koju želiš svirati"), kind: "text", prompt: c.t("Which song would you most like to play?", "Koju pjesmu bi ti bilo najdraže odsvirati?"), placeholder: c.t("The one my grandfather used to hum", "Onu koju je dedo pjevušio") },
      minutesSlot(c),
      { id: "teacher", label: c.t("Learning with", "Način učenja"), prompt: c.t("How would you like to learn?", "Kako želiš učiti?"), options: opts(["teacher", c.t("With a teacher", "S nastavnikom")], ["online", c.t("On my own, with videos or an app", "Kroz video ili aplikaciju, u svom ritmu")], ["mix", c.t("A bit of both", "Malo jedno, malo drugo")]) },
      momentSlot(c, c.t("Who’s in the room when you play it?", "Ko je u sobi kad to sviraš?"), c.t("Only my daughter, half asleep on the sofa", "Samo moja kćerka, u polusnu na kauču")),
    ];
  },
  plan: (c) => {
    const i = INSTRUMENTS[c.facts.subject ?? ""]; const en = i?.en ?? "instrument", nom = i?.nom ?? "instrument", acc = i?.acc ?? "instrument";
    const no = c.is("access", "no"), back = c.is("level", "child", "bit"); const song = c.said("music");
    const keys = c.facts.subject === "piano";
    return {
      summary: back ? c.t("Your hands remember more than you think. You begin with something you used to play.", "Ruke pamte više nego što misliš. Krećeš od nečeg što ti je već poznato.") : song ? c.t(`Everything here leads to one song: “${song}”.`, `Sve ovdje vodi do jedne pjesme: „${song}“.`) : c.t("You begin with short, daily playing and one easy piece.", "Krećeš s kratkim, redovnim sviranjem i jednim lakim komadom."),
      milestones: [
        M("sit", c.t("You sit down to play without persuading yourself", "Sviranje postaje dio dana"), c.t("In the first month, coming back matters more than playing well.", "U prvom mjesecu je važnije vraćati se nego svirati dobro."), c.t("You’ve played on twenty days in a month.", "Bar dvadeset dana u mjesecu je bilo sviranja."), c.t("Days with playing per month", "Dani sviranja u mjesecu"), [
          no ? A("get-instrument", c.t(`Try before you buy: the ${en}`, `Prvo probaj, pa kupi: ${nom}`), keys ? c.t("Rent or borrow a digital piano with 88 weighted keys, or ask a music school for a practice room.", "Iznajmi ili posudi digitalni klavir s 88 otežanih tipki, ili pitaj muzičku školu za prostoriju za vježbu.") : c.t("Ask a shop or a music school about renting or a used one, and have someone who plays check it.", "Pitaj prodavnicu ili muzičku školu za najam ili polovan, i neka ga provjeri neko ko svira."), c.t("Renting lets you begin without a big expense.", "Najam ti dopušta početak bez velikog troška."), c.t("You have something to practise on for three months.", "Imaš na čemu vježbati tri mjeseca."))
            : A("place", c.t(`Leave the ${en} out, ready to play`, `Neka ${nom} uvijek ${c.facts.subject === "drums" ? "budu" : "bude"} na dohvat ruke`), c.t("Open, tuned, with a chair and the music in place.", "Spremno za sviranje, naštimano, sa stolicom i notama na mjestu."), c.t("Every step you remove makes it easier to start.", "Svaka prepreka manje olakšava početak."), c.t("You can start playing within a minute.", "Možeš početi svirati u roku od minute.")),
          A("first-lesson", c.is("teacher", "online") ? c.t("Choose one course and stay with it", "Izaberi jedan kurs i ostani na njemu") : c.t("Book a trial lesson", "Zakaži probni čas"), c.is("teacher", "online") ? c.t("Try two for beginners, choose one, and don’t switch for a month.", "Probaj dva početnička, izaberi jedan i mjesec dana ga ne mijenjaj.") : c.t(song ? `Tell the teacher which song you want: “${song}”. Ask for the shortest honest way there.` : "Tell the teacher what music you love and ask where to begin.", song ? `Reci nastavniku koju pjesmu želiš: „${song}“. Pitaj za najkraći pošten put do nje.` : "Reci nastavniku koju muziku voliš i pitaj odakle krenuti."), c.t("Good posture from the start saves you from relearning.", "Pravilno držanje od početka štedi kasnije ispravljanje."), c.t("The first lesson is done.", "Prvi čas je gotov.")),
          A("tiny-piece", back ? c.t("Bring back one old piece", "Vrati jedan stari komad") : c.t("Learn four bars by heart", "Nauči četiri takta napamet"), c.t(`Play very slowly, ${rhythm(c)}. Speed up only when it’s clean.`, `Sviraj vrlo sporo, ${rhythm(c)}. Ubrzaj tek kad je čisto.`), c.t("Slow and correct is remembered. Fast and wrong is too.", "Pamti se i sporo i tačno, ali i brzo i pogrešno."), c.t("You can play it three times in a row without stopping.", "Možeš ga odsvirati tri puta zaredom bez prekida.")),
        ]),
        M("first-piece", c.t("One whole piece", "Jedan cijeli komad"), c.t("A finished easy piece teaches more than five started ones.", "Jedan završen laki komad uči više od pet započetih."), c.t("You’ve played it from start to finish for someone.", "Odsviran je od početka do kraja pred nekim."), c.t("Finished pieces", "Završeni komadi"), [
          A("hard-bars", c.t("Practise only the two hardest bars", "Vježbaj samo dva najteža takta"), c.t("Five minutes a day on them, then once through the whole piece.", "Pet minuta dnevno na njima, pa jednom cijeli komad."), c.t("Most of the difficulty hides in a few places.", "Većina težine krije se na nekoliko mjesta."), c.t("You no longer slow down there.", "Tu više ne usporavaš.")),
          A("record", c.t("Record yourself once a week", "Jednom sedmično se snimi"), c.t("Always the same piece. Don’t judge it, just save it.", "Uvijek isti komad. Ne ocjenjuj, samo sačuvaj."), c.t("After a month you’ll hear progress you can’t feel.", "Za mjesec dana čuješ napredak koji ne osjetiš."), c.t("You have four recordings.", "Imaš četiri snimka.")),
        ]),
        M("the-song", song ? c.quote(song) : c.t("The song you chose", "Pjesma po tvom izboru"), c.t("Look for an easier arrangement first. The original can come later.", "Prvo nađi lakši aranžman. Original može kasnije."), c.t("You play the easier version from memory.", "Lakšu verziju sviraš napamet."), c.t("Bars you know by heart", "Taktovi koje znaš napamet"), [A("arrangement", c.t("Find a version for your level", "Nađi verziju za svoj nivo"), c.t("Ask the teacher, or search the song name with “easy” and your instrument.", `Pitaj nastavnika ili potraži naziv pjesme uz „easy“ i svoj instrument (${acc}).`), c.t("The right difficulty keeps you playing.", "Prava težina te drži uz sviranje."), c.t("You can play the first line.", "Prvi red možeš odsvirati."))]),
        M("share", c.t("Someone listens", "Neko sluša"), c.said("moment") ? `${c.t("Your picture", "Tvoja slika")}: ${c.quote(c.said("moment"))}.` : c.t("Music changes when someone else is in the room.", "Muzika je drugačija kad je još neko u sobi."), c.t("You’ve played it for someone, mistakes included.", "Odsvirano je pred nekim, s greškama i svime."), c.t("Times you’ve played for others", "Broj sviranja pred drugima"), [A("small-audience", c.t("Play for one person", "Odsviraj jednoj osobi"), c.t("Pick a date and someone kind. Don’t apologise beforehand.", "Izaberi datum i nekog dragog. Ne izvinjavaj se unaprijed."), c.t("A date gives your practice a direction.", "Datum daje smjer vježbanju."), c.t("You played to the end.", "Odsvirano je do kraja."))]),
      ],
      assumptions: present([c.said("access") && known(c.t(`Instrument: ${c.said("access")}.`, `Instrument: ${c.said("access")}.`)), c.said("minutes") && known(c.t(`Pace: ${rhythm(c)}.`, `Tempo: ${rhythm(c)}.`)), assume(c.t("How long a piece takes depends on its difficulty, so the plan counts pieces, not months.", "Koliko komad traje zavisi od težine, pa plan broji komade, a ne mjesece."))]),
      reality: null,
      care: [c.t("If your hands, wrists or back hurt, stop and have your posture checked.", "Ako te zabole ruke, zglobovi ili leđa, stani i neka neko provjeri tvoje držanje.")],
    };
  },
  story: (c) => {
    const id = c.facts.subject; const song = c.said("music");
    const last = { title: c.t("Nobody claps yet", "Još niko ne tapše"), caption: c.t("The last note is still in the room. You leave it there.", "Posljednji ton je još u sobi. Pustiš ga da traje.") };
    const narrative = c.t(`It starts as every evening does. You sit down, not to practise but because you feel like it. ${song ? `“${song}” comes out almost by itself.` : "Your hands find the beginning by themselves."} In the next room someone turns down the television.`, `Počinje kao svako veče. Sjedneš jer ti se svira, a vježba je usput. ${song ? `„${song}“ krene skoro samo od sebe.` : "Ruke same nađu početak."} U drugoj sobi neko utiša televizor.`);
    const title = c.t("Someone turns the television down", "Neko utiša televizor");
    const enName = INSTRUMENTS[id ?? ""]?.en ?? "the instrument";
    const setting = `an ordinary home in the evening, ${enName}, lamp light, music played for a few loved ones, no concert hall`;
    if (id === "piano") return { title, narrative, setting, scenes: [
      { sample: "pia-1", title: c.t("In the dark", "U polumraku"), description: c.t("Hands on the keys of an old piano in low light", "Ruke na tipkama starog klavira pri slabom svjetlu"), caption: c.t("Four bars, again and again, until they’re yours.", "Četiri takta, iznova, dok ne postanu tvoja.") },
      { sample: "pia-2", title: c.t("Both hands", "Obje ruke"), description: c.t("Two hands on a piano seen from above, with sheet music", "Dvije ruke na klaviru odozgo, uz note"), caption: c.t("One evening they stop waiting for each other.", "Jedne večeri prestanu čekati jedna drugu.") },
      { sample: "pia-4", title: c.t("By the window", "Uz prozor"), description: c.t("A person playing an upright piano by a window", "Osoba svira pijanino uz prozor"), caption: c.t("You no longer look at your hands.", "Više ne gledaš u ruke.") },
      { sample: "pia-3", description: c.t("Friends gathered around a piano in a living room", "Prijatelji okupljeni oko klavira u dnevnoj sobi"), ...last },
    ] };
    return { title, narrative, setting, scenes: [
      { sample: "skill-1", title: c.t("The same page", "Ista stranica"), description: c.t("Hands writing notes under a small lamp", "Ruke pišu bilješke pod malom lampom"), caption: c.t("The same four bars. Tonight they go a little easier.", "Ista četiri takta. Večeras idu malo lakše.") },
      { sample: null, title: c.t("Your sound", "Tvoj zvuk"), description: c.t(`Hands playing the ${enName} by a window at home`, "Ruke sviraju instrument uz prozor kod kuće"), caption: c.t("One evening it stops sounding like practice.", "Jedne večeri prestane zvučati kao vježba.") },
      { sample: id === "guitar" ? "gui-1" : null, description: c.t(id === "guitar" ? "Friends around a campfire listening to a guitar" : `Friends listening to someone play the ${enName} at home`, id === "guitar" ? "Društvo oko vatre sluša gitaru" : "Društvo kod kuće sluša nekoga kako svira"), ...last },
    ] };
  },
};

const bookStory = (c: Ctx): StoryPlan => ({
  title: c.t("One day it’s simply there", "Jednog dana to jednostavno znaš"),
  narrative: c.t("For a long time it was slow. The same page, the same lamp, the same mistake. Then someone asks you how it’s done, and you hear yourself explaining it.", "Dugo je išlo sporo. Ista stranica, ista lampa, ista greška. Onda te neko pita kako se to radi, i čuješ sebe kako objašnjavaš."),
  setting: `learning ${c.goal.title}, quiet evenings at a desk, a library, then using the skill among people`,
  scenes: [
    { sample: "skill-1", title: c.t("Again", "Opet"), description: c.t("Hands writing notes under a small lamp", "Ruke pišu bilješke pod malom lampom"), caption: c.t("The same page. Tonight it goes a little easier.", "Ista stranica. Večeras ide malo lakše.") },
    { sample: "stu-1", title: c.t("Deeper", "Dublje"), description: c.t("A person reading between shelves in a sunlit library", "Osoba čita među policama u osunčanoj biblioteci"), caption: c.t("You came to look up one thing, two hours ago.", "Jedna stvar te dovela ovdje, prije dva sata.") },
    { sample: "skill-2", title: c.t("The last light on", "Posljednje svjetlo"), description: c.t("A person studying at a desk in a library at night", "Osoba uči za stolom u biblioteci noću"), caption: c.t("You no longer count the evenings.", "Večeri više ne brojiš.") },
    { sample: "role-3", title: c.t("“Can you show me?”", "„Možeš li mi pokazati?“"), description: c.t("Two people working through ideas at a board", "Dvije osobe razrađuju ideje na tabli"), caption: c.t("Now you’re the one who’s asked.", "Sad pitaju tebe.") },
  ],
});

/** Skills of the hands and body. We have few photos that fit, so most scenes stay as light. */
const handsStory = (c: Ctx): StoryPlan => ({
  title: c.t("One day it’s simply there", "Jednog dana to jednostavno znaš"),
  narrative: c.t("At first you had to think about every movement. Then, somewhere along the way, you stopped. Today someone watches you and asks how you do that, and it takes you a moment to put it into words.", "Na početku je svaki pokret tražio punu pažnju. Onda je negdje usput to prestalo. Danas te neko gleda i pita kako to radiš, a ti prvo moraš razmisliti kako da objasniš."),
  setting: `learning by doing: ${c.goal.title}, a modest everyday place where this is practised, real materials, no trophies`,
  scenes: [
    { sample: null, title: c.t("Again", "Opet"), description: c.t("A person practising with full attention", "Osoba vježba s punom pažnjom"), caption: c.t("The same movement. Today it goes a little easier.", "Isti pokret. Danas ide malo lakše.") },
    { sample: null, title: c.t("Without thinking", "Bez razmišljanja"), description: c.t("The same person moving easily, with a calm face", "Ista osoba radi s lakoćom, mirnog lica"), caption: c.t("You notice only afterwards that you didn’t stop once.", "Tek poslije shvatiš da nije bilo nijednog zastoja.") },
    { sample: null, title: c.t("“Can you show me?”", "„Možeš li mi pokazati?“"), description: c.t("The person showing it to someone who is just starting", "Osoba to pokazuje nekome ko tek počinje"), caption: c.t("Now you’re the one who’s asked.", "Sad pitaju tebe.") },
  ],
});

const cookingStory = (c: Ctx): StoryPlan => ({
  title: c.t("Dinner’s at your place", "Večera je kod tebe"),
  narrative: c.t("There’s no recipe on the counter any more. You taste, add a little salt and turn down the heat. Someone calls from the next room to ask what smells so good.", "Na radnoj ploči više nema recepta. Probaš, dodaš malo soli i smanjiš vatru. Neko iz druge sobe pita šta to tako dobro miriše."),
  setting: "a lived-in home kitchen and a table outside, evening light, simple seasonal food, family and friends",
  scenes: [
    { sample: "eat-1", title: c.t("Without a recipe", "Bez recepta"), description: c.t("A person preparing vegetables in a bright kitchen", "Osoba priprema povrće u svijetloj kuhinji"), caption: c.t("Your hands know what comes next.", "Ruke znaju šta je sljedeće.") },
    { sample: "res-2", title: c.t("The last touch", "Još samo ovo"), description: c.t("Hands finishing a dish on a wooden board", "Ruke dovršavaju jelo na drvenoj dasci"), caption: c.t("A pinch more salt. That’s it.", "Još malo soli. To je to.") },
    { sample: "lifestyle-3", title: c.t("Everyone at the table", "Svi za stolom"), description: c.t("Friends and family around an outdoor table under string lights", "Prijatelji i porodica za stolom vani, ispod lampica"), caption: c.t("For a moment nobody talks. That’s the best review.", "Na trenutak niko ne priča. To je najbolja ocjena.") },
  ],
});

/** Which pictures of learning would be true for this skill. */
const COOKING = /\b(kuha|kuva|cook|pec(i|enj)|bak(e|ing)|kolac)/;
const BOOKS = /\b(program|cod(e|ing)|python|java|excel|racunovod|account|matemat|math|histor|histori|prav[oa]\b|law|ispit|exam|certif|kurs|course|fakult|diplom|degree|stud(y|ij|ir)|marketing|data|podat|analiz|psiholog|psycholog|finansij|pis(ati|anj)|writ)/;
const skillStory = (c: Ctx): StoryPlan => {
  const goal = plain(c.goal.goal);
  return COOKING.test(goal) ? cookingStory(c) : BOOKS.test(goal) ? bookStory(c) : handsStory(c);
};

const learnSkill: Pack = {
  intent: "learn_skill",
  name: (c) => c.t("Learn something new", "Naučiti nešto novo"),
  slots: (c) => [
    { id: "why", label: c.t("What it’s for", "Čemu služi"), pivot: true, prompt: c.t("What would you use it for?", "Za šta će ti to služiti?"), options: opts(["work", c.t("For work", "Za posao")], ["exam", c.t("For an exam or a degree", "Za ispit ili diplomu")], ["joy", c.t("For myself, for pleasure", "Za sebe, iz užitka")], ["need", c.t("I need it in daily life", "Treba mi u svakodnevnom životu")]) },
    { id: "level", label: c.t("Where you are", "Gdje si sada"), prompt: c.t("How much do you already know?", "Koliko već znaš?"), options: opts(["zero", c.t("Nothing yet", "Još ništa")], ["basics", c.t("The basics", "Osnove")], ["stuck", c.t("I’ve started before and got stuck", "Imam početak iza sebe, ali je zapelo")], ["good", c.t("Quite a lot, I want to be better", "Dosta, želim viši nivo")]) },
    c.is("why", "exam") ? { id: "exam_date", label: c.t("Exam", "Ispit"), kind: "text", prompt: c.t("What’s the exam or programme, and when?", "Koji je to ispit ili program, i kada?"), placeholder: c.t("Entrance exam, in June", "Prijemni ispit, u junu") }
      : { id: "result", label: c.t("Result you want", "Rezultat koji želiš"), kind: "text", prompt: c.t("What would you like to be able to do on your own?", "Šta želiš moći uraditi bez tuđe pomoći?"), placeholder: c.t("Cook dinner for six without a recipe", "Skuhati večeru za šestero bez recepta") },
    minutesSlot(c),
    { id: "learn_how", label: c.t("Learns best", "Najlakše učiš"), prompt: c.t("How do you learn best?", "Kako najlakše učiš?"), options: opts(["doing", c.t("By doing it", "Kad to odmah radim")], ["people", c.t("With other people", "Uz druge ljude")], ["alone", c.t("Alone, at my own pace", "U miru, svojim tempom")], ["course", c.t("With a clear programme", "Uz jasan program")]) },
    momentSlot(c, c.t("When will you notice that you’ve really learned it?", "Po čemu ćeš znati da to stvarno znaš?"), c.t("Someone asks me how it’s done", "Neko me pita kako se to radi")),
  ],
  plan: (c) => {
    const g = c.goal.title, exam = c.is("why", "exam"), stuck = c.is("level", "stuck"); const result = c.said("result") ?? c.said("exam_date");
    return {
      summary: result ? c.t(`The plan works backwards from what you want: “${result}”.`, `Plan ide unazad od onoga što želiš: „${result}“.`) : c.t(`One small result at a time, starting from “${g}”.`, `Jedan po jedan mali rezultat, od cilja „${g}“.`),
      milestones: [
        M("first", c.t("The first small result", "Prvi mali rezultat"), c.t("An early result tells you whether this way of learning suits you.", "Rani rezultat pokaže da li ti ovaj način učenja odgovara."), c.t("You’ve made or solved one thing yourself.", "Jedna stvar je tvoje samostalno djelo."), c.t("Things finished, however small", "Završene stvari, makar male"), [
          exam ? A("syllabus", c.t("Get the exam requirements", "Nabavi uslove ispita"), c.t("Write out the topics, the scoring and the date from the official source. Mark them green, yellow, red.", "Iz zvaničnog izvora ispiši teme, bodovanje i datum. Označi ih zeleno, žuto i crveno."), c.t("You study what’s asked, not everything.", "Učiš ono što se traži, a ne sve."), c.t("Every topic has a colour.", "Svaka tema ima boju."))
            : A("break-down", c.t("Split it into ten small skills", "Podijeli na deset malih vještina"), c.t(`Ask someone who can already do it: “Which three come first?” Your goal: ${g}.`, `Pitaj nekog ko to već zna: „Koje tri idu prve?“ Tvoj cilj: ${g}.`), c.t("A big skill is easier once it has parts.", "Velika vještina je lakša kad ima dijelove."), c.t("Three are marked as first.", "Tri su označene kao prve.")),
          stuck ? A("why-stuck", c.t("Write down where you got stuck last time", "Zapiši gdje je prošli put zapelo"), c.t("Was it time, difficulty or boredom? Choose one thing to do differently.", "Je li to bilo vrijeme, težina ili dosada? Izaberi jednu stvar koju ćeš promijeniti."), c.t("Otherwise the same wall is waiting.", "Inače te čeka isti zid."), c.t("One change is decided.", "Jedna promjena je odlučena."))
            : A("source", c.is("learn_how", "people", "course") ? c.t("Choose a course or a group", "Izaberi kurs ili grupu") : c.t("Choose one source", "Izaberi jedan izvor"), c.is("learn_how", "people", "course") ? c.t("Compare two: who teaches, how much practice there is, and what happens if you miss a class.", "Uporedi dva: ko predaje, koliko ima prakse i šta biva ako propustiš čas.") : c.t("One book, course or teacher for the first month. Put the rest away.", "Jedna knjiga, kurs ili nastavnik za prvi mjesec. Ostalo skloni."), c.t("Switching sources feels like progress and rarely is.", "Mijenjanje izvora liči na napredak, a rijetko to jeste."), c.t("You’ve started the first lesson.", "Prva lekcija je počela.")),
          A("practice-time", c.t("Set your practice time", "Odredi vrijeme za vježbu"), c.t(`Plan for ${rhythm(c)}. Spend at least half of it doing, not watching.`, `Plan: ${rhythm(c)}. Bar polovinu vremena radi, a ne samo gledaj.`), c.t("Skills come from attempts.", "Vještina dolazi iz pokušaja."), c.t("You’ve kept to it for a week.", "Traje već sedmicu.")),
        ]),
        M("basics", exam ? c.t("No red topics left", "Nema više crvenih tema") : c.t("The basics without looking", "Osnove bez gledanja"), c.t("What you do from memory frees your attention for harder things.", "Ono što radiš napamet oslobađa pažnju za teže stvari."), exam ? c.t("Every topic is at least yellow.", "Svaka tema je bar žuta.") : c.t("You can do the first three skills without instructions.", "Prve tri vještine radiš bez uputa."), exam ? c.t("Topics by colour", "Teme po boji") : c.t("Skills you do without help", "Vještine koje radiš bez pomoći"), [A("test-self", exam ? c.t("Solve one old exam under real conditions", "Uradi jedan stari ispit u pravim uslovima") : c.t("Repeat it without instructions", "Ponovi bez uputa"), exam ? c.t("Same time limit, no notes. Then study only the mistakes.", "Isto vrijeme, bez bilješki. Zatim uči samo greške.") : c.t("Try from memory, then check what you missed.", "Probaj po sjećanju, pa provjeri šta nedostaje."), c.t("Recalling strengthens memory more than rereading.", "Prisjećanje jača pamćenje više od ponovnog čitanja."), c.t("You have a list of what’s still missing.", "Imaš spisak onoga što još nedostaje."))]),
        M("real", exam ? c.t("Two mock exams above the line", "Dva probna ispita iznad granice") : c.t("Something real", "Nešto stvarno"), c.t("A real task connects the separate skills.", "Stvaran zadatak spaja odvojene vještine."), exam ? c.t("Two results in a row are above the pass mark.", "Dva rezultata zaredom su iznad granice za prolaz.") : result ? c.t(`You’ve done a first version of: ${result}.`, `Gotova je prva verzija: ${result}.`) : c.t("You’ve finished one real project.", "Jedan stvarni projekat je gotov."), exam ? c.t("Mock exam results", "Rezultati probnih ispita") : c.t("Real tasks completed", "Završeni stvarni zadaci"), [A("feedback", c.t("Show it to someone who’s better", "Pokaži nekom ko je bolji"), c.t("Ask for one thing that’s good and one to fix.", "Traži jednu stvar koja je dobra i jednu za ispravku."), c.t("Others see mistakes you’ve got used to.", "Drugi vide greške na koje imaš naviku."), c.t("You’ve fixed the one thing.", "Ta jedna stvar je ispravljena."))]),
        M("yours", exam ? c.t("The day itself", "Dan ispita") : c.t("It’s yours", "To sada znaš"), c.said("moment") ? `${c.t("How you’ll know", "Po čemu ćeš znati")}: ${c.quote(c.said("moment"))}.` : c.t("Skills stay when you use them or pass them on.", "Vještina ostaje kad je koristiš ili prenosiš."), exam ? c.t("You’ve sat the exam rested and prepared.", "Na ispit izlaziš s pripremom i odmorom iza sebe.") : c.t("You’ve shown someone else how it’s done.", "Nekome je pokazano kako se to radi."), c.t("Times you’ve used it in the last month", "Koliko puta je iskorišteno u posljednjih mjesec dana"), [A("teach", exam ? c.t("Plan the last week", "Isplaniraj posljednju sedmicu") : c.t("Teach one part to someone", "Nauči nekoga jednom dijelu"), exam ? c.t("Only revision, sleep and the way to the exam. Nothing new.", "Samo ponavljanje, san i put do ispita. Ništa novo.") : c.t("Explain it in ten minutes to a beginner.", "Za deset minuta objasni početniku."), exam ? c.t("Rest is part of the result.", "Odmor je dio rezultata.") : c.t("Explaining shows what you truly understand.", "Objašnjavanje pokaže šta stvarno razumiješ."), exam ? c.t("The week is on paper.", "Sedmica je na papiru.") : c.t("They managed it on their own.", "Ta osoba to može i bez tebe."))]),
      ],
      assumptions: present([c.said("level") && known(c.t(`Starting point: ${c.said("level")}.`, `Početna tačka: ${c.said("level")}.`)), c.said("minutes") && known(c.t(`Pace: ${rhythm(c)}.`, `Tempo: ${rhythm(c)}.`)), assume(c.t("We don’t know this field in detail here, so a teacher or practitioner should check the order of topics.", "Ovu oblast ovdje ne poznajemo u detalje, pa neka redoslijed tema provjeri nastavnik ili neko iz struke."))]),
      reality: null, care: [],
    };
  },
  story: skillStory,
};

export const learningPacks: Pack[] = [learnLanguage, learnInstrument, learnSkill];
