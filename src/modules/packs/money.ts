import { A, assume, estimate, known, M, momentSlot, opts, present, whenSlot, type Ctx, type Pack, type Slot } from "./kit";

/** Rounds to an amount a person would actually say. */
function nice(n: number): number {
  const step = n >= 5000 ? 500 : n >= 1000 ? 100 : n >= 200 ? 50 : 10;
  return Math.max(step, Math.round(n / step) * step);
}

const moneyCare = (c: Ctx): string[] => present([
  c.t("This is budgeting help, not financial advice. For loans, taxes and investments, talk to a qualified adviser.", "Ovo je pomoć oko budžeta, a ne finansijski savjet. Za kredite, poreze i ulaganja obrati se stručnoj osobi."),
  c.t("Rent, food, medicine and debts that are due come first.", "Stanarina, hrana, lijekovi i dospjele obaveze imaju prednost."),
  c.flag("gambling") && c.t("We leave betting and games of chance out of the plan, because they put this money at risk. If it’s hard to stop, a doctor or a helpline can help.", "Klađenje i igre na sreću nisu dio plana jer dovode ovaj novac u rizik. Ako je teško prestati, doktor ili savjetovalište mogu pomoći."),
  c.flag("high_risk_money") && c.t("Quick, high-return offers can wipe out savings. This plan doesn’t use them.", "Ponude za brzu i veliku zaradu mogu progutati ušteđevinu. Ovaj plan ih ne koristi."),
]);

const obligationsSlot = (c: Ctx): Slot => ({
  id: "obligations", label: c.t("Obligations", "Obaveze"),
  prompt: c.t("Is anything else pulling on this money?", "Šta još povlači ovaj novac?"),
  options: opts(["none", c.t("Nothing out of the ordinary", "Ništa posebno")], ["debt", c.t("Loan or card repayments", "Rata kredita ili kartice")], ["family", c.t("I support other people", "Izdržavam ili pomažem druge")], ["income", c.t("My income changes from month to month", "Primanja mi se mijenjaju iz mjeseca u mjesec")]),
});

