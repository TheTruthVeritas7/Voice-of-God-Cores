/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  TraditionCategory,
  TraditionItem,
  DailyStudySlot,
  UserDailyScheduleConfig,
  SeedSlotsConfig,
  UserScriptureProfile
} from '../types/traditions';

export const DEFAULT_SEED_SLOTS: SeedSlotsConfig = {
  primarySeed: '00000000',
  secondarySeed1: '00000000',
  secondarySeed2: '00000000',
  templateDate: '00/00/0000'
};

export const DEFAULT_SCHEDULE_CONFIG: UserDailyScheduleConfig = {
  wakeTime: '06:30',
  breakfastTime: '07:30',
  lunchTime: '12:30',
  dinnerTime: '18:30', // Kept open for family and community fellowship
  sleepTime: '22:00'
};

export const DEFAULT_USER_PROFILE: UserScriptureProfile = {
  tier: 'ucug',
  selectedTraditionId: 'ucug_convergence',
  includeBook116: false,
  editionMode: 'classic',
  paneView: 'full',
  language: 'en',
  isCustomized: false,
  schedule: DEFAULT_SCHEDULE_CONFIG,
  seedSlots: DEFAULT_SEED_SLOTS
};

export const DAILY_STUDY_SLOTS: DailyStudySlot[] = [
  {
    id: 'morning',
    name: 'Morning Study & Opening Prayer',
    slotLabel: 'Morning Devotional',
    windowDescription: 'Scheduled around wake-up & breakfast (e.g. 06:30 - 08:00)',
    anchorDetail: 'Anchored at the start of your waking day, before worldly labor begins.',
    scriptureTheme: 'Creation, Dawn of Grace, and Covenant Fidelity',
    scriptureDenotations: [
      'Genesis 1:1-5 (The Primordial Light)',
      'Psalm 5:3 ("My voice You shall hear in the morning, O LORD")',
      'Lamentations 3:22-23 ("His compassions are new every morning")',
      'John 1:1-9 (The True Light that gives light to everyone)'
    ],
    devotionalSummary: 'Begin your waking hours by dedicating your breath, intellect, and hands to God and Christ. Cultivate inner stillness before meeting the demands of the day.',
    openingPrayer: 'O Creator of Light and Sovereign Father, as this morning sun rises, awaken our souls to walk in Your truth. Guide our words, bless our breakfast communion, and grant us a heart of righteousness.'
  },
  {
    id: 'midday',
    name: 'Midday Renewal & Ethical Focus',
    slotLabel: 'Midday Meditation',
    windowDescription: 'Scheduled around mid-waking day & lunch (e.g. 12:00 - 13:30)',
    anchorDetail: 'Anchored at the midday pause, refreshing the spirit amidst labor.',
    scriptureTheme: 'Wisdom in Action, Parables of Compassion, and Patience',
    scriptureDenotations: [
      'Psalm 55:17 ("Evening and morning and at noon I will pray")',
      'Matthew 5:13-16 (Salt of the Earth & Light of the World)',
      'Luke 10:25-37 (The Good Samaritan & Active Neighborly Love)',
      'James 3:17-18 (The Wisdom from Above that is Peaceable and Gentle)'
    ],
    devotionalSummary: 'Pause in the middle of your waking journey to realign with divine priorities. Examine whether your morning intentions of kindness and patience are holding firm.',
    openingPrayer: 'Lord God, in the heat and rush of the midday, grant us quietude. Renew our stamina to do good, nourish our bodies with thankfulness, and teach us to love our neighbor in every task.'
  },
  {
    id: 'pre_bed',
    name: 'Pre-Bed Reflection & Evening Rest',
    slotLabel: 'Pre-Bed Sacred Contemplation',
    windowDescription: 'Scheduled right before sleep (e.g. 21:30 - 22:30)',
    anchorDetail: 'Anchored after dinner fellowship, guarding the gates of slumber in peace.',
    scriptureTheme: 'Examen of Conscience, Thanksgiving, and Peaceful Rest',
    scriptureDenotations: [
      'Psalm 4:8 ("I will both lie down in peace, and sleep; For You alone, O LORD, make me dwell in safety")',
      'Psalm 121:1-8 (The Keeper of Israel Who Slumbers Not)',
      'Matthew 11:28-30 ("Come to Me, all you who labor and are heavy laden")',
      'Revelation 21:3-4 (God Wipes Every Tear in the Eternal Rest)'
    ],
    devotionalSummary: 'As the evening closes and dinner with family and community is finished, place every anxiety and accomplishment into God’s hands. Forgive every debtor and sleep in grace.',
    openingPrayer: 'Almighty and Everlasting God, we lay down the tools of our day before Your throne. Cleanse our hearts of regret, forgive our trespasses as we forgive others, and grant us undisturbed rest in Christ.'
  }
];

