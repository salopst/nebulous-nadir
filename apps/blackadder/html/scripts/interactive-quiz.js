(function () {
      'use strict';

      document.addEventListener('click', function (event) {
        var control = event.target.closest('[data-action]');
        if (!control) return;
        var action = control.dataset.action;
        if (action === 'selectEra') return window.selectEra(control.dataset.value);
        if (action === 'selectCategory') return window.selectCategory(control.dataset.value);
        if (typeof window[action] === 'function') {
          if (action === 'handleResetLedger') window[action](control);
          else window[action]();
        }
      });
      document.addEventListener('change', function (event) {
        var action = event.target.dataset.changeAction;
        if (action && typeof window[action] === 'function') window[action]();
      });

      /* ======================================================================
         1. JSON QUESTION ENGINE DATASET (36 entries: 4 series × 3 categories × 3)
         ====================================================================== */
      var QUIZ_JSON_DATASET = [
        /* --- SERIES 1: THE BLACK ADDER (MIDDLE AGES, 1485) --- */
        {
          id: `s1-dramatis-1`,
          era: `s1`,
          eraLabel: `Series 1 · Middle Ages (1485)`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `Who portrayed Baldrick in the unaired 1982 pilot episode of The Black Adder before Tony Robinson took the role for the broadcast series?`,
          options: [
            `Philip Fox`,
            `Tim McInnerny`,
            `Robert East`,
            `Rik Mayall`
          ],
          correctIndex: 0,
          explanation: `Philip Fox played Baldrick in the 1982 pilot (later broadcast in the 2023 documentary Blackadder: The Lost Pilot). In that pilot, Prince Edmund was actually closer to the sharp, conniving Blackadder of Series 2–4 than the snivelling buffoon of Series 1.`,
          citation: `The Black Adder (1982 Pilot) · Cast Archive`
        },
        {
          id: `s1-dramatis-2`,
          era: `s1`,
          eraLabel: `Series 1 · Middle Ages (1485)`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `How does the intellectual hierarchy between Prince Edmund and his squire Baldrick differ in Series 1 compared with all subsequent series?`,
          options: [
            `Prince Edmund is cowardly and dim, while Baldrick is markedly more intelligent`,
            `Both are equally brilliant tacticians competing for the throne`,
            `Baldrick is mute for the entire series and communicates by turning turnips`,
            `Edmund is already the sharpest courtier in England while Baldrick is his butler`
          ],
          correctIndex: 0,
          explanation: `In The Black Adder (1983), Prince Edmund is cowardly, weak, and the intellectual inferior of his squire Baldrick. When Ben Elton joined Richard Curtis for Blackadder II, the dynamic was famously reversed.`,
          citation: `Series 1: The Black Adder · Character Dynamic`
        },
        {
          id: `s1-dramatis-3`,
          era: `s1`,
          eraLabel: `Series 1 · Middle Ages (1485)`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `Which actor roared through all six episodes of The Black Adder as Edmund’s father, the fictional King Richard IV?`,
          options: [
            `Brian Blessed`,
            `Peter Cook`,
            `Frank Finlay`,
            `Valentine Dyall`
          ],
          correctIndex: 0,
          explanation: `Brian Blessed played King Richard IV (one of the Princes in the Tower in the show’s alternative history), alongside Elspet Gray as Queen Gertrude and Robert East as Prince Harry. Peter Cook guest-starred as King Richard III.`,
          citation: `The Black Adder (1983) · Royal Family Cast`
        },
        {
          id: `s1-quotes-1`,
          era: `s1`,
          eraLabel: `Series 1 · Middle Ages (1485)`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“The Black Vegetable”`,
          prompt: `Upon becoming a prince in 1485, who initially wanted to be feared across the realm under the alias “The Black Vegetable” before Baldrick suggested “The Black Adder”?`,
          options: [
            `Prince Edmund, Duke of Edinburgh`,
            `Lord Percy Percy, Duke of Northumberland`,
            `Harry, Prince of Wales`,
            `Mad Gerald`
          ],
          correctIndex: 0,
          explanation: `Prince Edmund originally proposed calling himself “The Black Vegetable” until Baldrick talked him out of it and suggested “The Black Adder” — at which point Edmund promptly claimed the idea as his own.`,
          citation: `Series 1, Ep. 1: “The Foretelling”`
        },
        {
          id: `s1-quotes-2`,
          era: `s1`,
          eraLabel: `Series 1 · Middle Ages (1485)`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“Additional Dialogue by William Shakespeare”`,
          prompt: `Whose name appeared in the end credits of The Black Adder under this cheeky attribution for its parody of Tudor-style blank verse?`,
          options: [
            `William Shakespeare`,
            `Christopher Marlowe`,
            `Geoffrey Chaucer`,
            `Samuel Johnson`
          ],
          correctIndex: 0,
          explanation: `Written by Rowan Atkinson and Richard Curtis, The Black Adder featured mock-Shakespearean dialogue adapted for comic effect and credited “Additional Dialogue by William Shakespeare” at the close.`,
          citation: `The Black Adder (1983) · End Credits`
        },
        {
          id: `s1-quotes-3`,
          era: `s1`,
          eraLabel: `Series 1 · Middle Ages (1485)`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“It looked great, but it wasn’t as consistently funny as we would have liked.”`,
          prompt: `Who offered this candid post-mortem on the £1 million location-heavy production of Series 1?`,
          options: [
            `Rowan Atkinson`,
            `Michael Grade`,
            `Ben Elton`,
            `John Lloyd`
          ],
          correctIndex: 0,
          explanation: `Atkinson called the first series “odd” and “very extravagant” at a million pounds for six episodes — prompting BBC1 controller Michael Grade to demand drastic cost-cutting and sharper comedy before greenlighting Series 2.`,
          citation: `BBC Radio 4 · “I Have a Cunning Plan” (2003)`
        },
        {
          id: `s1-lore-1`,
          era: `s1`,
          eraLabel: `Series 1 · Middle Ages (1485)`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `Where was The Black Adder primarily filmed on location in February 1983, surrounded by large casts of extras and horses?`,
          options: [
            `Alnwick Castle in Northumberland`,
            `Warwick Castle in Warwickshire`,
            `Edinburgh Castle in Midlothian`,
            `Windsor Castle in Berkshire`
          ],
          correctIndex: 0,
          explanation: `Alnwick Castle and the surrounding Northumberland countryside doubled as medieval England in February 1983. The series was also a joint production with Australia’s Seven Network.`,
          citation: `Series 1 Production · Location Shoot`
        },
        {
          id: `s1-lore-2`,
          era: `s1`,
          eraLabel: `Series 1 · Middle Ages (1485)`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `Which deliberate historical anachronism appears in The Black Adder (set in 1485), even though the real event had occurred 32 years earlier in 1453?`,
          options: [
            `Constantinople is treated as not yet having fallen to the Ottoman Empire`,
            `The Spanish Armada sails up the Thames under Philip II`,
            `Napoleon Bonaparte threatens the Scottish border`,
            `Queen Victoria attends Edmund’s wedding to Princess Leia`
          ],
          correctIndex: 0,
          explanation: `Alongside its secret history of Bosworth Field, Series 1 played freely with timelines — treating Constantinople as unfallen in 1485 despite its 1453 conquest, setting a precedent of dramatic licence for all later series.`,
          citation: `Series 1 · Historical Dramatic Licence`
        },
        {
          id: `s1-lore-3`,
          era: `s1`,
          eraLabel: `Series 1 · Middle Ages (1485)`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `In the Series 1 finale “The Black Seal”, how long does Prince Edmund actually enjoy his hard-won crown as King of England?`,
          options: [
            `Roughly thirty seconds, before he unwittingly drinks the same poison that killed his family`,
            `Seven glorious years, until Henry Tudor finally captures him`,
            `Until morning, when Baldrick accidentally locks him inside a torture chair`,
            `He never becomes king; Lord Percy takes the throne instead`
          ],
          correctIndex: 0,
          explanation: `After his family and the six most evil men in England mistakenly drink poison, Edmund claims the crown — only to drink the fatal toast himself and die thirty seconds later.`,
          citation: `Series 1, Ep. 6: “The Black Seal”`
        },

        /* --- SERIES 2: BLACKADDER II (ELIZABETHAN) --- */
        {
          id: `s2-dramatis-1`,
          era: `s2`,
          eraLabel: `Series 2 · Elizabethan`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `Before becoming a regular in Series 3 and 4, which actor made two guest appearances in Blackadder II — first as Simon “Farters Parters” Partridge in “Beer” and then as Prince Ludwig the Indestructible in “Chains”?`,
          options: [
            `Hugh Laurie`,
            `Stephen Fry`,
            `Adrian Edmondson`,
            `Robbie Coltrane`
          ],
          correctIndex: 0,
          explanation: `Hugh Laurie appeared twice in Blackadder II: as Edmund’s friend Simon Partridge (“Mr. Ostrich”) and as the master-of-disguise villain Prince Ludwig, who murders the entire Elizabethan court in the finale.`,
          citation: `Blackadder II (1986) · “Beer” & “Chains”`
        },
        {
          id: `s2-dramatis-2`,
          era: `s2`,
          eraLabel: `Series 2 · Elizabethan`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `According to the end-theme lyrics of the Blackadder II episode “Head”, what is Lord Edmund Blackadder’s relationship to Prince Edmund of Series 1?`,
          options: [
            `His great-grandson`,
            `His younger twin brother`,
            `His second cousin twice removed`,
            `No blood relation — merely a distant namesake`
          ],
          correctIndex: 0,
          explanation: `The countertenor end-theme lyrics in “Head” specify that Elizabethan Lord Blackadder is the great-grandson of the previous incarnation — though the show never explains how a clan of mostly lifelong bachelors managed to father children.`,
          citation: `Series 2, Ep. 2: “Head” · End Theme`
        },
        {
          id: `s2-dramatis-3`,
          era: `s2`,
          eraLabel: `Series 2 · Elizabethan`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `Played by Gabrielle Glaister, which character disguises herself as a boy to earn a well-paying job in Blackadder II before the name reappears on the Western Front in Series 4?`,
          options: [
            `Kate, better known as “Bob”`,
            `Nurse Mary Fletcher-Brown`,
            `Amy Hardwood, “The Shadow”`,
            `Nursie’s niece Bernard`
          ],
          correctIndex: 0,
          explanation: `Gabrielle Glaister played Kate / “Bob” in “Bells” (Blackadder II) — inspiring a baffled attraction in Lord Blackadder — and later returned as Driver Parkhurst (“Bob”) in Blackadder Goes Forth.`,
          citation: `Blackadder II · Ep. 1: “Bells”`
        },
        {
          id: `s2-quotes-1`,
          era: `s2`,
          eraLabel: `Series 2 · Elizabethan`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“The eyes are open, the mouth moves, but Mr. Brain has long since departed, hasn’t he, Percy?”`,
          prompt: `Ranked third in Radio Times’s 2008 poll of the top television putdowns of the past 40 years, who delivers this surgical insult?`,
          options: [
            `Edmund, Lord Blackadder`,
            `Lord Melchett`,
            `Queen Elizabeth I (“Queenie”)`,
            `Lord Flashheart`
          ],
          correctIndex: 0,
          explanation: `Lord Edmund Blackadder despises his dimwitted friend Lord Percy even more than his medieval ancestor did, summing up Percy’s vacant stare with one of British comedy’s most celebrated putdowns.`,
          citation: `Blackadder II · Radio Times Top Putdowns (#3)`
        },
        {
          id: `s2-quotes-2`,
          era: `s2`,
          eraLabel: `Series 2 · Elizabethan`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“Woof!”`,
          prompt: `Which arrogant Elizabethan swashbuckler bursts through doors with this signature bark, serves as best man at Blackadder’s wedding, and promptly absconds with the bride?`,
          options: [
            `Lord Flashheart`,
            `Captain Redbeard Rum`,
            `Sir Walter Raleigh`,
            `Prince Ludwig the Indestructible`
          ],
          correctIndex: 0,
          explanation: `Rik Mayall stole “Bells” as the irrepressible Lord Flashheart — stealing Kate (“Bob”) right at the altar. Mayall later reprised the Flashheart persona as a WWI flying ace in Series 4 and as Robin Hood in Back & Forth.`,
          citation: `Blackadder II, Ep. 1: “Bells”`
        },
        {
          id: `s2-quotes-3`,
          era: `s2`,
          eraLabel: `Series 2 · Elizabethan`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“The most fanatical in England”`,
          prompt: `Which pious visitors to Blackadder’s house earn this description before their Puritan dinner collides with a drinking contest, a phallic turnip, and a very drunk Lord Percy?`,
          options: [
            `Blackadder’s Puritan aunt and uncle, Lady and Lord Whiteadder`,
            `The Bishop of Bath and Wells and his Black Monks`,
            `Queen Elizabeth I and Nursie`,
            `Sir Walter Raleigh and Captain Redbeard Rum`
          ],
          correctIndex: 0,
          explanation: `Miriam Margolyes played Blackadder’s fiercely Puritan aunt, Lady Whiteadder, in “Beer”. Margolyes also appeared in Series 1 as the Spanish Infanta and in Blackadder’s Christmas Carol as Queen Victoria.`,
          citation: `Blackadder II, Ep. 5: “Beer”`
        },
        {
          id: `s2-lore-1`,
          era: `s2`,
          eraLabel: `Series 2 · Elizabethan`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `Following a three-year hiatus after Series 1, what major production shift did BBC1 controller Michael Grade and new co-writer Ben Elton enforce for Blackadder II?`,
          options: [
            `Filming virtually exclusively on indoor studio sets before a live audience`,
            `Doubling the location budget and adding sea battles off Plymouth`,
            `Replacing Rowan Atkinson with a rotating cast of guest leads`,
            `Shooting without a studio audience and dubbing laughter in post-production`
          ],
          correctIndex: 0,
          explanation: `To slash costs after Series 1’s £1 million outlay, Blackadder II abandoned outdoor location shoots in favour of reusable indoor sets (Queenie’s throne room and Blackadder’s front room) taped in front of a live audience.`,
          citation: `Series 2 Production · BBC Studio Pivot`
        },
        {
          id: `s2-lore-2`,
          era: `s2`,
          eraLabel: `Series 2 · Elizabethan`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `In the episode “Money”, what overdue financial obligation puts Lord Blackadder in mortal peril of impalement by the baby-eating Bishop of Bath and Wells?`,
          options: [
            `An unpaid £1,000 loan from the Black Monks`,
            `A £500 betting debt to Sir Walter Raleigh`,
            `Unpaid ship-building taxes owed to Queenie`,
            `Three years of arrears on Baldrick’s turnip allowance`
          ],
          correctIndex: 0,
          explanation: `Ronald Lacey played the terrifying Bishop of Bath and Wells, who threatened Blackadder with torture and impalement over a £1,000 debt owed to the Black Monks.`,
          citation: `Blackadder II, Ep. 4: “Money”`
        },
        {
          id: `s2-lore-3`,
          era: `s2`,
          eraLabel: `Series 2 · Elizabethan`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `How did composer Howard Goodall adapt the Blackadder theme tune to suit the Elizabethan setting of Blackadder II?`,
          options: [
            `Recorder, string quartet, and electric guitar, with a countertenor singing episode-specific lyrics at the end`,
            `Trumpets and timpani in the style of medieval royal fanfares`,
            `Oboe, cello, and harpsichord arranged as a stately minuet`,
            `A military brass band marching in slow time`
          ],
          correctIndex: 0,
          explanation: `Goodall kept the same core melody across every series while re-scoring it per era: Elizabethan II paired recorder and string quartet with electric guitar, closed by a countertenor mocking each episode’s events.`,
          citation: `Howard Goodall · Theme Tune Scoring`
        },

        /* --- SERIES 3: BLACKADDER THE THIRD (REGENCY) --- */
        {
          id: `s3-dramatis-1`,
          era: `s3`,
          eraLabel: `Series 3 · Regency`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `What unique distinction does Mr. Edmund Blackadder Esquire hold among the four main-series Blackadder protagonists?`,
          options: [
            `He is the only main-series Blackadder not seen killed at the end of his series`,
            `He is the only Blackadder who openly marries into the royal family during his series`,
            `He is the only Blackadder who employs Lord Percy as his butler`,
            `He is the only Blackadder played by Stephen Fry`
          ],
          correctIndex: 0,
          explanation: `In “Duel and Duality”, Blackadder swaps clothes with the Prince Regent before facing the Duke of Wellington, survives via a silver cigarette box, and lets Wellington execute the disguised Prince — leaving Blackadder posing as the future King Edmund III.`,
          citation: `Series 3, Ep. 6: “Duel and Duality”`
        },
        {
          id: `s3-dramatis-2`,
          era: `s3`,
          eraLabel: `Series 3 · Regency`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `In the French Revolution episode “Nob and Nobility”, which regular cast member played Lord Topper (alias Le Comte de Frou Frou), sharing the Scarlet Pimpernel identity with Nigel Planer’s Lord Smedley?`,
          options: [
            `Tim McInnerny`,
            `Hugh Laurie`,
            `Chris Barrie`,
            `Ben Elton`
          ],
          correctIndex: 0,
          explanation: `Tim McInnerny stepped back from a full-series role in Blackadder the Third, appearing memorably in “Nob and Nobility” as one half of the irritating Scarlet Pimpernel duo — both of whom Blackadder tricks into taking suicide pills.`,
          citation: `Series 3, Ep. 3: “Nob and Nobility”`
        },
        {
          id: `s3-dramatis-3`,
          era: `s3`,
          eraLabel: `Series 3 · Regency`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `Which actor played the comically verbose lexicographer Dr. Samuel Johnson, whose ten-year Dictionary manuscript is accidentally destroyed by Baldrick?`,
          options: [
            `Robbie Coltrane`,
            `Geoffrey Palmer`,
            `Stephen Fry`,
            `Warren Clarke`
          ],
          correctIndex: 0,
          explanation: `Robbie Coltrane starred as Dr. Samuel Johnson in “Ink and Incapability”. After Johnson storms out leaving his manuscript behind, Baldrick unwittingly uses it to light the fire — forcing Blackadder to scramble to rewrite the entire English language.`,
          citation: `Series 3, Ep. 2: “Ink and Incapability”`
        },
        {
          id: `s3-quotes-1`,
          era: `s3`,
          eraLabel: `Series 3 · Regency`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“If I’m running short of cash, all I have to do is go upstairs and ask Prince Fathead for a raise.”`,
          prompt: `Who casually sums up his Regency financial plan with this assessment of his royal employer?`,
          options: [
            `Mr. Edmund Blackadder, Esquire`,
            `William Pitt the Younger`,
            `Mrs. Miggins`,
            `The Duke of Wellington`
          ],
          correctIndex: 0,
          explanation: `Despite his sharp intellect, Butler Blackadder lacks a personal fortune — relying on his fluctuating royal wage packet and, apparently, stealing and selling the Prince Regent’s socks.`,
          citation: `Blackadder the Third (1987) · Butler’s Finances`
        },
        {
          id: `s3-quotes-2`,
          era: `s3`,
          eraLabel: `Series 3 · Regency`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“Ooh la la and an éclair for both of us!”`,
          prompt: `Which coffee-shop proprietor utters this delighted cry concerning the fleeing French aristocrats in Blackadder the Third?`,
          options: [
            `Mrs. Miggins`,
            `Amy Hardwood (“The Shadow”)`,
            `Nursie`,
            `Lady Whiteadder`
          ],
          correctIndex: 0,
          explanation: `Played by Helen Atkinson-Wood in all six episodes of Series 3, Mrs. Miggins ran the local coffee house (having previously been mentioned several times in Blackadder II and once more in the finale of Series 4).`,
          citation: `Blackadder the Third · Mrs. Miggins`
        },
        {
          id: `s3-quotes-3`,
          era: `s3`,
          eraLabel: `Series 3 · Regency`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“Prince Fathead”`,
          prompt: `Whose socks does Mr. Blackadder secretly steal and sell off while privately referring to him as “Prince Fathead”?`,
          options: [
            `George, the Prince Regent (later George IV)`,
            `William Pitt the Younger`,
            `Lord Byron`,
            `King Richard IV`
          ],
          correctIndex: 0,
          explanation: `Hugh Laurie portrayed George, Prince Regent as an extravagantly dimwitted fop — endlessly easy for his cunning butler to scam, flatter, and fleece.`,
          citation: `Blackadder the Third · Royal Household`
        },
        {
          id: `s3-lore-1`,
          era: `s3`,
          eraLabel: `Series 3 · Regency`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `Which Regency novelist’s titles inspired the alliterative episode names of Blackadder the Third, such as “Sense and Senility” and “Ink and Incapability”?`,
          options: [
            `Jane Austen (Sense and Sensibility; Pride and Prejudice)`,
            `Mary Shelley (Frankenstein)`,
            `Charles Dickens (Great Expectations)`,
            `Charlotte Brontë (Jane Eyre)`
          ],
          correctIndex: 0,
          explanation: `All six Series 3 episodes — Dish and Dishonesty, Ink and Incapability, Nob and Nobility, Sense and Senility, Amy and Amiability, and Duel and Duality — parody Jane Austen’s paired-noun titles.`,
          citation: `Blackadder the Third (1987) · Episode Naming`
        },
        {
          id: `s3-lore-2`,
          era: `s3`,
          eraLabel: `Series 3 · Regency`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `In “Dish and Dishonesty”, which real-life British political commentator appeared as “his own great-great-great grandfather” covering Baldrick’s rotten-borough by-election?`,
          options: [
            `Vincent Hanna`,
            `Jeremy Paxman`,
            `John Sergeant`,
            `David Dimbleby`
          ],
          correctIndex: 0,
          explanation: `Television election specialist Vincent Hanna gave a running “live” broadcast-style commentary of the corrupt Dunny-on-the-Wold count through the town hall window, interviewing candidates and agents in modern style.`,
          citation: `Series 3, Ep. 1: “Dish and Dishonesty”`
        },
        {
          id: `s3-lore-3`,
          era: `s3`,
          eraLabel: `Series 3 · Regency`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `In “Duel and Duality”, what unexpected item saves Mr. Blackadder when the Duke of Wellington shoots him during their duel?`,
          options: [
            `A conveniently placed cigarette box that Wellington himself had given him`,
            `A thick sheaf of Dr. Johnson’s rejected dictionary definitions`,
            `A stolen pair of the Prince Regent’s reinforced silk socks`,
            `A silver turnip medallion forged by Baldrick`
          ],
          correctIndex: 0,
          explanation: `Wellington interprets Blackadder’s survival via the cigarette box as divine proof that God is preserving the Prince for greater things — and then promptly shoots the real Prince Regent (disguised as the butler) for insulting him.`,
          citation: `Series 3, Ep. 6: “Duel and Duality”`
        },

        /* --- SERIES 4: BLACKADDER GOES FORTH (WWI, 1917) --- */
        {
          id: `s4-dramatis-1`,
          era: `s4`,
          eraLabel: `Series 4 · WWI (1917)`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `Which short-tempered, by-the-book staff officer serves General Melchett 35 miles behind the lines while enduring Blackadder’s relentless mockery of his surname?`,
          options: [
            `Captain Kevin Darling`,
            `Lieutenant George Colthurst`,
            `Squadron Commander Lord Flashheart`,
            `Private Fraser`
          ],
          correctIndex: 0,
          explanation: `Tim McInnerny played Captain Kevin Darling — pencil-pusher supreme and Blackadder’s nemesis — who panders to Melchett to stay far away from the front, only to be sent into the trenches in the final episode.`,
          citation: `Blackadder Goes Forth (1989) · Cast`
        },
        {
          id: `s4-dramatis-2`,
          era: `s4`,
          eraLabel: `Series 4 · WWI (1917)`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `Which alternative-comedy actor guest-starred as Baron Manfred von Richthofen (“The Red Baron”) in “Private Plane” before being shot mid-speech by Lord Flashheart?`,
          options: [
            `Adrian Edmondson`,
            `Nigel Planer`,
            `Chris Barrie`,
            `Stephen Frost`
          ],
          correctIndex: 0,
          explanation: `Adrian Edmondson played the Red Baron opposite his longtime comedy partner Rik Mayall (as Royal Flying Corps Squadron Commander Lord Flashheart, credited as “Flasheart”), who rescues Blackadder and runs off with Bob.`,
          citation: `Series 4, Ep. 4: “Private Plane”`
        },
        {
          id: `s4-dramatis-3`,
          era: `s4`,
          eraLabel: `Series 4 · WWI (1917)`,
          category: `dramatis`,
          categoryLabel: `Dramatis Personae`,
          quote: ``,
          prompt: `Who portrayed Field Marshal Sir Douglas Haig in “Goodbyeee”, the poignant final episode of Blackadder Goes Forth?`,
          options: [
            `Geoffrey Palmer`,
            `Tom Baker`,
            `Simon Jones`,
            `Bill Wallis`
          ],
          correctIndex: 0,
          explanation: `Geoffrey Palmer played Field Marshal Haig in “Goodbyeee”, while Bill Wallis appeared in “General Hospital” as Brigadier Sir Bernard Proudfoot Smith — marking Wallis’s third distinct guest role across the series.`,
          citation: `Series 4, Ep. 6: “Goodbyeee”`
        },
        {
          id: `s4-quotes-1`,
          era: `s4`,
          eraLabel: `Series 4 · WWI (1917)`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“It’ll be the last thing Fritz will expect.”`,
          prompt: `Who defends his catastrophic strategy of ordering British troops to walk very slowly toward the German trenches with this cheerful observation?`,
          options: [
            `General Melchett`,
            `Captain Kevin Darling`,
            `Lieutenant George`,
            `Captain Edmund Blackadder`
          ],
          correctIndex: 0,
          explanation: `Stephen Fry’s General Melchett commands from a French château miles from danger, embodying the blustering incompetence and life-wasting tactics satirized throughout Blackadder Goes Forth.`,
          citation: `Blackadder Goes Forth · General Melchett`
        },
        {
          id: `s4-quotes-2`,
          era: `s4`,
          eraLabel: `Series 4 · WWI (1917)`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“Pygmies armed with sharpened kiwi fruit and mangoes”`,
          prompt: `According to Captain Blackadder, what fearsome adversaries did the British Army defeat at the 1892 Battle of Mboto Gorge, where he earned his stripes?`,
          options: [
            `Pygmies armed with sharpened kiwi fruit and mangoes`,
            `Cavalry regiments riding belligerent badgers`,
            `Prussian grenadiers wielding stale baguettes`,
            `Mutinous turnip farmers from Dunny-on-the-Wold`
          ],
          correctIndex: 0,
          explanation: `Blackadder joined the late-Victorian army for easy colonial glory — explaining why he finds fighting actual German soldiers with live artillery in 1917 both distasteful and deeply unfair.`,
          citation: `Blackadder Goes Forth · Mboto Gorge Backstory`
        },
        {
          id: `s4-quotes-3`,
          era: `s4`,
          eraLabel: `Series 4 · WWI (1917)`,
          category: `quotes`,
          categoryLabel: `Who Said It?`,
          quote: `“How do you like yours, Darling? Ah, Cappuccino..”`,
          prompt: `Which infamous trench beverage prepared by Private S. Baldrick — alongside his gourmet cooked rats — inspired this line?`,
          options: [
            `Coffee brewed from trench mud`,
            `Turnip-infused port wine`,
            `Boiled boot-leather broth`,
            `Warm rainwater stirred with gunpowder`
          ],
          correctIndex: 0,
          explanation: `In the privations of 1917 trench warfare, Private Baldrick is reduced to cooking rats and brewing “coffee” straight from the mud of the dugout floor.`,
          citation: `Blackadder Goes Forth · Trench Rations`
        },
        {
          id: `s4-lore-1`,
          era: `s4`,
          eraLabel: `Series 4 · WWI (1917)`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `Exactly how far behind the Western Front is General Melchett’s luxurious French château located in Blackadder Goes Forth?`,
          options: [
            `35 miles (56 km) from the front`,
            `3.5 miles from the front`,
            `120 miles away in coastal Normandy`,
            `Directly beneath Blackadder’s dugout`
          ],
          correctIndex: 0,
          explanation: `General Melchett rallies his troops with boundless enthusiasm from a French château safely situated 35 miles (56 km) behind the front lines.`,
          citation: `Blackadder Goes Forth (1989) · Setting`
        },
        {
          id: `s4-lore-2`,
          era: `s4`,
          eraLabel: `Series 4 · WWI (1917)`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `Which musical ensemble performed Howard Goodall’s military arrangement of the Blackadder theme tune for Blackadder Goes Forth?`,
          options: [
            `The Band of the 3rd Battalion, Royal Anglian Regiment`,
            `The Band of the Coldstream Guards`,
            `The Royal Flying Corps Brass Ensemble`,
            `The BBC Symphony Orchestra`
          ],
          correctIndex: 0,
          explanation: `Goodall’s theme was performed by The Band of the 3rd Battalion, Royal Anglian Regiment — giving Series 4 a crisp marching-band cadence that turns hauntingly sparse on solo piano in the final scene.`,
          citation: `Howard Goodall · Series 4 Theme Credits`
        },
        {
          id: `s4-lore-3`,
          era: `s4`,
          eraLabel: `Series 4 · WWI (1917)`,
          category: `lore`,
          categoryLabel: `World & Historical Lore`,
          quote: ``,
          prompt: `What visual and musical transition closes “Goodbyeee”, helping earn Blackadder Goes Forth #16 on the BFI’s 100 Greatest British Television Programmes?`,
          options: [
            `Slow-motion charge into no man’s land set to a minimal piano theme, fading into a sunny poppy field and birdsong`,
            `A sudden time-machine flash returning the platoon to New Year’s Eve 1999`,
            `Blackadder disguising himself as General Melchett and boarding a train to Paris`,
            `An upbeat countertenor reprise mocking Field Marshal Haig`
          ],
          correctIndex: 0,
          explanation: `Blackadder, Baldrick, George, and Darling finally go “over the top” into smoke and gunfire in slow motion as a slow, minimal piano version of the theme fades into sunlit poppies and birdsong — leaving their fate unspoken.`,
          citation: `Series 4, Ep. 6: “Goodbyeee” · BFI TV 100 (#16)`
        }
      ];

      /* ======================================================================
         2. RANK LADDER & ERA METADATA
         ====================================================================== */
      var RANK_TIERS = [
        {
          minPct: 95,
          tier: `Tier VI`,
          title: `Lord Blackadder Mastermind`,
          verdict: `Supreme, icy cunning. The Bishop of Bath and Wells trembles, Wellington tips his hat, and even Queenie spares your neck—at least until Tuesday.`
        },
        {
          minPct: 85,
          tier: `Tier V`,
          title: `Mr. E. Blackadder, Esq.`,
          verdict: `Devious, well-read, and sharp enough to sell the Prince Regent’s socks back to him at a handsome markup.`
        },
        {
          minPct: 70,
          tier: `Tier IV`,
          title: `Captain Kevin Darling`,
          verdict: `Meticulous, by-the-book, and deeply anxious about stationery. You have survived General Melchett’s inspection—though your surname remains perilous.`
        },
        {
          minPct: 50,
          tier: `Tier III`,
          title: `Lord Percy Percy`,
          verdict: `The eyes are open, the mouth moves, and occasionally—almost by accident—something vaguely resembling a historical fact emerges.`
        },
        {
          minPct: 25,
          tier: `Tier II`,
          title: `Private S. Baldrick`,
          verdict: `You possess a cunning plan, though unfortunately it appears to involve boiling a rat and calling it a cappuccino.`
        },
        {
          minPct: 0,
          tier: `Tier I`,
          title: `Baldrick’s Turnip`,
          verdict: `Your intellect has the approximate cognitive density of a particularly disappointing root vegetable. Back to the dugout with you.`
        }
      ];

      var ERA_NAMES = {
        all: `All Four Series (1485–1917)`,
        s1: `Series 1: Middle Ages (1485)`,
        s2: `Series 2: Elizabethan (1558–1603)`,
        s3: `Series 3: Regency (Late 18th–19th c.)`,
        s4: `Series 4: Great War (1917)`
      };

      var CAT_NAMES = {
        all: `General Paper`,
        dramatis: `Dramatis Personae`,
        quotes: `Who Said It?`,
        lore: `World & Historical Lore`
      };

      /* ======================================================================
         3. APPLICATION STATE
         ====================================================================== */
      var appState = {
        selectedEra: `all`,
        selectedCategory: `all`,
        selectedLength: `12`,
        selectedOrder: `shuffled`,
        stats: {
          sittings: 0,
          totalAnswered: 0,
          totalCorrect: 0,
          bestPct: null,
          bestRank: `Untested`,
          solvedIds: []
        }
      };

      var session = {
        active: false,
        questions: [],
        currentIndex: 0,
        score: 0,
        streak: 0,
        bestStreak: 0,
        answered: false,
        records: [],
        elapsedSeconds: 0,
        timerId: null
      };

      /* ======================================================================
         4. PERSISTENCE HELPERS (notebookAppApi)
         ====================================================================== */
      async function loadPersistedState() {
        try {
          if (window.notebookAppApi && typeof window.notebookAppApi.getAppState === 'function') {
            var saved = await window.notebookAppApi.getAppState();
            if (saved && typeof saved === 'object') {
              if (saved.selectedEra && ERA_NAMES[saved.selectedEra]) appState.selectedEra = saved.selectedEra;
              if (saved.selectedCategory && CAT_NAMES[saved.selectedCategory]) appState.selectedCategory = saved.selectedCategory;
              if (saved.selectedLength) appState.selectedLength = saved.selectedLength;
              if (saved.selectedOrder) appState.selectedOrder = saved.selectedOrder;
              if (saved.stats && typeof saved.stats === 'object') {
                appState.stats.sittings = Number(saved.stats.sittings) || 0;
                appState.stats.totalAnswered = Number(saved.stats.totalAnswered) || 0;
                appState.stats.totalCorrect = Number(saved.stats.totalCorrect) || 0;
                appState.stats.bestPct = saved.stats.bestPct !== null && saved.stats.bestPct !== undefined ? Number(saved.stats.bestPct) : null;
                appState.stats.bestRank = typeof saved.stats.bestRank === 'string' ? saved.stats.bestRank : `Untested`;
                appState.stats.solvedIds = Array.isArray(saved.stats.solvedIds) ? saved.stats.solvedIds : [];
              }
            }
          }
        } catch (err) {
          /* Ignore storage unavailability */
        }
      }

      async function savePersistedState() {
        try {
          if (window.notebookAppApi && typeof window.notebookAppApi.setAppState === 'function') {
            await window.notebookAppApi.setAppState({
              selectedEra: appState.selectedEra,
              selectedCategory: appState.selectedCategory,
              selectedLength: appState.selectedLength,
              selectedOrder: appState.selectedOrder,
              stats: appState.stats
            });
          }
        } catch (err) {
          /* Ignore storage errors */
        }
      }

      /* ======================================================================
         5. UTILITY FUNCTIONS
         ====================================================================== */
      function byId(id) {
        return document.getElementById(id);
      }

      function shuffleArray(arr) {
        var copy = arr.slice();
        for (var i = copy.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = copy[i];
          copy[i] = copy[j];
          copy[j] = tmp;
        }
        return copy;
      }

      function formatTime(totalSec) {
        var mins = Math.floor(totalSec / 60);
        var secs = totalSec % 60;
        var mStr = mins < 10 ? `0` + mins : String(mins);
        var sStr = secs < 10 ? `0` + secs : String(secs);
        return mStr + `:` + sStr;
      }

      function getRankForPct(pct) {
        for (var i = 0; i < RANK_TIERS.length; i++) {
          if (pct >= RANK_TIERS[i].minPct) return RANK_TIERS[i];
        }
        return RANK_TIERS[RANK_TIERS.length - 1];
      }

      function getFilteredQuestions(era, category) {
        return QUIZ_JSON_DATASET.filter(function (q) {
          var eraOk = era === `all` || q.era === era;
          var catOk = category === `all` || q.category === category;
          return eraOk && catOk;
        });
      }

      function escapeCsvCell(val) {
        var s = String(val == null ? `` : val).replace(/"/g, `""`);
        return `"` + s + `"`;
      }

      /* ======================================================================
         6. DASHBOARD RENDERING & FILTER CONTROLS
         ====================================================================== */
      function renderDashboard() {
        var root = byId(`app-root`);
        if (root) root.setAttribute(`data-era`, appState.selectedEra);

        // Update era tabs
        var eras = [`all`, `s1`, `s2`, `s3`, `s4`];
        eras.forEach(function (e) {
          var tab = byId(`tab-` + e);
          if (tab) tab.setAttribute(`aria-pressed`, appState.selectedEra === e ? `true` : `false`);
        });

        var eraNote = byId(`active-era-note`);
        if (eraNote) eraNote.textContent = ERA_NAMES[appState.selectedEra];

        // Update category counts for current era
        var cats = [`all`, `dramatis`, `quotes`, `lore`];
        cats.forEach(function (c) {
          var btn = byId(`cat-` + c);
          if (btn) btn.setAttribute(`aria-pressed`, appState.selectedCategory === c ? `true` : `false`);
          var countEl = byId(`count-cat-` + c);
          if (countEl) {
            var n = getFilteredQuestions(appState.selectedEra, c).length;
            countEl.textContent = n + (n === 1 ? ` Q` : ` Qs`);
          }
        });

        var pool = getFilteredQuestions(appState.selectedEra, appState.selectedCategory);
        var poolTag = byId(`pool-summary-tag`);
        if (poolTag) poolTag.textContent = pool.length + ` Questions Available`;

        // Sync select controls
        var lenSel = byId(`select-length`);
        if (lenSel) lenSel.value = appState.selectedLength;
        var ordSel = byId(`select-order`);
        if (ordSel) ordSel.value = appState.selectedOrder;

        updateSetupPreview();
        renderCareerLedger();
      }

      function updateSetupPreview() {
        var lenSel = byId(`select-length`);
        var ordSel = byId(`select-order`);
        if (lenSel) appState.selectedLength = lenSel.value;
        if (ordSel) appState.selectedOrder = ordSel.value;

        var pool = getFilteredQuestions(appState.selectedEra, appState.selectedCategory);
        var count = appState.selectedLength === `all`
          ? pool.length
          : Math.min(pool.length, Number(appState.selectedLength) || pool.length);

        var readout = byId(`setup-readout`);
        if (readout) {
          readout.textContent = count + ` of ` + pool.length + ` matching questions queued`;
        }
        var startBtn = byId(`btn-start-quiz`);
        if (startBtn) startBtn.disabled = pool.length === 0;
        savePersistedState();
      }

      function renderCareerLedger() {
        var sittingsEl = byId(`stat-sittings`);
        var sittingsSub = byId(`stat-sittings-sub`);
        var accEl = byId(`stat-accuracy`);
        var corrTotalEl = byId(`stat-correct-total`);
        var rankEl = byId(`stat-rank`);
        var bestSub = byId(`stat-best-score`);
        var covEl = byId(`stat-coverage`);

        if (sittingsEl) sittingsEl.textContent = String(appState.stats.sittings);
        if (sittingsSub) {
          sittingsSub.textContent = appState.stats.sittings === 0
            ? `Fresh parchment`
            : (appState.stats.sittings === 1 ? `1 sitting logged` : appState.stats.sittings + ` sittings logged`);
        }
        if (accEl) {
          if (appState.stats.totalAnswered > 0) {
            var pct = Math.round((appState.stats.totalCorrect / appState.stats.totalAnswered) * 100);
            accEl.textContent = pct + `%`;
          } else {
            accEl.textContent = `—`;
          }
        }
        if (corrTotalEl) {
          corrTotalEl.textContent = appState.stats.totalCorrect + ` of ` + appState.stats.totalAnswered + ` answered`;
        }
        if (rankEl) rankEl.textContent = appState.stats.bestRank || `Untested`;
        if (bestSub) {
          bestSub.textContent = appState.stats.bestPct !== null
            ? `Best sitting: ` + appState.stats.bestPct + `%`
            : `Complete a sitting`;
        }
        if (covEl) {
          covEl.textContent = appState.stats.solvedIds.length + ` / ` + QUIZ_JSON_DATASET.length;
        }

        // Per-series mastery
        [`s1`, `s2`, `s3`, `s4`].forEach(function (era) {
          var el = byId(`mastery-` + era);
          if (!el) return;
          var totalInEra = QUIZ_JSON_DATASET.filter(function (q) { return q.era === era; }).length;
          var solvedInEra = QUIZ_JSON_DATASET.filter(function (q) {
            return q.era === era && appState.stats.solvedIds.indexOf(q.id) !== -1;
          }).length;
          el.textContent = solvedInEra + ` / ` + totalInEra + ` Solved`;
        });
      }

      /* ======================================================================
         7. GLOBAL HANDLERS (HOISTED)
         ====================================================================== */
      window.selectEra = function (era) {
        appState.selectedEra = era;
        renderDashboard();
        savePersistedState();
      };

      window.selectCategory = function (cat) {
        appState.selectedCategory = cat;
        renderDashboard();
        savePersistedState();
      };

      window.updateSetupPreview = updateSetupPreview;

      window.handleResetLedger = function (btn) {
        if (!btn) return;
        if (btn.dataset.armed !== `true`) {
          btn.dataset.armed = `true`;
          btn.textContent = `Click again to confirm reset`;
          setTimeout(function () {
            if (btn.dataset.armed === `true`) {
              btn.dataset.armed = `false`;
              btn.textContent = `Clear Career Ledger`;
            }
          }, 4000);
          return;
        }
        btn.dataset.armed = `false`;
        btn.textContent = `Clear Career Ledger`;
        appState.stats = {
          sittings: 0,
          totalAnswered: 0,
          totalCorrect: 0,
          bestPct: null,
          bestRank: `Untested`,
          solvedIds: []
        };
        renderCareerLedger();
        savePersistedState();
      };

      /* ======================================================================
         8. QUIZ ENGINE
         ====================================================================== */
      function showView(viewId) {
        [`dashboard-view`, `quiz-view`, `summary-view`].forEach(function (id) {
          var el = byId(id);
          if (el) {
            if (id === viewId) el.classList.remove(`hidden`);
            else el.classList.add(`hidden`);
          }
        });
      }

      function stopTimer() {
        if (session.timerId !== null) {
          clearInterval(session.timerId);
          session.timerId = null;
        }
      }

      function startTimer() {
        stopTimer();
        session.elapsedSeconds = 0;
        var timerEl = byId(`q-timer`);
        if (timerEl) timerEl.textContent = `00:00`;
        session.timerId = setInterval(function () {
          session.elapsedSeconds++;
          var t = byId(`q-timer`);
          if (t) t.textContent = formatTime(session.elapsedSeconds);
        }, 1000);
      }

      function launchSession(questionList, customTitle) {
        if (!questionList || questionList.length === 0) return;
        session.active = true;
        session.questions = questionList.map(function (q) {
          // Randomize option order cleanly while tracking correct answer text
          var correctText = q.options[q.correctIndex];
          var shuffledOpts = shuffleArray(q.options);
          return {
            id: q.id,
            era: q.era,
            eraLabel: q.eraLabel,
            category: q.category,
            categoryLabel: q.categoryLabel,
            quote: q.quote,
            prompt: q.prompt,
            options: shuffledOpts,
            correctIndex: shuffledOpts.indexOf(correctText),
            explanation: q.explanation,
            citation: q.citation
          };
        });
        session.currentIndex = 0;
        session.score = 0;
        session.streak = 0;
        session.bestStreak = 0;
        session.answered = false;
        session.records = [];

        var headingEl = byId(`quiz-topic-heading`);
        if (headingEl) {
          headingEl.textContent = customTitle || (ERA_NAMES[appState.selectedEra] + ` · ` + CAT_NAMES[appState.selectedCategory]);
        }

        showView(`quiz-view`);
        startTimer();
        renderCurrentQuestion();
      }

      window.startQuiz = function () {
        var pool = getFilteredQuestions(appState.selectedEra, appState.selectedCategory);
        if (pool.length === 0) return;
        var ordered = appState.selectedOrder === `shuffled` ? shuffleArray(pool) : pool.slice();
        var limit = appState.selectedLength === `all`
          ? ordered.length
          : Math.min(ordered.length, Number(appState.selectedLength) || ordered.length);
        launchSession(ordered.slice(0, limit));
      };

      window.retakeSameSetup = function () {
        window.startQuiz();
      };

      window.retryMissedQuestions = function () {
        var missedIds = session.records.filter(function (r) { return !r.isCorrect; }).map(function (r) { return r.question.id; });
        var missedPool = QUIZ_JSON_DATASET.filter(function (q) { return missedIds.indexOf(q.id) !== -1; });
        if (missedPool.length === 0) return;
        launchSession(missedPool, `Remedial Sitting · Missed Questions`);
      };

      window.abandonQuiz = function () {
        stopTimer();
        session.active = false;
        renderDashboard();
        showView(`dashboard-view`);
      };

      window.returnToDashboard = function () {
        stopTimer();
        session.active = false;
        renderDashboard();
        showView(`dashboard-view`);
      };

      function renderCurrentQuestion() {
        var q = session.questions[session.currentIndex];
        if (!q) return;
        session.answered = false;

        // Sync era color on stage and root
        var root = byId(`app-root`);
        if (root) root.setAttribute(`data-era`, q.era);
        var stage = byId(`question-stage`);
        if (stage) stage.setAttribute(`data-era`, q.era);

        // Update telemetry
        var total = session.questions.length;
        var progEl = byId(`q-progress`);
        if (progEl) progEl.textContent = (session.currentIndex + 1) + ` / ` + total;
        var scoreEl = byId(`q-score`);
        if (scoreEl) scoreEl.textContent = session.score + (session.score === 1 ? ` pt` : ` pts`);
        var streakEl = byId(`q-streak`);
        if (streakEl) streakEl.textContent = String(session.streak);

        var bar = byId(`q-progress-bar`);
        if (bar) {
          var pct = Math.round((session.currentIndex / total) * 100);
          bar.style.width = pct + `%`;
        }

        // Badges & prompt
        var eraBadge = byId(`q-era-badge`);
        if (eraBadge) eraBadge.textContent = q.eraLabel;
        var catBadge = byId(`q-cat-badge`);
        if (catBadge) catBadge.textContent = q.categoryLabel;

        var quoteBox = byId(`q-quote-box`);
        if (quoteBox) {
          if (q.quote && q.quote.trim().length > 0) {
            quoteBox.textContent = q.quote;
            quoteBox.classList.remove(`hidden`);
          } else {
            quoteBox.textContent = ``;
            quoteBox.classList.add(`hidden`);
          }
        }

        var promptEl = byId(`q-prompt`);
        if (promptEl) promptEl.textContent = q.prompt;

        // Options
        var optionsEl = byId(`q-options`);
        if (optionsEl) {
          optionsEl.innerHTML = ``;
          var letters = [`A`, `B`, `C`, `D`];
          q.options.forEach(function (optText, idx) {
            var btn = document.createElement(`button`);
            btn.type = `button`;
            btn.className = `option-btn`;
            btn.setAttribute(`data-idx`, String(idx));
            btn.onclick = function () { submitAnswer(idx); };

            var keySpan = document.createElement(`span`);
            keySpan.className = `option-key`;
            keySpan.textContent = letters[idx] || String(idx + 1);

            var textSpan = document.createElement(`span`);
            textSpan.textContent = optText;

            btn.appendChild(keySpan);
            btn.appendChild(textSpan);
            optionsEl.appendChild(btn);
          });
        }

        // Hide feedback panel
        var fb = byId(`q-feedback`);
        if (fb) {
          fb.classList.add(`hidden`);
          fb.classList.remove(`correct`, `wrong`);
        }

        var nextBtn = byId(`btn-next-question`);
        if (nextBtn) {
          nextBtn.textContent = session.currentIndex === total - 1
            ? `Seal & Inspect Verdict →`
            : `Next Dispatch →`;
        }
      }

      function submitAnswer(chosenIdx) {
        if (session.answered || !session.active) return;
        session.answered = true;

        var q = session.questions[session.currentIndex];
        if (!q) return;

        var isCorrect = chosenIdx === q.correctIndex;
        if (isCorrect) {
          session.score++;
          session.streak++;
          if (session.streak > session.bestStreak) session.bestStreak = session.streak;
        } else {
          session.streak = 0;
        }

        session.records.push({
          question: q,
          chosenIndex: chosenIdx,
          isCorrect: isCorrect
        });

        // Update cumulative stats immediately
        appState.stats.totalAnswered++;
        if (isCorrect) {
          appState.stats.totalCorrect++;
          if (appState.stats.solvedIds.indexOf(q.id) === -1) {
            appState.stats.solvedIds.push(q.id);
          }
        }
        savePersistedState();

        // Update option buttons
        var optionsEl = byId(`q-options`);
        if (optionsEl) {
          var btns = optionsEl.querySelectorAll(`.option-btn`);
          btns.forEach(function (btn, idx) {
            btn.disabled = true;
            if (idx === q.correctIndex) {
              btn.classList.add(`is-correct`);
            } else if (idx === chosenIdx && !isCorrect) {
              btn.classList.add(`is-wrong`);
            } else {
              btn.classList.add(`is-dimmed`);
            }
          });
        }

        // Update live telemetry
        var scoreEl = byId(`q-score`);
        if (scoreEl) scoreEl.textContent = session.score + (session.score === 1 ? ` pt` : ` pts`);
        var streakEl = byId(`q-streak`);
        if (streakEl) streakEl.textContent = String(session.streak);

        var bar = byId(`q-progress-bar`);
        if (bar) {
          var pct = Math.round(((session.currentIndex + 1) / session.questions.length) * 100);
          bar.style.width = pct + `%`;
        }

        // Show feedback panel
        var fb = byId(`q-feedback`);
        var verdictEl = byId(`feedback-verdict`);
        var citationEl = byId(`feedback-citation`);
        var expEl = byId(`feedback-explanation`);

        if (fb && verdictEl && citationEl && expEl) {
          fb.classList.remove(`hidden`, `correct`, `wrong`);
          fb.classList.add(isCorrect ? `correct` : `wrong`);

          var correctVerdicts = [
            `Spot on, My Lord.`,
            `Devilishly astute.`,
            `Cunningly deduced.`,
            `Correct. Baldrick is astonished.`
          ];
          var wrongVerdicts = [
            `Utterly Baldrick.`,
            `An answer worthy of Lord Percy.`,
            `Off to the Tower with you.`,
            `Incorrect. General Melchett approves, which is bad news.`
          ];
          var poolV = isCorrect ? correctVerdicts : wrongVerdicts;
          verdictEl.textContent = poolV[session.currentIndex % poolV.length];
          citationEl.textContent = q.citation;
          expEl.textContent = q.explanation;
        }
      }

      window.nextQuestion = function () {
        if (!session.answered) return;
        if (session.currentIndex < session.questions.length - 1) {
          session.currentIndex++;
          renderCurrentQuestion();
        } else {
          finishQuiz();
        }
      };

      /* ======================================================================
         9. SUMMARY & RANK EVALUATION
         ====================================================================== */
      function finishQuiz() {
        stopTimer();
        session.active = false;

        var total = session.questions.length;
        var pct = total > 0 ? Math.round((session.score / total) * 100) : 0;
        var rank = getRankForPct(pct);

        // Update career stats
        appState.stats.sittings++;
        if (appState.stats.bestPct === null || pct >= appState.stats.bestPct) {
          appState.stats.bestPct = pct;
          appState.stats.bestRank = rank.title;
        }
        savePersistedState();

        // Populate summary UI
        var root = byId(`app-root`);
        if (root) root.setAttribute(`data-era`, appState.selectedEra);

        var rTitle = byId(`sum-rank-title`);
        if (rTitle) rTitle.textContent = rank.title;
        var rVerdict = byId(`sum-rank-verdict`);
        if (rVerdict) rVerdict.textContent = rank.verdict;
        var rPct = byId(`sum-seal-pct`);
        if (rPct) rPct.textContent = pct + `%`;

        var sScore = byId(`sum-score`);
        if (sScore) sScore.textContent = session.score + ` / ` + total;
        var sTime = byId(`sum-time`);
        if (sTime) sTime.textContent = formatTime(session.elapsedSeconds);
        var sPace = byId(`sum-pace`);
        if (sPace) {
          var avg = total > 0 ? (session.elapsedSeconds / total).toFixed(1) : `0.0`;
          sPace.textContent = avg + `s per question`;
        }
        var sStreak = byId(`sum-streak`);
        if (sStreak) sStreak.textContent = String(session.bestStreak);
        var sTier = byId(`sum-tier`);
        if (sTier) sTier.textContent = rank.tier;

        var retryBtn = byId(`btn-retry-missed`);
        var missedCount = session.records.filter(function (r) { return !r.isCorrect; }).length;
        if (retryBtn) {
          if (missedCount > 0) {
            retryBtn.classList.remove(`hidden`);
            retryBtn.textContent = `Review ` + missedCount + ` Missed`;
          } else {
            retryBtn.classList.add(`hidden`);
          }
        }

        renderBreakdownTable();
        var revFilter = byId(`review-filter`);
        if (revFilter) revFilter.value = `all`;
        renderTranscriptReview();

        showView(`summary-view`);
      }

      function renderBreakdownTable() {
        var tbody = byId(`sum-breakdown-body`);
        if (!tbody) return;
        tbody.innerHTML = ``;

        var segments = [
          { key: `s1`, type: `era`, label: `Series 1: Middle Ages (1485)` },
          { key: `s2`, type: `era`, label: `Series 2: Elizabethan` },
          { key: `s3`, type: `era`, label: `Series 3: Regency` },
          { key: `s4`, type: `era`, label: `Series 4: Great War (1917)` },
          { key: `dramatis`, type: `cat`, label: `Discipline: Dramatis Personae` },
          { key: `quotes`, type: `cat`, label: `Discipline: Who Said It?` },
          { key: `lore`, type: `cat`, label: `Discipline: World & Historical Lore` }
        ];

        segments.forEach(function (seg) {
          var items = session.records.filter(function (r) {
            return seg.type === `era` ? r.question.era === seg.key : r.question.category === seg.key;
          });
          if (items.length === 0) return;

          var ok = items.filter(function (r) { return r.isCorrect; }).length;
          var pct = Math.round((ok / items.length) * 100);

          var tr = document.createElement(`tr`);

          var tdName = document.createElement(`td`);
          tdName.textContent = seg.label;

          var tdOk = document.createElement(`td`);
          tdOk.className = `num-col`;
          tdOk.textContent = String(ok);

          var tdTotal = document.createElement(`td`);
          tdTotal.className = `num-col`;
          tdTotal.textContent = String(items.length);

          var tdPct = document.createElement(`td`);
          tdPct.className = `num-col`;
          tdPct.textContent = pct + `%`;

          var tdBar = document.createElement(`td`);
          var track = document.createElement(`span`);
          track.className = `bar-track`;
          var fill = document.createElement(`span`);
          fill.className = `bar-fill`;
          fill.style.width = pct + `%`;
          track.appendChild(fill);
          tdBar.appendChild(track);

          tr.appendChild(tdName);
          tr.appendChild(tdOk);
          tr.appendChild(tdTotal);
          tr.appendChild(tdPct);
          tr.appendChild(tdBar);
          tbody.appendChild(tr);
        });
      }

      window.renderTranscriptReview = function () {
        var list = byId(`sum-review-list`);
        var filterSel = byId(`review-filter`);
        if (!list) return;
        list.innerHTML = ``;

        var mode = filterSel ? filterSel.value : `all`;
        var rows = mode === `missed`
          ? session.records.filter(function (r) { return !r.isCorrect; })
          : session.records;

        if (rows.length === 0) {
          var emptyP = document.createElement(`p`);
          emptyP.style.padding = `var(--space-md) 0`;
          emptyP.style.fontStyle = `italic`;
          emptyP.textContent = `Not a single error recorded. Even Baldrick could not find fault with this ledger.`;
          list.appendChild(emptyP);
          return;
        }

        rows.forEach(function (rec, idx) {
          var item = document.createElement(`article`);
          item.className = `review-item`;
          item.setAttribute(`data-era`, rec.question.era);

          var head = document.createElement(`div`);
          head.className = `review-item-head`;

          var meta = document.createElement(`span`);
          meta.className = `era-tag`;
          meta.textContent = `#` + (idx + 1) + ` · ` + rec.question.eraLabel + ` · ` + rec.question.categoryLabel;

          var badge = document.createElement(`span`);
          badge.className = `status-badge ` + (rec.isCorrect ? `ok` : `bad`);
          badge.textContent = rec.isCorrect ? `Correct` : `Missed`;

          head.appendChild(meta);
          head.appendChild(badge);

          var qTitle = document.createElement(`h4`);
          qTitle.textContent = rec.question.prompt;

          var ansLine = document.createElement(`p`);
          ansLine.style.fontSize = `0.92rem`;
          var chosenText = rec.question.options[rec.chosenIndex];
          var correctText = rec.question.options[rec.question.correctIndex];
          if (rec.isCorrect) {
            ansLine.innerHTML = `<strong>Your answer:</strong> `;
            ansLine.appendChild(document.createTextNode(chosenText));
          } else {
            ansLine.innerHTML = `<strong>Your answer:</strong> `;
            ansLine.appendChild(document.createTextNode(chosenText + ` · `));
            var strongCorr = document.createElement(`strong`);
            strongCorr.textContent = `Correct answer: `;
            ansLine.appendChild(strongCorr);
            ansLine.appendChild(document.createTextNode(correctText));
          }

          var note = document.createElement(`p`);
          note.style.fontSize = `0.9rem`;
          note.style.color = `var(--on-surface-variant)`;
          note.textContent = rec.question.explanation;

          item.appendChild(head);
          item.appendChild(qTitle);
          item.appendChild(ansLine);
          item.appendChild(note);
          list.appendChild(item);
        });
      };

      window.exportSummaryCsv = function () {
        if (!session.records || session.records.length === 0) return;
        var lines = [
          [`#`, `Era`, `Discipline`, `Question`, `Your Answer`, `Correct Answer`, `Result`, `Citation`].map(escapeCsvCell).join(`,`)
        ];
        session.records.forEach(function (rec, idx) {
          lines.push([
            idx + 1,
            rec.question.eraLabel,
            rec.question.categoryLabel,
            rec.question.prompt,
            rec.question.options[rec.chosenIndex],
            rec.question.options[rec.question.correctIndex],
            rec.isCorrect ? `Correct` : `Missed`,
            rec.question.citation
          ].map(escapeCsvCell).join(`,`));
        });
        var csv = lines.join(`\n`);
        if (window.notebookAppApi && typeof window.notebookAppApi.triggerFileDownload === 'function') {
          window.notebookAppApi.triggerFileDownload({
            content: csv,
            contentType: `text/csv`,
            encoding: `UTF-8`,
            filename: `blackadder-examination-dossier.csv`
          });
        }
      };

      /* ======================================================================
         10. KEYBOARD SHORTCUTS & BOOTSTRAP
         ====================================================================== */
      document.addEventListener(`keydown`, function (e) {
        if (!session.active) return;
        if (e.target && (e.target.tagName === `SELECT` || e.target.tagName === `INPUT`)) return;

        if (!session.answered) {
          var keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'A': 0, 'b': 1, 'B': 1, 'c': 2, 'C': 2, 'd': 3, 'D': 3 };
          if (Object.prototype.hasOwnProperty.call(keyMap, e.key)) {
            var idx = keyMap[e.key];
            var q = session.questions[session.currentIndex];
            if (q && idx < q.options.length) {
              e.preventDefault();
              submitAnswer(idx);
            }
          }
        } else if (e.key === `Enter` || e.key === ` `) {
          e.preventDefault();
          window.nextQuestion();
        }
      });

      async function init() {
        await loadPersistedState();
        renderDashboard();
        if (window.notebookAppApi && typeof window.notebookAppApi.notifyAppReady === 'function') {
          window.notebookAppApi.notifyAppReady();
        }
      }

      if (document.readyState === `loading`) {
        document.addEventListener(`DOMContentLoaded`, init);
      } else {
        init();
      }
    })();