const saveMoney: Pack = {
  intent: "save_money",
  name: (c) => (c.facts.amount ? c.t(`Save ${c.money(c.facts.amount)}`, `Uštedjeti ${c.money(c.facts.amount)}`) : c.t("Savings you can rely on", "Ušteđevina na koju možeš računati")),
  slots: (c) => {
    const target = c.facts.amount ?? c.num("target");
    const left = target ? target - (c.num("saved") ?? 0) : undefined;
    return [
      !c.facts.amount && { id: "target", label: c.t("Amount", "Iznos"), kind: "text", pivot: true, prompt: c.t("How much would you like to have set aside?", "Koliko želiš imati sa strane?"), hint: c.t("A rough number is fine. Add the currency.", "Može i okvirno. Dodaj valutu."), placeholder: c.t("For example 5,000 €", "Na primjer 5.000 KM") },
      target ? { id: "saved", label: c.t("Saved so far", "Do sada sa strane"), pivot: true, prompt: c.t(`How much of the ${c.money(target)} do you already have?`, `Koliko od ${c.money(target)} već imaš?`), hint: c.t("Leave it out if you’d rather not say.", "Preskoči ako ne želiš reći."),
        options: opts(["0", c.t("I’m starting from zero", "Krećem od nule")], [String(nice(target * 0.1)), c.t(`About ${c.money(nice(target * 0.1))}`, `Oko ${c.money(nice(target * 0.1))}`)], [String(nice(target * 0.25)), c.t(`About ${c.money(nice(target * 0.25))}`, `Oko ${c.money(nice(target * 0.25))}`)], [String(nice(target * 0.5)), c.t(`About ${c.money(nice(target * 0.5))}`, `Oko ${c.money(nice(target * 0.5))}`)]) } : undefined,
      left && left > 0 ? { id: "monthly", label: c.t("Possible each month", "Mjesečno moguće"), prompt: c.t("What could you set aside each month after essential costs?", "Koliko možeš odvojiti mjesečno nakon osnovnih troškova?"),
        options: opts(...[...new Set([36, 24, 12, 6].map((m) => nice(left / m)))].map((v): [string, string] => [String(v), c.t(`About ${c.money(v)}`, `Oko ${c.money(v)}`)]), ["unknown", c.t("I don’t know yet", "Još ne znam")]) } : undefined,
      whenSlot(c, c.t("When would you like to have it?", "Do kada želiš imati taj novac?"), [6, 12, 24]),
      obligationsSlot(c),
      momentSlot(c, c.t("What will this money make possible?", "Šta će ti taj novac omogućiti?"), c.t("Saying yes to a trip without checking my account", "Da kažem „idem“ bez provjere računa")),
    ];
  },
  plan: (c) => {
    const target = c.facts.amount ?? c.num("target");
    const saved = c.num("saved") ?? 0;
    const monthly = c.num("monthly");
    const left = target ? Math.max(0, target - saved) : undefined;
    const needed = left !== undefined && monthly ? Math.ceil(left / monthly) : undefined;
    const months = c.months;
    const short = needed !== undefined && months !== undefined && needed > months;
    const first = target ? nice(Math.min(target * 0.1, monthly ? monthly * 2 : target)) : undefined;
    const irregular = c.is("obligations", "income"), debt = c.is("obligations", "debt");
    const amount = (n: number | undefined, en: string, bs: string) => (n ? c.money(n) : c.t(en, bs));
    return {
      summary: target
        ? monthly
          ? c.t(`You have ${c.money(left!)} to go. At ${c.money(monthly)} a month, that’s about ${c.span(needed!)}.`, `Do cilja je još ${c.money(left!)}. Uz ${c.money(monthly)} mjesečno, to je oko ${c.span(needed!)}.`)
          : c.t(`You have ${c.money(left!)} to go. First we find out what you can set aside without squeezing yourself.`, `Do cilja je još ${c.money(left!)}. Prvo saznajemo koliko možeš odvojiti bez stiskanja.`)
        : c.t("First you find out where your money goes, then you choose an amount.", "Prvo saznaješ kuda novac odlazi, pa onda biraš iznos."),
      milestones: [
        M("see", c.t("You know your real number", "Znaš svoj stvarni broj"), c.t("Without it, every monthly amount is a guess.", "Bez toga je svaki mjesečni iznos nagađanje."), c.t("You’ve written down one amount you can set aside even in a bad month.", "Zapisan je iznos koji možeš odvojiti i u lošem mjesecu."), c.t("Average spending per month, by group", "Prosječna mjesečna potrošnja po grupama"), [
          A("three-months", c.t("Go through three months of statements", "Pregledaj izvode za tri mjeseca"), c.t("Sort spending into four groups: essentials, obligations, things you enjoy, and what you don’t remember.", "Podijeli troškove u četiri grupe: osnovno, obaveze, ono u čemu uživaš i ono čega se ne sjećaš."), c.t("The fourth group is usually where the first money is.", "U četvrtoj grupi se obično krije prvi novac."), c.t("You have four totals.", "Imaš četiri zbira.")),
          A("separate", c.t("Open a separate place for this money", "Otvori odvojeno mjesto za ovaj novac"), c.t("Use an account without a card. Ask the bank about fees and access first.", "Neka to bude račun bez kartice. Prvo pitaj banku za naknade i pristup novcu."), c.t("Money that’s out of sight gets spent less.", "Novac koji nije na oku manje se troši."), c.t("The account exists and has its first deposit.", "Račun postoji i na njemu je prva uplata.")),
          irregular
            ? A("percent", c.t("Choose a percentage, not an amount", "Izaberi procenat umjesto iznosa"), c.t("Because your income changes, set aside the same share of each payment on the day it arrives. Start low.", "Pošto ti se primanja mijenjaju, od svake uplate istog dana odvoji isti dio. Kreni od malog."), c.t("Good months carry the weaker ones.", "Bolji mjeseci nose slabije."), c.t("You’ve done it for two payments.", "Dvije uplate su već podijeljene."))
            : A("standing", c.t("Set up an automatic transfer", "Uključi automatski prenos"), c.t(`Schedule ${amount(monthly, "a small amount", "manji iznos")} for the day after your pay arrives.`, `Zakaži ${amount(monthly, "a small amount", "manji iznos")} za dan nakon plate.`), c.t("You don’t have to decide again every month.", "Ne moraš svaki mjesec ponovo odlučivati."), c.t("The first transfer has gone through.", "Prvi prenos je prošao.")),
        ]),
        M("cushion", first ? c.t(`The first ${c.money(saved > first ? nice(saved + first) : first)}`, `Prvih ${c.money(saved > first ? nice(saved + first) : first)}`) : c.t("The first round amount", "Prvi okrugli iznos"), c.t("An early, visible result, and a cushion against surprises.", "Rani, vidljiv rezultat i jastuk za iznenađenja."), c.t("The amount is there, and you haven’t touched it for a month.", "Iznos je tu i mjesec dana je netaknut."), c.t("Balance on the separate account", "Stanje na odvojenom računu"), [
          debt
            ? A("debt-order", c.t("Put your repayments in order", "Poredaj svoje rate"), c.t("List each debt with its rate and instalment. Ask the bank what paying the costliest one early would save.", "Zapiši svaki dug s kamatom i ratom. Pitaj banku koliko štediš ako najskuplji otplatiš ranije."), c.t("An expensive debt can cost more than savings bring.", "Skup dug može koštati više nego što štednja donosi."), c.t("You’ve decided how to split money between debt and savings.", "Znaš kako dijeliš novac između duga i štednje."))
            : A("one-cut", c.t("Cancel or reduce one fixed cost", "Ukini ili smanji jedan stalni trošak"), c.t("Look at subscriptions, phone and insurance. Call one provider and ask for a better offer.", "Pogledaj pretplate, telefon i osiguranje. Nazovi jednog pružaoca i traži bolju ponudu."), c.t("One call works every month from now on.", "Jedan poziv vrijedi svaki mjesec."), c.t("The difference goes to your savings automatically.", "Razlika automatski ide u štednju.")),
        ]),
        M("half", target ? c.t(`Halfway: ${c.money(target / 2)}`, `Pola puta: ${c.money(target / 2)}`) : c.t("Three months without a break", "Tri mjeseca bez prekida"), c.t("In the middle, motivation drops, so this is the time for a check, not for more effort.", "Na pola puta volja popusti, pa je ovo vrijeme za provjeru, a ne za veći napor."), target ? c.t("Half of the amount is set aside.", "Polovina iznosa je sa strane.") : c.t("Three transfers in a row.", "Tri prenosa zaredom."), c.t("Percentage of the goal", "Procenat cilja"), [
          A("quarter-check", c.t("Check the amount every three months", "Svaka tri mjeseca provjeri iznos"), c.t("Ask yourself: is it too tight, or could it be a bit more? Change the transfer once, then leave it.", "Pitaj se: je li previše stegnuto ili može malo više? Jednom promijeni prenos i pusti ga."), c.t("A plan that hurts gets abandoned.", "Plan koji previše steže se napusti."), c.t("You’ve confirmed or changed the amount.", "Iznos je potvrđen ili promijenjen.")),
          A("surplus", c.t("Decide in advance about extra money", "Unaprijed odluči za dodatni novac"), c.t("Bonus, gift, tax refund: write down what share goes to savings.", "Bonus, poklon, povrat: zapiši koji dio ide u štednju."), c.t("Extra money can shorten the road without cutting daily life.", "Dodatni novac skraćuje put bez odricanja."), c.t("The rule is written down.", "Pravilo je zapisano.")),
        ]),
        M("there", target ? c.t(`All ${c.money(target)}`, `Svih ${c.money(target)}`) : c.t("Savings you can rely on", "Ušteđevina na koju možeš računati"), c.said("moment") ? `${c.t("What it’s for", "Čemu služi")}: ${c.quote(c.said("moment"))}.` : c.t("Decide what it’s for, so it doesn’t drift away.", "Odluči čemu služi, da se ne istopi."), c.t("The amount is on the account and has a purpose.", "Iznos je na računu i ima svrhu."), c.t("The final balance", "Konačno stanje"), [
          A("purpose", c.t("Write down how you’ll use it", "Zapiši kako ćeš ga iskoristiti"), c.t("Split it into the part you spend and the part that stays as a reserve.", "Podijeli na dio koji trošiš i dio koji ostaje kao rezerva."), c.t("A reserve keeps the next surprise from sending you back to zero.", "Rezerva te čuva od povratka na nulu."), c.t("Both parts have a number.", "Oba dijela imaju iznos.")),
        ]),
      ],
      assumptions: present([
        !!target && known(c.t(`Goal: ${c.money(target)}${c.said("saved") ? `, with ${c.money(saved)} already saved` : ""}.`, `Cilj: ${c.money(target)}${c.said("saved") ? `, od toga ${c.money(saved)} već imaš` : ""}.`)),
        !!needed && estimate(c.t(`${c.money(left!)} divided by ${c.money(monthly!)} a month is about ${needed} payments, without interest, fees or price changes.`, `${c.money(left!)} podijeljeno s ${c.money(monthly!)} mjesečno: broj uplata je oko ${needed}, bez kamata, naknada i promjene cijena.`)),
        !monthly && assume(c.t("We don’t know your monthly room yet, so the plan has no end date.", "Još ne znamo koliko možeš odvojiti mjesečno, pa plan nema krajnji datum.")),
        assume(c.t("Your income and essential costs stay about the same.", "Primanja i osnovni troškovi ostaju približno isti.")),
        !c.facts.currency && !!target && assume(c.t("You didn’t name a currency, so amounts are shown without one.", "Valuta nije navedena, pa su iznosi bez nje.")),
      ]),
      reality: short ? {
        text: c.t(`At ${c.money(monthly!)} a month you’d have about ${c.money(saved + monthly! * months!)} in ${c.span(months!)}. That’s ${c.money(left! - monthly! * months!)} short of the goal.`, `Uz ${c.money(monthly!)} mjesečno, za ${c.span(months!)} bi bilo oko ${c.money(saved + monthly! * months!)}. Do cilja nedostaje ${c.money(left! - monthly! * months!)}.`),
        instead: c.t(`Take ${c.money(saved + monthly! * months!)} as your first big milestone. ${c.money(target!)} stays the goal: with a later date, or with more each month if that doesn’t touch essentials.`, `Neka ${c.money(saved + monthly! * months!)} bude prvi veliki korak. ${c.money(target!)} ostaje cilj: uz kasniji datum ili veći mjesečni iznos, ako ne dira osnovne potrebe.`),
      } : null,
      care: moneyCare(c),
    };
  },
  story: (c) => ({
    title: c.t("Room to breathe", "Mirniji mjesec"),
    narrative: c.t("The best part of that number is the quiet that comes with it. A bill arrives, you put it on the table, and your evening goes on.", "Najljepši dio tog broja je mir koji dolazi s njim. Stigne račun, spustiš ga na sto, i veče se nastavi."),
    setting: "a modest, lived-in apartment and neighbourhood, evening lamp light, no luxury goods, no piles of cash",
    scenes: [
      { sample: "sav-1", title: c.t("The kitchen table", "Kuhinjski sto"), description: c.t("Papers and a calculator under a warm lamp", "Papiri i kalkulator pod toplom lampom"), caption: c.t("You used to avoid this hour. Now it takes ten minutes.", "Nekad je ovo bio najteži sat. Sad traje deset minuta.") },
      { sample: "sav-2", title: c.t("Morning, unhurried", "Jutro bez žurbe"), description: c.t("A person with a cup on a small balcony with plants", "Osoba sa šoljom na malom balkonu s biljkama"), caption: c.t("It’s the end of the month, and you didn’t notice.", "Kraj je mjeseca, a to nije ni važno.") },
      { sample: "sav-3", title: c.t("A calm evening", "Mirno veče"), description: c.t("Two people under a lamp on a sofa in the evening", "Dvoje ljudi uveče na kauču pored lampe"), caption: c.t("You talk about where to go, not about whether you can.", "Pričate kuda ćete, a ne da li možete.") },
      { sample: "sav-4", title: c.t("Your decision", "Tvoja odluka"), description: c.t("A silhouette looking over city lights at dusk", "Silueta gleda svjetla grada u sumrak"), caption: c.t("You can say yes. You can also say no.", "Možeš reći da. Možeš reći i ne.") },
    ],
  }),
};