export const TRADITION_CATEGORIES: TraditionCategory[] = [
  // 1. Atheist (Top Option — Open Comparative Exploration)
  {
    id: 'atheist',
    name: 'Atheist & Secular Comparative Exploration',
    tier: 'atheist',
    description: 'Open, unredacted comparative inquiry across all sacred literature, universal human ethics, and wisdom traditions without dogmatic compulsion.',
    denominations: [
      {
        id: 'atheist_comparative',
        name: 'Open Comparative Secular & Historical Study',
        tier: 'atheist',
        category: 'atheist',
        categoryName: 'Atheist / Secular Inquiry',
        primaryScripture: 'Comparative World Scriptures & Philosophical Corpus',
        summary: 'Examines world sacred texts as human moral, literary, and philosophical heritage. Evaluates ethics, cosmological metaphors, and psychological archetypes across traditions side-by-side.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Historical Inquiry Premise: All sacred texts are examined here as monuments of human ethical aspiration, literary evolution, and cosmological reflection without dogmatic compulsion.',
          'Comparative Ethical Concordance: From classical dialogues and ancient codes to the Sermon on the Mount and the Dhammapada, human cultures independently formulated core imperatives of empathy, truthfulness, and reciprocal justice.',
          'Hermeneutic Freedom: The reader is invited to analyze ancient wisdom through reason, scientific understanding, and personal reflection, holding all doctrines to ethical scrutiny.'
        ],
        modernEnglishCompanion: [
          'Study Companion: Reading sacred texts from a secular and humanist perspective allows one to appreciate their profound psychological insight, poetic beauty, and ethical depth without accepting supernatural dogmas.',
          'Universal Ethics Bridge: Compassion, stewardship of the earth, and defense of the vulnerable emerge as recurrent universal virtues across diverse civilizational backgrounds.'
        ],
        correlations: [
          {
            sectionTitle: 'Universal Moral Law & Human Dignity',
            epochNumber: 1,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Human brotherhood and ethical reciprocity transcend all sectarian divides.',
            traditionalDenotation: 'Denotes comparative ethical parallels: Golden Rule across Confucius, Hillel, and Gospel of Matthew.',
            thematicSummary: 'Ethical reciprocity and justice stand firm on their intrinsic moral validity.',
            ucugHarmonization: 'Aligns with the core UCUG principle that love, brotherhood, and righteous conduct constitute the true divine will.',
            scripturalCrossReference: 'Matthew 7:12 / Tobit 4:15 / Analects 15:23'
          },
          {
            sectionTitle: 'Reason, Wisdom & Cosmic Wonder',
            epochNumber: 9,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Pursuit of truth through humble observation of reality.',
            traditionalDenotation: 'Denotes rational inquiry passages: Proverbs on understanding, Ecclesiastes on observation, Pauline testing of truth.',
            thematicSummary: 'Empirical inquiry and moral discernment work together in uncovering truth.',
            ucugHarmonization: 'Truth is harmonious; scientific exploration of nature and moral conscience walk together.',
            scripturalCrossReference: 'Proverbs 4:7 / 1 Thessalonians 5:21'
          }
        ]
      }
    ]
  },

  // 2. The Universe Converged Under God (UCUG)
  {
    id: 'ucug',
    name: 'The Universe Converged Under God (UCUG)',
    tier: 'ucug',
    description: 'The overarching 115-book continuous canon restoring sacred writings in alignment with Christ and God, with optional Book 116 capstone context.',
    denominations: [
      {
        id: 'ucug_convergence',
        name: 'The 115-Book Continuous Canon (with Book 116 Capstone Toggle)',
        tier: 'ucug',
        category: 'ucug',
        categoryName: 'Unified Convergence Under God',
        primaryScripture: 'The Scriptures According to Christ and God (115 Books + Book 116)',
        summary: 'Continuous narrative flow unifying Tanakh, Deuterocanon, Ethiopian Extended Canon, Apostolic Writings, and New Testament into an unbroken story of divine purpose.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'The continuous prose flows uninterrupted from Genesis to the Consummation, sanitizing repeated word-echoes and banner artifacts.',
          'Pacing and scholarly review pathways enable readers to absorb the epic arc of redemption, culminating in divine brotherhood and peace.'
        ],
        modernEnglishCompanion: [
          'Original Modern-English Study Companion provides chapter-by-chapter clarification, contextualizing historical settings while preserving the sanctity of the source texts.'
        ],
        correlations: [
          {
            sectionTitle: 'The Primordial Covenant & Light of Creation',
            epochNumber: 1,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'God speaks existence into being through divine order, reason, and love.',
            traditionalDenotation: 'Denotes Genesis 1-3, Prologue of John 1:1-5, and Colossians 1:15-17.',
            thematicSummary: 'Creation unfolds through divine wisdom, calling humanity into responsible stewardship and communion.',
            ucugHarmonization: 'Creation unfolds through divine wisdom, calling humanity into responsible stewardship and communion.',
            scripturalCrossReference: 'Genesis 1:1-3 / John 1:1-5'
          },
          {
            sectionTitle: 'The Consummation & Eternal Fellowship',
            epochNumber: 9,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Restoration of all things in divine peace and brotherhood.',
            traditionalDenotation: 'Denotes Revelation 21-22, Isaiah 65:17-25, and 1 Corinthians 15:28.',
            thematicSummary: 'All sorrow is vanquished as God tabernacles forever with humanity in righteous love.',
            ucugHarmonization: 'All division is healed as mankind and God abide in eternal mutual love.',
            scripturalCrossReference: 'Revelation 21:1-7 / Isaiah 65:17'
          }
        ]
      }
    ]
  },

  // 3. Major World Religions (Expandable Drop-Down Menus of Denominations)
  {
    id: 'christianity',
    name: 'Christianity',
    tier: 'world_religion',
    description: 'The global Christian heritage encompassing apostolic, catholic, orthodox, and reformed traditions centered on Jesus Christ.',
    denominations: [
      {
        id: 'catholic',
        name: 'Catholic Tradition (73 Books)',
        tier: 'world_religion',
        category: 'christianity',
        categoryName: 'Christianity',
        primaryScripture: 'The Holy Bible (Catholic Canon including Deuterocanon)',
        summary: '73 books comprising the 46 Old Testament books (including Tobit, Judith, Wisdom, Sirach, Baruch, 1 & 2 Maccabees) and the 27 New Testament books, with sacred tradition and sacramental communion.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Old Testament (46 Books): Tanakh plus Deuterocanonical books preserved in the Septuagint and Latin Vulgate tradition.',
          'New Testament (27 Books): The four Gospels, Acts, Pauline and Catholic Epistles, and the Apocalypse of John.'
        ],
        modernEnglishCompanion: [
          'Catholic Study Companion: Emphasizes sacramental economy, communion of the saints, and the integration of faith and reason in understanding divine revelation.'
        ],
        correlations: [
          {
            sectionTitle: 'Sacramental Communion & Living Fellowship',
            epochNumber: 7,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Christ gives Himself as living bread to nourish and unite believers.',
            traditionalDenotation: 'Denotes Bread of Life Discourse (John 6:35-58) and Institution of the Eucharist (Matthew 26:26-28).',
            thematicSummary: 'Christ invites all into tangible, sacrificial fellowship and active care for the neighbor.',
            ucugHarmonization: 'Christ invites all into tangible, sacrificial fellowship and active care for the neighbor.',
            scripturalCrossReference: 'John 6:51 / Matthew 26:26-28'
          }
        ]
      },
      {
        id: 'eastern_orthodox',
        name: 'Eastern Orthodox Tradition (76+ Books)',
        tier: 'world_religion',
        category: 'christianity',
        categoryName: 'Christianity',
        primaryScripture: 'The Holy Orthodox Scriptures (Septuagint Basis)',
        summary: 'Rooted in the Greek Septuagint and Byzantine liturgical heritage, containing 3 Maccabees, 1 Esdras, and the Prayer of Manasseh alongside the full New Testament.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Septuagint OT: The Greek translation of the Hebrew scriptures utilized by the early Church fathers and apostles.',
          'Patristic & Liturgical Tradition: Experiential knowledge of God (theosis) through liturgical prayer and holy mystery.'
        ],
        modernEnglishCompanion: [
          'Orthodox Study Companion: Highlights theosis (deification), the uncreated energies of God, and unceasing prayer of the heart.'
        ],
        correlations: [
          {
            sectionTitle: 'Theosis & Divine Light',
            epochNumber: 8,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Human transformation into divine likeness through love and grace.',
            traditionalDenotation: 'Denotes 2 Peter 1:4 (partakers of the divine nature) and the Transfiguration (Matthew 17:1-8).',
            thematicSummary: 'Through Christ, humanity is elevated into holy communion with the uncreated divine light.',
            ucugHarmonization: 'Harmonizes with the foundational tenet that Christ represents man in true divine communion.',
            scripturalCrossReference: '2 Peter 1:4 / Psalm 82:6'
          }
        ]
      },
      {
        id: 'protestant_reformed',
        name: 'Protestant & Reformed Traditions (66 Books)',
        tier: 'world_religion',
        category: 'christianity',
        categoryName: 'Christianity',
        primaryScripture: 'The Holy Bible (66 Canonical Books, Sola Scriptura)',
        summary: 'Encompassing Lutheran, Reformed/Presbyterian, Baptist, Methodist, Anglican, and Evangelical branches founded upon Sola Fide, Sola Gratia, and Soli Deo Gloria.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'The 39 books of the Hebrew Old Testament and the 27 books of the Greek New Testament.',
          'Core emphasis upon personal justification by grace through faith in Jesus Christ alone.'
        ],
        modernEnglishCompanion: [
          'Protestant Study Companion: Emphasizes the authority of scripture, personal redemption, and the priesthood of all believers.'
        ],
        correlations: [
          {
            sectionTitle: 'Justification by Grace & Universal Priesthood',
            epochNumber: 7,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Every believer has direct access to God through the one mediator, Jesus Christ.',
            traditionalDenotation: 'Denotes Romans 3:21-28, Ephesians 2:8-9, and 1 Peter 2:9.',
            thematicSummary: 'Salvation is a gracious gift received through faith, liberating the believer to serve neighbors.',
            ucugHarmonization: 'Affirms that all people are invited to read and understand God’s truth directly without intermediary barriers.',
            scripturalCrossReference: 'Ephesians 2:8-9 / 1 Peter 2:9'
          }
        ]
      },
      {
        id: 'oriental_orthodox',
        name: 'Oriental Orthodox & Church of the East',
        tier: 'world_religion',
        category: 'christianity',
        categoryName: 'Christianity',
        primaryScripture: 'Coptic, Syriac Peshitta & Ge\'ez Canons',
        summary: 'Ancient apostolic traditions of Egypt, Syria, Armenia, India, and Ethiopia, preserving venerable liturgical texts and monophysite/miaphysite christological heritage.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Syriac Peshitta & Coptic Liturgy: Preserved in the languages of the ancient Near East with continuous monastic worship.',
          'Ethiopian Extended Canon: Preserving Enoch, Jubilees, and Meqabyan in classical Ge\'ez.'
        ],
        modernEnglishCompanion: [
          'Oriental Orthodox Study Companion: Highlights ancient desert father spirituality, liturgical chanting, and steadfast faith under centuries of trial.'
        ],
        correlations: [
          {
            sectionTitle: 'Steadfast Witness & Ancient Monastic Prayer',
            epochNumber: 8,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Enduring perseverance in holy prayer and peaceful endurance.',
            traditionalDenotation: 'Denotes Hebrews 11 (Hall of Faith) and early Christian monastic vows of humility.',
            thematicSummary: 'True strength is cultivated through quiet devotion, fasting, and brotherhood.',
            ucugHarmonization: 'Echoes the 115-book inclusion of ancient intertestamental and apostolic scrolls.',
            scripturalCrossReference: 'Hebrews 11:32-40 / 1 Enoch 1:1-9'
          }
        ]
      },
      {
        id: 'contemporary_study_bibles',
        name: 'Contemporary Copyrighted Study Bibles (NIV / ESV / NLT)',
        tier: 'world_religion',
        category: 'christianity',
        categoryName: 'Christianity',
        primaryScripture: 'Modern English Proprietary Translations',
        summary: 'Modern dynamic and formal equivalence translations published under proprietary copyright. Handled via Scholar Mode with reading syllabus and UCUG © correlation guides.',
        free_access_available: false,
        no_free_publication_available: true,
        available_modes: ['scholar_only'],
        classicSourceSummaries: [],
        modernEnglishCompanion: [],
        correlations: [],
        scholarGuide: {
          title: 'Modern English Translations Study Guide & UCUG © Concordance',
          editionNotice: 'To honor intellectual property under the $0 non-commercial rule, copyrighted texts are not reproduced. Use this guide alongside your personal physical or digital Bible.',
          syllabus: [
            {
              unit: 'Creation & Covenant Foundation',
              readingAssignment: 'Genesis 1:1 - 3:24, Genesis 12:1-9',
              focusVerses: 'Genesis 1:26-28; 12:1-3',
              ucugCorrelationFocus: 'Epoch 1 (Primordial Beginning) & Epoch 2 (The Patriarchs)'
            },
            {
              unit: 'The Sermon on the Mount & Kingdom Ethics',
              readingAssignment: 'Matthew 5:1 - 7:29',
              focusVerses: 'Matthew 5:3-12 (Beatitudes); 7:12 (Golden Rule)',
              ucugCorrelationFocus: 'Epoch 7 (Incarnation & Priesthood Sermons)'
            },
            {
              unit: 'The New Creation & Cosmic Renewal',
              readingAssignment: 'Revelation 21:1 - 22:21',
              focusVerses: 'Revelation 21:1-5; 22:1-5',
              ucugCorrelationFocus: 'Epoch 9 (The Consummation & THE END)'
            }
          ],
          comparativeApparatus: 'Cross-check the readings in your modern study Bible against the continuous 115-book timeline to observe thematic convergence across canonical streams.'
        }
      }
    ]
  },

  {
    id: 'islam',
    name: 'Islam',
    tier: 'world_religion',
    description: 'The monotheistic tradition of Islam centered upon the revelation of the Holy Qur’an to the Prophet Muhammad (peace be upon him).',
    denominations: [
      {
        id: 'sunni_schools',
        name: 'Sunni Tradition (Hanafi / Shafi’i / Maliki / Hanbali)',
        tier: 'world_religion',
        category: 'islam',
        categoryName: 'Islam',
        primaryScripture: 'The Holy Qur’an (Al-Qur’an al-Kareem)',
        summary: '114 Surahs proclaiming pure monotheism (Tawhid), moral accountability, social justice, prophetic lineages (from Adam, Abraham, Moses, Jesus, to Muhammad), and the Day of Judgment.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Surah Al-Fatihah (The Opening): Denotes opening seven verses invoking God, Lord of all the worlds, Most Gracious, Most Merciful.',
          'Surah Al-Baqarah & Al-Imran: Denotes ethical statutes, reverence for Abraham, Moses, Mary (Maryam), and Jesus (Isa).'
        ],
        modernEnglishCompanion: [
          'Islamic Study Companion: Emphasizes Tawhid (divine oneness), ethical stewardship (khilafah), almsgiving (zakat), and reverence for biblical prophets.'
        ],
        correlations: [
          {
            sectionTitle: 'Divine Oneness & Radical Mercy',
            epochNumber: 1,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'God is One, compassionate, source of all mercy and sovereign justice.',
            traditionalDenotation: 'Denotes Surah 7:156 ("My Mercy embraces all things") and Surah 112 (Al-Ikhlas).',
            thematicSummary: 'Affirms the absolute primacy of divine love and sovereignty over all creation.',
            ucugHarmonization: 'Affirms the absolute primacy of divine love and sovereignty over all creation.',
            scripturalCrossReference: 'Qur’an 7:156 / Exodus 34:6-7'
          }
        ]
      },
      {
        id: 'shia_schools',
        name: 'Shia Tradition (Ja’fari / Twelver / Ismaili / Zaidi)',
        tier: 'world_religion',
        category: 'islam',
        categoryName: 'Islam',
        primaryScripture: 'The Holy Qur’an & Nahj al-Balagha',
        summary: 'Centered upon the Qur’an with special reverence for the Ahl al-Bayt (household of the Prophet), ethical justice, spiritual guardianship, and principled defense of truth.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Nahj al-Balagha: Denotes moral discourses, sermons on justice, and letters of righteous governance by Ali ibn Abi Talib.',
          'Dua Kumayl & Sahifa Sajjadiyya: Denotes devotional prayers of repentance, humility, and seeking divine guidance.'
        ],
        modernEnglishCompanion: [
          'Shia Study Companion: Illuminates moral courage against tyranny, devotion to spiritual leaders, and the unceasing pursuit of divine justice.'
        ],
        correlations: [
          {
            sectionTitle: 'Sacrifice, Justice & Moral Resistance',
            epochNumber: 6,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Unwavering commitment to truth even at the cost of personal sacrifice.',
            traditionalDenotation: 'Denotes martyrdom of Karbala and heroic resistance against oppression.',
            thematicSummary: 'Standing for truth without compromise, reflecting the courage of the ancient martyrs.',
            ucugHarmonization: 'Echoes the martyr valor of the Maccabees and Christ’s sacrificial love.',
            scripturalCrossReference: 'Nahj al-Balagha Letter 53 / 2 Maccabees 7'
          }
        ]
      }
    ]
  },

  {
    id: 'judaism',
    name: 'Judaism',
    tier: 'world_religion',
    description: 'The ancient covenantal tradition of the Jewish people, rooted in the Tanakh and rabbinic wisdom.',
    denominations: [
      {
        id: 'orthodox_judaism',
        name: 'Rabbinic & Orthodox Judaism (Tanakh & Halakhah)',
        tier: 'world_religion',
        category: 'judaism',
        categoryName: 'Judaism',
        primaryScripture: 'The Tanakh (Torah, Nevi’im, Ketuvim)',
        summary: 'The 24 books of the Hebrew Bible (Torah / Law, Nevi’im / Prophets, Ketuvim / Writings), emphasizing covenant fidelity, mitzvot (commandments), and tikkun olam (repair of the world).',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Torah: Denotes the Five Books of Moses detailing the covenants, deliverance from Egypt, and moral law.',
          'Nevi’im & Ketuvim: Denotes prophetic calls for justice (Isaiah, Jeremiah, Amos) and sacred poetry (Psalms, Proverbs).'
        ],
        modernEnglishCompanion: [
          'Jewish Study Companion: Connects ancient covenantal narratives with timeless ethical commandments, communal memory, and the ongoing dialogue between humanity and the Creator.'
        ],
        correlations: [
          {
            sectionTitle: 'The Shema & The Moral Covenant',
            epochNumber: 3,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Love the Lord with all your heart, soul, and might, and love your neighbor as yourself.',
            traditionalDenotation: 'Denotes Deuteronomy 6:4-9 (Shema) and Leviticus 19:18 (Holiness Code).',
            thematicSummary: 'Covenant fidelity and holiness express themselves in compassionate treatment of others.',
            ucugHarmonization: 'Forms the bedrock of all true faith and divine righteousness in UCUG.',
            scripturalCrossReference: 'Deuteronomy 6:4-5 / Leviticus 19:18'
          }
        ]
      }
    ]
  },

  {
    id: 'hinduism',
    name: 'Hinduism (Sanatana Dharma)',
    tier: 'world_religion',
    description: 'The multifaceted Sanatana Dharma tradition encompassing Vedanta, Vaishnavism, Shaivism, and Shaktism.',
    denominations: [
      {
        id: 'vaishnavism_vedanta',
        name: 'Vaishnavism & Advaita Vedanta',
        tier: 'world_religion',
        category: 'hinduism',
        categoryName: 'Hinduism',
        primaryScripture: 'The Bhagavad Gita & The Upanishads',
        summary: 'Sacred dialogue between Krishna and Arjuna exploring Dharma (duty), Bhakti (devotion), Jnana (wisdom), and Karma Yoga (selfless action), revealing the Supreme Divine Brahman.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Bhagavad Gita: Denotes 18 chapters exploring selfless duty (2.47), devotion (9.27), and vision of the cosmic form (11).',
          'Principal Upanishads: Denotes the unity of Atman and Brahman (Isha, Kena, Katha, Chandogya).'
        ],
        modernEnglishCompanion: [
          'Vedanta Study Companion: Explores the eternal soul, duty without attachment to outcomes, and devotion to the transcendent Divine.'
        ],
        correlations: [
          {
            sectionTitle: 'Selfless Action & Divine Devotion',
            epochNumber: 4,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Dedicate all labor to the Divine without selfish ambition.',
            traditionalDenotation: 'Denotes Bhagavad Gita 2.47 (Nishkama Karma) and 9.27 (Universal Offering).',
            thematicSummary: 'Acting with pure intention without anxiety for reward yields spiritual peace.',
            ucugHarmonization: 'Harmonizes with Paul’s teaching to do all things heartily as unto the Lord and Christ’s call to self-denial.',
            scripturalCrossReference: 'Bhagavad Gita 9.27 / Colossians 3:23'
          }
        ]
      }
    ]
  },

  {
    id: 'buddhism',
    name: 'Buddhism',
    tier: 'world_religion',
    description: 'The teachings of Siddhartha Gautama (the Buddha) on the Four Noble Truths, the Noble Eightfold Path, compassion, and awakening.',
    denominations: [
      {
        id: 'theravada_dhammapada',
        name: 'Theravada & Mahayana Traditions',
        tier: 'world_religion',
        category: 'buddhism',
        categoryName: 'Buddhism',
        primaryScripture: 'The Dhammapada & The Heart Sutra',
        summary: 'Core Buddhist verses on mindfulness, conquering hatred with love, the release from suffering, and boundless compassion for all living beings.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Dhammapada: Denotes 423 verses arranged in 26 vaggas exploring the mind, vigilance, flowers, and the holy disciple.',
          'Heart Sutra: Denotes prajnaparamita wisdom seeing the emptiness of selfish grasping and fullness of compassion.'
        ],
        modernEnglishCompanion: [
          'Buddhist Study Companion: Guides the reader in cultivating peaceful thought, conquering anger, and developing universal empathy.'
        ],
        correlations: [
          {
            sectionTitle: 'Overcoming Evil with Good',
            epochNumber: 7,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Radical nonviolence, gentle speech, and victory through love.',
            traditionalDenotation: 'Denotes Dhammapada verse 5 (Hatred ceases by love) and verse 223 (Conquer anger by love).',
            thematicSummary: 'Retaliation only multiplies darkness; genuine peace is born from forgiveness and goodwill.',
            ucugHarmonization: 'Perfectly mirrors Christ’s command in the Sermon on the Mount to love your enemies and bless those who curse you.',
            scripturalCrossReference: 'Dhammapada 223 / Matthew 5:44'
          }
        ]
      }
    ]
  },

  {
    id: 'sikhism',
    name: 'Sikhism (Sikhi)',
    tier: 'world_religion',
    description: 'The egalitarian monotheistic faith founded by Guru Nanak Dev Ji centered on the Eternal Living Guru, Guru Granth Sahib.',
    denominations: [
      {
        id: 'guru_granth_sahib',
        name: 'Sikh Sacred Tradition (Guru Granth Sahib Ji)',
        tier: 'world_religion',
        category: 'sikhism',
        categoryName: 'Sikhism',
        primaryScripture: 'Sri Guru Granth Sahib Ji (Adi Granth)',
        summary: '1,430 Angs (pages) of sublime poetic praise to the One Creator (Ik Onkar), affirming universal human equality, selfless community service (Seva), and living truthfully.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Japji Sahib: Denotes the morning prayer of Guru Nanak declaring the timeless qualities of the Creator.',
          'Sukhmani Sahib: Denotes the Psalm of Peace composed by Guru Arjan Dev Ji celebrating remembrance of the divine Name.'
        ],
        modernEnglishCompanion: [
          'Sikhi Study Companion: Celebrates the equality of all genders and castes, communal dining (Langar), and deep devotion to the One Loving Creator.'
        ],
        correlations: [
          {
            sectionTitle: 'Universal Equality & Truthful Living',
            epochNumber: 8,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'All humans are children of the One Divine Mother and Father.',
            traditionalDenotation: 'Denotes Guru Nanak’s declaration on truthful living and Guru Gobind Singh’s declaration on the single human family.',
            thematicSummary: 'Religious pretense is worthless without righteous deeds and service to humanity.',
            ucugHarmonization: 'Affirms UCUG’s bedrock declaration of universal brotherhood and fellowship under God.',
            scripturalCrossReference: 'Guru Nanak (Sri Rag) / Galatians 3:28'
          }
        ]
      }
    ]
  },

  // 4. Standalone / Unique Traditions (Listed Individually Below Major Religions)
  {
    id: 'standalone',
    name: 'Standalone & Unique Traditions',
    tier: 'standalone',
    description: 'Distinct spiritual and philosophical streams preserved through oralities, ancient scrolls, and indigenous covenant keepers.',
    denominations: [
      {
        id: 'indigenous_wisdom',
        name: 'Indigenous & First Nations Sacred Teachings',
        tier: 'standalone',
        category: 'standalone',
        categoryName: 'Standalone Traditions',
        primaryScripture: 'The Seven Grandfather Teachings & Great Law of Peace',
        summary: 'Sacred ancestral oralities detailing human kinship with creation, the Seven Grandfather Virtues (Wisdom, Love, Respect, Bravery, Honesty, Humility, Truth), and covenant harmony.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'The Seven Grandfathers: Denotes Wisdom (Nibwaakaawin), Love (Zaagi’idiwin), Respect (Minaadendimowin), Bravery (Aakode’ewin), Honesty (Gwayakwaadiziwin), Humility (Dabaadendiziwin), and Truth (Debwewin).',
          'Haudenosaunee Principle: Denotes decision-making guided by welfare of the seventh coming generation.'
        ],
        modernEnglishCompanion: [
          'Indigenous Wisdom Companion: Guides readers in honoring the sacred circle of life, walking gently upon Mother Earth, and walking in harmony with all relations.'
        ],
        correlations: [
          {
            sectionTitle: 'Stewardship of Creation & Seven Generations',
            epochNumber: 1,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Reverent stewardship of God’s earth for all living beings.',
            traditionalDenotation: 'Denotes ancestral teachings on kinship with water, land, creatures, and future generations.',
            thematicSummary: 'Care for the created order is an inescapable sacred duty before the Creator.',
            ucugHarmonization: 'Echoes the divine mandate in Genesis to keep and care for the garden with humility and reverence.',
            scripturalCrossReference: 'Genesis 2:15 / Psalm 24:1'
          }
        ]
      },
      {
        id: 'hermeticism',
        name: 'Hermeticism & Ancient Wisdom',
        tier: 'standalone',
        category: 'standalone',
        categoryName: 'Standalone Traditions',
        primaryScripture: 'Corpus Hermeticum & The Emerald Tablet',
        summary: 'Ancient philosophical dialogues attributed to Hermes Trismegistus on divine intellect (Nous), cosmic order, and spiritual illumination.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Poimandres: Denotes the shepherd of man revealing the divine mind and the descent and ascent of the soul.',
          'Emerald Tablet: Denotes the correspondence between macrocosm and microcosm in the unified divine cosmos.'
        ],
        modernEnglishCompanion: [
          'Hermetic Study Companion: Explores the harmony between microcosm and macrocosm and the mind’s return to its divine source.'
        ],
        correlations: [
          {
            sectionTitle: 'The Celestial Harmony & Divine Mind',
            epochNumber: 1,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'The visible universe reflects invisible spiritual truths.',
            traditionalDenotation: 'Denotes Emerald Tablet principle of correspondence and cosmic order.',
            thematicSummary: 'The physical creation is an intelligible mirror of divine reason.',
            ucugHarmonization: 'Aligns with Romans 1:20: the invisible attributes of God are clearly perceived through the things that are made.',
            scripturalCrossReference: 'Romans 1:20 / Wisdom of Solomon 13'
          }
        ]
      },
      {
        id: 'taoism_tradition',
        name: 'Taoism (Daoism)',
        tier: 'standalone',
        category: 'standalone',
        categoryName: 'Standalone Traditions',
        primaryScripture: 'The Tao Te Ching (Laozi)',
        summary: '81 chapters of profound wisdom on the Tao (the unnamable Source and Way), Wu Wei (effortless action in harmony with nature), and simplicity.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'Tao Te Ching Chapters 1-40: Denotes the nature of the unnamable Way, water-like humility, and non-striving.',
          'Tao Te Ching Chapters 41-81: Denotes virtuous leadership, peace over warfare, and quiet contentment.'
        ],
        modernEnglishCompanion: [
          'Taoist Study Companion: Teaches the power of yielding, humility, simplicity, and living in quiet resonance with the natural flow of life.'
        ],
        correlations: [
          {
            sectionTitle: 'The Living Way & Sublime Humility',
            epochNumber: 5,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'True strength is found in gentle humility and selflessness.',
            traditionalDenotation: 'Denotes Chapter 8 (Water metaphor) and Chapter 78 (Soft overcomes hard).',
            thematicSummary: 'Gentleness and non-violence outlast aggression and pride.',
            ucugHarmonization: 'Resonates with Christ’s blessing upon the meek and His declaration: "I am the Way, the Truth, and the Life."',
            scripturalCrossReference: 'Matthew 5:5 / John 14:6'
          }
        ]
      },
      {
        id: 'bahai_faith',
        name: 'The Bahá’í Faith',
        tier: 'standalone',
        category: 'standalone',
        categoryName: 'Standalone Traditions',
        primaryScripture: 'The Hidden Words & Kitáb-i-Íqán (Bahá’u’lláh)',
        summary: 'Proclaiming the essential unity of God, the unity of religion through progressive revelation, and the organic oneness of humanity.',
        free_access_available: true,
        no_free_publication_available: false,
        available_modes: ['full_scripture', 'sectioned_correlation'],
        classicSourceSummaries: [
          'The Hidden Words: Denotes poetic aphorisms calling souls to purify their hearts and walk in justice.',
          'Kitáb-i-Íqán (Book of Certitude): Denotes systematic explanation of prophetic symbolism and progressive divine revelation.'
        ],
        modernEnglishCompanion: [
          'Bahá’í Study Companion: Emphasizes the progressive unfolding of divine guidance and the collective coming of age of the human family.'
        ],
        correlations: [
          {
            sectionTitle: 'The Oneness of Humanity & Progressive Revelation',
            epochNumber: 9,
            fellowshipMark: '© (little Christs / fellowship under $0 non-commercial rule)',
            universalPrinciple: 'Humanity is one family destined for global peace and mutual cooperation.',
            traditionalDenotation: 'Denotes Bahá’u’lláh’s proclamation: "The earth is but one country, and mankind its citizens."',
            thematicSummary: 'All divine messengers reflect one sun of divine truth in progressive historical dispensations.',
            ucugHarmonization: 'Directly reflects UCUG’s convergence vision of all nations resting under divine shelter.',
            scripturalCrossReference: 'Acts 17:26 / Revelation 22:2'
          }
        ]
      }
    ]
  }
];

