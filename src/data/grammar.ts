export interface GrammarGuide {
    id: string;
    level: 'a1' | 'a2' | 'b1' | 'b2';
    title: string;
    titleBn: string;
    description: string;
    structure?: string;
    points: string[];
    tip?: string;
    examples: { german: string; english: string; bangla: string }[];
}

export const grammarGuides: GrammarGuide[] = [
    // A1 Level
    {
        id: 'a1-1',
        level: 'a1',
        title: 'The Present Tense (Präsens)',
        titleBn: 'বর্তমান কাল',
        description: 'Used to talk about facts, present actions, and the future.',
        structure: 'Stem + Ending (e, st, t, en, t, en)',
        points: [
            'Verbs change based on the person (I, you, he/she).',
            'Remove "-en" from the infinitive to get the stem.',
            'Add endings: ich -e, du -st, er/sie -t, wir -en, ihr -t, sie -en.'
        ],
        tip: 'Think of the endings as a rhyme: "e-st-t-en-t-en".',
        examples: [
            { german: 'Ich lerne Deutsch.', english: 'I am learning German.', bangla: 'আমি জার্মান শিখছি।' },
            { german: 'Du wohnst hier.', english: 'You live here.', bangla: 'আপনি এখানে থাকেন।' },
        ]
    },
    {
        id: 'a1-2',
        level: 'a1',
        title: 'Articles (Der, Die, Das)',
        titleBn: 'আর্টিকেল (লিঙ্গ)',
        description: 'Everything in German has a gender: Masculine, Feminine, or Neuter.',
        structure: 'Der (M) | Die (F) | Das (N) | Die (Plural)',
        points: [
            'Masculine nouns use "Der" (e.g., Mann).',
            'Feminine nouns use "Die" (e.g., Frau).',
            'Neuter nouns use "Das" (e.g., Kind).',
            'ALL plurals use "Die".'
        ],
        tip: 'Always learn the article together with the noun! Not just "Tisch", but "der Tisch".',
        examples: [
            { german: 'Der Tisch ist groß.', english: 'The table is big.', bangla: 'টেবিলটি বড়।' },
            { german: 'Das Mädchen spielt.', english: 'The girl is playing.', bangla: 'মেয়েটি খেলছে।' },
        ]
    },
    {
        id: 'a1-3',
        level: 'a1',
        title: 'Word Order (V2 Rule)',
        titleBn: 'বাক্য গঠন (দ্বিতীয় অবস্থান)',
        description: 'The golden rule of German sentences.',
        structure: 'Subject/Time + Verb + Object',
        points: [
            'In a normal statement, the verb MUST be in position 2.',
            'The subject often comes first, but time can also come first.',
            'If you start with time ("Heute"), the verb stays 2nd, and subject moves to 3rd.'
        ],
        examples: [
            { german: 'Ich gehe heute ins Kino.', english: 'I go to cinema today.', bangla: 'আমি আজ সিনেমা হলে যাচ্ছি।' },
            { german: 'Heute gehe ich ins Kino.', english: 'Today I go to cinema.', bangla: 'আজকে আমি সিনেমা হলে যাচ্ছি।' },
        ]
    },

    // A2 Level
    {
        id: 'a2-1',
        level: 'a2',
        title: 'Perfect Tense (Das Perfekt)',
        titleBn: 'অতীত কাল (কথ্য)',
        description: 'The most common way to speak about the past.',
        structure: 'Haben/Sein (Position 2) + ... + Participle (End)',
        points: [
            'Use "haben" for most verbs.',
            'Use "sein" for movement (gehen, fahren) or change of state.',
            'The main verb becomes a participle (ge-___-t/en) and goes to the VERY END.'
        ],
        tip: 'Imagine a clamp structure. Helper verb sends the main verb to the end!',
        examples: [
            { german: 'Ich habe einen Apfel gegessen.', english: 'I ate an apple.', bangla: 'আমি একটি আপেল খেয়েছি।' },
            { german: 'Er ist nach Berlin gefahren.', english: 'He drove to Berlin.', bangla: 'সে বার্লিন গিয়েছে।' },
        ]
    },
    {
        id: 'a2-2',
        level: 'a2',
        title: 'Modal Verbs',
        titleBn: 'মোডাল ক্রিয়া',
        description: 'Verbs that express ability, permission, or necessity.',
        structure: 'Modal Verb (Pos 2) + ... + Infinitive (End)',
        points: [
            'können (can), müssen (must), dürfen (allowed to), wollen (want).',
            'Conjugate the modal verb.',
            'Put the real action verb at the end in its original form.'
        ],
        examples: [
            { german: 'Ich kann gut schwimmen.', english: 'I can swim well.', bangla: 'আমি ভালো সাঁতার কাটতে পারি।' },
            { german: 'Wir müssen lernen.', english: 'We must learn.', bangla: 'আমাদের শিখতে হবে।' },
        ]
    },

    // B1 Level
    {
        id: 'b1-1',
        level: 'b1',
        title: 'Subordinate Clauses (Nebensätze)',
        titleBn: 'অধীন বাক্য',
        description: 'Sentences connected by words like "weil" or "dass".',
        structure: 'Connector + Subject + ... + Verb (End)',
        points: [
            'Words like weil (because), dass (that), wenn (if) are "Kickers".',
            'They kick the verb to the very end of the sentence.',
        ],
        tip: 'Normal: "Ich bin müde." With Weil: "..., weil ich müde BIN."',
        examples: [
            { german: 'Ich lerne, weil es Spaß macht.', english: 'I learn because it is fun.', bangla: 'আমি শিখি কারণ এটা মজার।' },
            { german: 'Er sagt, dass er kommt.', english: 'He says that he is coming.', bangla: 'সে বলছে যে সে আসছে।' },
        ]
    },
    {
        id: 'b1-2',
        level: 'b1',
        title: 'Passive Voice',
        titleBn: 'কর্মবাচ্য',
        description: 'Focusing on the action, not the person doing it.',
        structure: 'Werden + Participle',
        points: [
            'Use "werden" (to become) as the helper verb.',
            'The main verb becomes a participle at the end.',
        ],
        examples: [
            { german: 'Das Auto wird repariert.', english: 'The car is being repaired.', bangla: 'গাড়িটি মেরামত করা হচ্ছে।' },
            { german: 'Der Brief wurde geschrieben.', english: 'The letter was written.', bangla: 'চিঠিটি লেখা হয়েছিল।' },
        ]
    },

    // B2 Level
    {
        id: 'b2-1',
        level: 'b2',
        title: 'Genitive Case',
        titleBn: 'জেনিটিভ (সম্বন্ধ পদ)',
        description: 'Showing possession or "of" relationships.',
        structure: 'Noun + Article (des/der) + Noun (+s/es)',
        points: [
            'Masculine/Neuter nouns take "des" and add "-s" to the noun.',
            'Feminine/Plural nouns take "der" (no noun change).',
            'Used often in formal writing instead of "von".'
        ],
        examples: [
            { german: 'Das Auto des Vaters.', english: 'The father\'s car.', bangla: 'বাবার গাড়ি।' },
            { german: 'Die Farbe der Blume.', english: 'The color of the flower.', bangla: 'ফুলের রং।' },
        ]
    },
    {
        id: 'b2-2',
        level: 'b2',
        title: 'Relative Clauses',
        titleBn: 'সম্পর্কসূচক বাক্য',
        description: 'Adding more detail to a noun using a sub-sentence.',
        structure: 'Noun, + Relative Pronoun + ... + Verb (End)',
        points: [
            'The relative pronoun (der/die/das) matches the gender of the noun.',
            'The case depends on its role in the OWN clause.',
            'Verb goes to the end.'
        ],
        examples: [
            { german: 'Der Mann, der dort steht, ist mein Freund.', english: 'The man who stands there is my friend.', bangla: 'যে লোকটি সেখানে দাঁড়িয়ে, সে আমার বন্ধু।' },
        ]
    }
];