const clearDebt: Pack = {
  intent: "clear_debt",
  name: (c) => c.t("Life without that debt", "Život bez tog duga"),
  slots: (c) => [
    { id: "kinds", label: c.t("Type of debt", "Vrsta duga"), pivot: true, prompt: c.t("What kind of debt is it?", "Kakav je to dug?"), options: opts(["cards", c.t("Cards or overdraft", "Kartice ili dozvoljeni minus")], ["loan", c.t("A bank loan", "Kredit u banci")], ["people", c.t("I owe someone I know", "Dugujem nekom koga znam")], ["several", c.t("Several at once", "Više njih odjednom")]) },
    { id: "status", label: c.t("Repayments now", "Otplata sada"), prompt: c.t("How are the repayments going?", "Kako ide otplata?"), options: opts(["ok", c.t("I pay on time", "Plaćam na vrijeme")], ["tight", c.t("I manage, but barely", "Uspijevam, ali jedva")], ["late", c.t("I’m late with some", "S nekim kasnim")]) },
    !c.is("status", "late") && { id: "extra", label: c.t("Room each month", "Prostor mjesečno"), prompt: c.t("Is anything left for extra repayments?", "Ostane li nešto za dodatnu uplatu?"), options: opts(["none", c.t("Not at the moment", "Trenutno ne")], ["little", c.t("A little", "Malo")], ["some", c.t("Yes, regularly", "Da, redovno")]) },
    { id: "cause", label: c.t("How it began", "Kako je nastao"), prompt: c.t("Is the cause behind you, or still going on?", "Je li uzrok iza tebe ili još traje?"), options: opts(["past", c.t("It’s behind me", "Iza mene je")], ["ongoing", c.t("Costs are still higher than income", "Troškovi su i dalje veći od primanja")]) },
    momentSlot(c, c.t("What will you do in the first month without that instalment?", "Šta ćeš uraditi prvog mjeseca bez te rate?"), c.t("Take my parents out to dinner", "Izvesti roditelje na večeru")),
  ],
  plan: (c) => {
    const late = c.is("status", "late"), people = c.is("kinds", "people");
    return {
      summary: late ? c.t("First we stop things from getting worse, then we pay it down.", "Prvo zaustavljamo da ne bude gore, pa onda smanjujemo dug.") : c.t("You put the debts in order, protect the essentials and close them one at a time.", "Poredaš dugove, zaštitiš osnovne troškove i zatvaraš jedan po jedan."),
      milestones: [
        M("list", c.t("Everything on one page", "Sve na jednoj stranici"), c.t("A known sum is easier to carry than a vague one.", "Poznat iznos je lakše nositi od nejasnog."), c.t("Every debt has an amount, a rate, an instalment and a date.", "Svaki dug ima iznos, kamatu, ratu i datum."), c.t("Total owed", "Ukupan dug"), [
          A("write-all", c.t("Write down every debt", "Zapiši svaki dug"), c.t("Amount, rate, instalment, due date. Include the ones to friends.", "Iznos, kamata, rata, datum. Upiši i one prema prijateljima."), c.t("You can only choose an order when you see all of them.", "Redoslijed možeš izabrati tek kad vidiš sve."), c.t("You have one total.", "Imaš jedan ukupan iznos.")),
          people ? A("talk", c.t("Agree a schedule with that person", "Dogovori raspored s tom osobom"), c.t("Offer an amount and a day that you can really keep.", "Predloži iznos i dan kojih se stvarno možeš držati."), c.t("A clear agreement protects the relationship.", "Jasan dogovor čuva odnos."), c.t("You’ve both written it down.", "Dogovor je zapisan kod oboje."))
            : A("call-bank", late ? c.t("Call the ones you’re late with", "Nazovi one kod kojih kasniš") : c.t("Ask the bank about your options", "Pitaj banku koje opcije imaš"), late ? c.t("Say what you can pay and ask for a new schedule before more fees are added.", "Reci koliko možeš platiti i zatraži novi raspored prije novih naknada.") : c.t("Ask about the cost of early repayment, a lower rate and closing the overdraft.", "Pitaj koliko košta ranija otplata, može li niža kamata i kako zatvoriti minus."), c.t("Many agreements are only offered when you ask.", "Mnogi dogovori se ponude tek kad pitaš."), c.t("You have the answer in writing.", "Imaš odgovor napismeno.")),
          A("no-new", c.t("Stop new debt for thirty days", "Trideset dana bez novog duga"), c.t("Leave the card at home and lower the overdraft limit if you can.", "Kartica ostaje kod kuće, a limit minusa smanji ako možeš."), c.t("Otherwise you’re filling a leaking bucket.", "Inače puniš kantu koja curi."), c.t("Thirty days without new borrowing.", "Trideset dana bez novog zaduženja.")),
        ]),
        M("first-closed", c.t("The first debt is closed", "Prvi dug je zatvoren"), c.t("Paying the costliest first saves the most. Starting with the smallest gives you a quicker win. Both work.", "Najskuplji prvo štedi najviše. Najmanji prvo daje brži uspjeh. Oba načina vrijede."), c.t("One balance shows zero.", "Jedno stanje je nula."), c.t("Number of open debts", "Broj otvorenih dugova"), [
          c.is("extra", "none") || late ? A("find-room", c.t("Find one cost to pause", "Nađi jedan trošak za pauzu"), c.t("Choose one expense you could do without for three months and send that sum to the debt.", "Izaberi jedan trošak bez kojeg možeš tri mjeseca i taj iznos usmjeri na dug."), c.t("Even a small extra payment shortens the road.", "I mala dodatna uplata skraćuje put."), c.t("The first extra payment is made.", "Prva dodatna uplata je izvršena.")) : A("order", c.t("Choose which one goes first", "Izaberi koji ide prvi"), c.t("Pay the minimum on the others and send everything extra to this one.", "Na ostale plaćaj minimum, a sav višak na ovaj."), c.t("Focus closes debts faster than spreading out.", "Fokus zatvara dug brže od raspodjele na sve."), c.t("The first extra payment is made.", "Prva dodatna uplata je izvršena.")),
        ]),
        M("roll", c.t("The instalment moves on", "Rata prelazi na sljedeći"), c.t("What you paid on the first now goes to the second, so your spending doesn’t change.", "Ono što je išlo na prvi, sada ide na drugi, pa se tvoja potrošnja ne mijenja."), c.t("Two debts are closed, or the largest is down by half.", "Dva duga su zatvorena ili je najveći upola manji."), c.t("Total owed, each month", "Ukupan dug, svaki mjesec"), [A("roll-over", c.t("Move the freed instalment the same week", "Oslobođenu ratu preusmjeri iste sedmice"), c.t("Change the standing order right after the last payment.", "Promijeni trajni nalog odmah nakon posljednje uplate."), c.t("Free money disappears quickly without a plan.", "Slobodan novac brzo nestane bez plana."), c.t("The new order is active.", "Novi nalog je aktivan."))]),
        M("free", c.t("The last instalment", "Posljednja rata"), c.said("moment") ? `${c.t("After it", "Poslije nje")}: ${c.quote(c.said("moment"))}.` : c.t("A small reserve makes sure it stays that way.", "Mala rezerva čuva da tako i ostane."), c.t("Everything is paid, and you have written confirmation.", "Sve je plaćeno i imaš pisanu potvrdu."), c.t("Total owed: zero", "Ukupan dug: nula"), [A("reserve", c.t("Turn the instalment into a reserve", "Ratu pretvori u rezervu"), c.t("Keep paying the same sum for three more months, this time to yourself.", "Još tri mjeseca uplaćuj isti iznos, ovaj put sebi."), c.t("A reserve replaces the card when something breaks.", "Rezerva zamjenjuje karticu kad se nešto pokvari."), c.t("Three payments are on your own account.", "Tri uplate su na tvom računu."))]),
      ],
      assumptions: present([c.said("status") && known(c.t(`Repayments: ${c.said("status")}.`, `Otplata: ${c.said("status")}.`)), assume(c.t("We don’t know your rates or contracts, so check any early repayment fee first.", "Ne znamo tvoje kamate ni ugovore, pa prvo provjeri naknadu za raniju otplatu."))]),
      reality: c.is("cause", "ongoing") ? { text: c.t("As long as costs are higher than income, the debt will come back even if you pay part of it.", "Dok su troškovi veći od primanja, dug će se vraćati i kad otplatiš dio."), instead: c.t("Make a month without new debt your first milestone. Getting rid of it completely stays the goal.", "Neka prvi veliki korak bude mjesec bez novog duga. Potpuna otplata ostaje cilj.") } : null,
      care: present([late && c.t("If you’re facing enforcement or can’t cover essentials, look for free debt or legal advice near you before paying anyone.", "Ako prijeti prinudna naplata ili ne možeš pokriti osnovne potrebe, prvo potraži besplatan pravni savjet ili savjet za dužnike."), ...moneyCare(c)]).slice(0, 4),
    };
  },
  story: (c) => ({
    ...saveMoney.story(c),
    title: c.t("The envelope you’re not afraid of", "Koverta koje se ne plašiš"),
    narrative: c.t("It’s the first of the month, and nothing leaves your account except what you chose. You breathe out, and only then realise how long you’d been holding it in.", "Prvi je u mjesecu i s računa ne odlazi ništa osim onoga što ti izabereš. Izdahneš, i tek tada osjetiš koliko dugo je taj dah čekao."),
  }),
};