export const BOOK_116_TESTAMENT = {
  id: 116,
  title: 'Book 116: The Testament of Christ in the Second Coming',
  subtitle: 'The Capstone of Truth, Divine Motifs, Five Foundational Tenets, and the Unbroken Fellowship of Man and God',
  epochNumber: 9,
  tenets: [
    'Tenet 1: The Sovereignty of God and the Equality of Man — Christ represents man before God, and God’s will is righteous brotherhood.',
    'Tenet 2: Faith Inseparable from Love — True faith in God cannot exist apart from selfless love for one another.',
    'Tenet 3: Direct Personal Understanding — Every soul is invited to read, reflect, and commune directly with the Creator without coercive dogma.',
    'Tenet 4: Reconciliation Across All Peoples — All sacred traditions reflect facets of the one diamond of divine truth.',
    'Tenet 5: The $0 Non-Commercial Gift of Grace — The sacred word is freely given without commercial merchandise or proprietary paywalls.'
  ],
  text: [
    'Behold, the conclusion of the matter and the capstone of the story. In Christ, God has shown that love is the fulfillment of all law and all prophecy.',
    'The 115 books bore witness through centuries of trial, exile, hope, and apostolic proclamation. Here in the capstone testament, all things are gathered into one.',
    'Let the reader who has journeyed through the epochs rejoice in understanding. There is no fear in love; perfect love casts out all fear. Enjoy your peace in Christ and God.'
  ]
};