const buyHome: Pack = {
  intent: "buy_home",
  name: (c) => c.t("A home of your own", "Vlastiti dom"),
  slots: (c) => [
    { id: "kind", label: c.t("What kind", "Kakav dom"), prompt: c.t("What do you see when you picture it?", "Šta vidiš kad ga zamisliš?"), options: opts(["flat", c.t("A flat in town", "Stan u gradu")], ["house", c.t("A house with a garden", "Kuću s dvorištem")], ["small", c.t("Something small, just mine", "Nešto malo, samo moje")], ["renovate", c.t("An older place to do up", "Nešto starije za renoviranje")]) },
    !c.facts.place && { id: "where", label: c.t("Where", "Gdje"), kind: "text", prompt: c.t("Where would it be?", "Gdje bi bio?"), hint: c.t("A town, a neighbourhood or “I don’t know yet”.", "Grad, naselje ili „još ne znam“."), placeholder: c.t("Close to my parents", "Blizu mojih roditelja") },
    { id: "deposit", label: c.t("Own funds", "Vlastito učešće"), pivot: true, prompt: c.t("How far along are you with your own part of the money?", "Koliko vlastitog novca već imaš za kupovinu?"), hint: c.t("A rough answer is enough. You don’t need to give amounts.", "Dovoljan je okviran odgovor, bez iznosa."), options: opts(["none", c.t("I haven’t started", "Još nema početka")], ["some", c.t("I have part of it", "Imam jedan dio")], ["ready", c.t("I have most of it", "Imam veći dio")]) },
    { id: "bank", label: c.t("Talks with a bank", "Razgovor s bankom"), prompt: c.t("Have you checked what a bank would lend you?", "Znaš li koliko bi ti banka odobrila?"), options: opts(["no", c.t("Not yet", "Još ne")], ["rough", c.t("Roughly, from a calculator", "Okvirno, iz kalkulatora")], ["yes", c.t("Yes, I’ve had a meeting", "Da, bio je razgovor u banci")], ["cash", c.t("I’m planning without a loan", "Planiram bez kredita")]) },
    whenSlot(c, c.t("When would you like to move in?", "Kada želiš useliti?"), [12, 24, 60]),
    momentSlot(c, c.t("What’s the first thing you’d do there?", "Šta bi bilo prvo što ćeš tamo uraditi?"), c.t("Drink coffee on the floor, before the furniture arrives", "Popiti kafu na podu, prije nego stigne namještaj")),
  ],
  plan: (c) => {
    const none = c.is("deposit", "none"), ready = c.is("deposit", "ready"), cash = c.is("bank", "cash"), reno = c.is("kind", "renovate");
    const where = c.facts.place ?? c.said("where");
    const tight = none && c.months !== undefined && c.months <= 12;
    return {
      summary: ready ? c.t("You have most of your part, so the plan focuses on checks and on choosing well.", "Veći dio svog novca imaš, pa se plan bavi provjerama i dobrim izborom.") : c.t("The plan starts with what you can really afford, and only then looks at listings.", "Plan kreće od toga šta stvarno možeš platiti, a tek onda gleda oglase."),
      milestones: [
        M("frame", c.t("You know your price range", "Znaš svoj raspon cijene"), c.t("It saves you from falling for something out of reach.", "Čuva te od zaljubljivanja u nešto nedostižno."), c.t("You have a highest price and a monthly cost you can live with.", "Imaš najvišu cijenu i mjesečni trošak s kojim možeš živjeti."), c.t("Highest price, and monthly cost after buying", "Najviša cijena i mjesečni trošak poslije kupovine"), [
          cash ? A("full-cost", c.t("Add up the full cost", "Saberi puni trošak"), c.t("Price plus taxes, notary, agency, moving and first repairs. Ask a notary for the current fees.", "Cijena plus porez, notar, agencija, selidba i prve popravke. Pitaj notara za važeće troškove."), c.t("The extras surprise most first-time buyers.", "Dodatni troškovi iznenade većinu kupaca."), c.t("You have one total, with the source next to each item.", "Imaš ukupan iznos i izvor uz svaku stavku."))
            : A("bank-talk", c.is("bank", "yes") ? c.t("Get a second offer", "Zatraži drugu ponudu") : c.t("Book a talk with two banks", "Zakaži razgovor u dvije banke"), c.t("Ask for the amount, the deposit, the total cost to the end, and what happens if the rate rises.", "Pitaj za iznos, učešće, ukupan trošak do kraja i šta biva ako kamata poraste."), c.t("Offers differ, and only a bank can tell you your limit.", "Ponude se razlikuju, a samo banka zna tvoj limit."), c.t("You have two written offers to compare.", "Imaš dvije pisane ponude za poređenje.")),
          A("test-month", c.t("Live one month as if you owned it", "Živi mjesec dana kao da je već tvoj"), c.t("Set aside the difference between your housing costs now and the ones you expect.", "Odvoji razliku između sadašnjeg i budućeg troška stanovanja."), c.t("You find out how it feels, and you save at the same time.", "Vidiš kako je, a usput i štediš."), c.t("The month is over, and you know if it was too tight.", "Mjesec je prošao i znaš je li bilo pretijesno.")),
          A("must-have", c.t("Write five things that matter", "Zapiši pet važnih stvari"), c.t("Three you won’t give up and two that would be nice.", "Tri od kojih ne odustaješ i dvije koje bi bile lijepe."), c.t("In a viewing it’s easy to forget why you came.", "U razgledanju je lako zaboraviti zašto si tu."), c.t("The list is on your phone.", "Spisak je u telefonu.")),
        ]),
        ...(ready ? [] : [M("deposit", c.t("Your part of the money", "Tvoj dio novca"), none ? c.t("This is usually the longest part, so it gets its own rhythm.", "Ovo obično traje najduže, zato ima svoj ritam.") : c.t("You’ve already started. Now it needs a fixed pace.", "Početak je tu. Sada treba stalan tempo."), c.t("You have the deposit plus a reserve for extra costs.", "Imaš učešće i rezervu za dodatne troškove."), c.t("Share of the deposit saved", "Dio učešća koji već imaš"), [A("auto-deposit", c.t("Save the deposit on its own account", "Učešće štedi na odvojenom računu"), c.t("Set an automatic transfer. Ask about public schemes for first-time buyers where you live.", "Uključi automatski prenos. Raspitaj se o poticajima za prvu nekretninu tamo gdje živiš."), c.t("Local support can shorten this stage, but the rules differ.", "Poticaji mogu skratiti ovaj dio, ali se pravila razlikuju."), c.t("The transfer runs, and you know which schemes exist.", "Prenos radi i znaš koji poticaji postoje."))])]),
        M("look", c.t("You can tell good from pretty", "Razlikuješ dobro od lijepog"), c.t("After several viewings you see damp, noise and light, not only the furniture.", "Poslije nekoliko razgledanja vidiš vlagu, buku i svjetlo, a ne samo namještaj."), c.t("You’ve seen at least eight places and can compare them.", "Iza tebe je bar osam razgledanja koja možeš uporediti."), c.t("Places seen, with notes", "Pogledana mjesta, s bilješkama"), [
          A("viewings", where ? c.t(`See three places: ${where}`, `Pogledaj tri mjesta: ${where}`) : c.t("See three places without intending to buy", "Pogledaj tri mjesta bez namjere da kupiš"), c.t("Go once by day and once in the evening. Ask neighbours about noise, heating and costs.", "Idi jednom danju i jednom uveče. Pitaj komšije za buku, grijanje i troškove."), c.t("Practice makes the real decision calmer.", "Vježba čini pravu odluku mirnijom."), c.t("Three places have notes on your list.", "Tri mjesta imaju bilješke na tvom spisku.")),
          ...(reno ? [A("builder", c.t("Take a builder along", "Povedi majstora"), c.t("Ask for a rough written estimate for roof, wiring, pipes and windows.", "Traži okvirnu pisanu procjenu za krov, struju, cijevi i prozore."), c.t("With older places, the purchase price is only the first half.", "Kod starijih nekretnina, cijena je samo prva polovina."), c.t("You have an estimate for one real place.", "Imaš procjenu za jedno stvarno mjesto."))] : []),
        ]),
        M("keys", c.t("The keys", "Ključevi"), c.said("moment") ? `${c.t("And then", "A onda")}: ${c.quote(c.said("moment"))}.` : c.t("Before you sign, the papers have to be as good as the view.", "Prije potpisa, papiri moraju biti dobri kao i pogled."), c.t("The contract is signed after an independent check.", "Ugovor je potpisan nakon nezavisne provjere."), c.t("Ownership entered in the register", "Upisano vlasništvo"), [A("legal-check", c.t("Have the papers checked", "Daj papire na provjeru"), c.t("Ask a lawyer or notary to check ownership, charges and permits before you pay anything.", "Neka advokat ili notar provjeri vlasništvo, terete i dozvole prije bilo kakve uplate."), c.t("This is the most expensive thing to get wrong.", "Ovdje je greška najskuplja."), c.t("You have a written confirmation.", "Imaš pisanu potvrdu."))]),
      ],
      assumptions: present([c.said("deposit") && known(c.t(`Your own part: ${c.said("deposit")}.`, `Tvoj dio: ${c.said("deposit")}.`)), assume(c.t("Prices, taxes and loan rules differ by place and change. Check the current ones locally.", "Cijene, porezi i pravila za kredit se razlikuju i mijenjaju. Provjeri važeće tamo gdje kupuješ.")), !where && assume(c.t("The place is still open.", "Lokacija je još otvorena."))]),
      reality: tight ? { text: c.t(`${c.span(c.months!)} from now is close if you haven’t started on the deposit.`, `Rok od ${c.span(c.months!)} je blizu ako učešće još nije počelo.`), instead: c.t("In that time, aim to know your range, have two bank offers and save the first part. Your own home stays the goal.", "U tom roku ciljaj da znaš svoj raspon, imaš dvije ponude banke i prvi dio učešća. Vlastiti dom ostaje cilj.") } : null,
      care: moneyCare(c),
    };
  },
  story: (c) => ({
    title: c.t("Your name on the door", "Tvoje ime na vratima"),
    narrative: c.t("The rooms still echo. You know where the table will go, and which window gets the morning light. You turn the key once more, just to hear it.", "Sobe još odjekuju. Znaš gdje će stajati sto i na koji prozor dolazi jutarnje svjetlo. Još jednom okreneš ključ, samo da ga čuješ."),
    setting: c.is("kind", "house") ? "a modest older house with a small garden, warm light, moving boxes, nothing luxurious" : "a modest, sunny apartment being moved into, bare walls, boxes, nothing luxurious",
    scenes: [
      { sample: "hom-1", title: c.t("The key", "Ključ"), description: c.t("A hand holding up a set of keys", "Ruka drži svežanj ključeva"), caption: c.t("It’s lighter than you expected.", "Lakši je od očekivanog.") },
      { sample: "lifestyle-1", title: c.t("The first day", "Prvi dan"), description: c.t("Two people on the floor of an empty flat among moving boxes", "Dvoje ljudi na podu praznog stana među kutijama"), caption: c.t("There’s no table yet, and it’s the best lunch in years.", "Stola još nema, a ovo je najbolji ručak u godinama.") },
      { sample: "hom-2", title: c.t("White paint", "Bijela boja"), description: c.t("Two people painting a wall in a bright room", "Dvoje ljudi farba zid u svijetloj sobi"), caption: c.t("One corner is crooked. You’ll always know why.", "Jedan ćošak je kriv. Uvijek ćeš znati zašto.") },
      c.is("kind", "house") ? { sample: "lifestyle-4", title: c.t("Coming home", "Povratak kući"), description: c.t("A house with a porch looking over open land", "Kuća s trijemom i pogledom na polje"), caption: c.t("You see it from the road and slow down a little.", "Vidiš je s ceste i malo usporiš.") }
        : { sample: "hom-3", title: c.t("An ordinary evening", "Obično veče"), description: c.t("A person reading at home among plants", "Osoba čita kod kuće među biljkama"), caption: c.t("Nobody can ask you to move out of this evening.", "Iz ove večeri te niko ne može iseliti.") },
    ],
  }),
};

export const moneyPacks: Pack[] = [saveMoney, clearDebt, buyHome];
