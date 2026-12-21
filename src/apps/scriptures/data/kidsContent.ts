export interface KidsStoryChapter {
  id: string;
  title: string;
  epoch: number;
  scriptureBasis: string;
  text: string;
  prompt: string;
  theme: string;
}

export interface KidsStoryCard {
  id: string;
  title: string;
  frontIcon: string;
  summary: string;
  verse: string;
  reflectionQuestion: string;
  handsOnAction: string;
}

export interface MatchingMotif {
  id: string;
  name: string;
  symbol: string;
  description: string;
}

export const KIDS_CHAPTERS: KidsStoryChapter[] = [
  {
    id: 'creation',
    title: 'The Great Sunrise of Creation',
    epoch: 1,
    scriptureBasis: 'Genesis 1 & 2',
    text: 'Before anything had a name, God spoke into the quiet deep with pure warmth and light: "Let there be light!" And golden light danced across the waters. God shaped the sparkling blue sky, gathered the dry land into gentle green hills, planted tall cedar trees and sweet berry bushes, and sprinkled the midnight sky with countless shining stars. God looked at every creature—from the tiniest humming bee to the great leaping dolphin—and said: "It is very good."',
    prompt: 'Look outside a window. What is one wonder in nature you can thank God for today?',
    theme: 'Creation & Wonder'
  },
  {
    id: 'rainbow_ark',
    title: 'The Ark and the Rainbow of Peace',
    epoch: 2,
    scriptureBasis: 'Genesis 8 & 9',
    text: 'When rain covered the earth, Noah cared tenderly for all the birds and animals aboard the floating wooden sanctuary. When the rain stopped, a white dove flew back carrying a fresh green olive leaf. When everyone stepped onto fresh earth, God placed a glowing rainbow across the sky—a radiant sign that love, renewal, and care will always preserve the earth.',
    prompt: 'Name the colors you see in a rainbow. How does a rainbow remind us to be gentle to all living things?',
    theme: 'Renewal & Covenant'
  },
  {
    id: 'abraham_stars',
    title: 'Counting the Midnight Stars',
    epoch: 3,
    scriptureBasis: 'Genesis 15',
    text: 'One clear night, God led Abraham outside the tent and said: "Look up toward the heavens. Count the stars if you can! So shall your family of love and kindness be across the world." Abraham trusted God in his heart, knowing that God keeps every promise even when we cannot yet see how.',
    prompt: 'Close your eyes and imagine looking at billions of twinkling stars. What is a promise you can keep today?',
    theme: 'Faith & Trust'
  },
  {
    id: 'good_shepherd',
    title: 'The Boy with the Lyre and the Lambs',
    epoch: 4,
    scriptureBasis: 'Psalm 23 & 1 Samuel 16',
    text: 'David watched his father’s sheep on the hillsides of Bethlehem. When a little lamb slipped into the prickly brambles, David gently lifted it onto his shoulders. Under the shade of an olive tree, he plucked strings on his handmade wooden lyre and sang: "The Lord is my shepherd; I have everything I need. He leads me beside quiet waters, and restores my soul."',
    prompt: 'What helps you feel peaceful and comforted when you are worried or tired?',
    theme: 'Gentleness & Care'
  },
  {
    id: 'good_samaritan',
    title: 'The Helpful Traveler on the Road',
    epoch: 5,
    scriptureBasis: 'Luke 10:25-37',
    text: 'Jesus told a story of a traveler who was hurt on a dusty road. Two busy people walked right past him without stopping. But a third traveler—from a neighboring nation—stopped immediately. He knelt down, cleaned the traveler’s scratches, put him on his donkey, and paid for a warm room and hearty soup. Jesus smiled and said: "Go and do likewise."',
    prompt: 'Who is someone nearby you can show kindness to today, even if they are different from you?',
    theme: 'Compassion in Action'
  },
  {
    id: 'resurrection_dawn',
    title: 'The Morning of the Garden Sunrise',
    epoch: 6,
    scriptureBasis: 'John 20 & Luke 24',
    text: 'Early on the third morning, as soft pink dawn illuminated the olive grove, Mary Magdalene walked to the garden tomb. The heavy stone was rolled away! Jesus stood among the blooming lilies, calling her name with joy. Life had overcome darkness. Christ shared bread with his friends by the lake shore and told them: "Peace be with you. Go tell the whole world that love never fails."',
    prompt: 'What brings you the greatest joy in springtime when flowers wake up from winter sleep?',
    theme: 'Resurrection & New Life'
  }
];

export const KIDS_STORY_CARDS: KidsStoryCard[] = [
  {
    id: 'card-1',
    title: 'The Spark of Light',
    frontIcon: 'Sun',
    summary: 'God creates light, day and night, filling the cosmos with life.',
    verse: 'God said, "Let there be light," and there was light.',
    reflectionQuestion: 'How can you shine like a gentle light for your family today?',
    handsOnAction: 'Draw a bright sunbeam with crayons and gift it to someone you love.'
  },
  {
    id: 'card-2',
    title: 'The Dove of Peace',
    frontIcon: 'Feather',
    summary: 'The gentle dove carries the green olive leaf of fresh beginnings.',
    verse: 'Blessed are the peacemakers, for they will be called children of God.',
    reflectionQuestion: 'What does it feel like to forgive a friend after an argument?',
    handsOnAction: 'Fold a paper bird or find a leaf outside and hold it while saying a quiet thank-you prayer.'
  },
  {
    id: 'card-3',
    title: 'The Starlit Promise',
    frontIcon: 'Star',
    summary: 'Countless stars reminding us of God’s vast family of love.',
    verse: 'Look up into the heavens and count the stars.',
    reflectionQuestion: 'Who are three people you are thankful to have in your family?',
    handsOnAction: 'Step outside tonight after dinner and spot the brightest star together.'
  },
  {
    id: 'card-4',
    title: 'The Shepherd’s Staff',
    frontIcon: 'Shield',
    summary: 'Loving care for the smallest and weakest creature in the meadow.',
    verse: 'The Lord is my shepherd; I shall not want.',
    reflectionQuestion: 'How can you help protect or care for an animal or plant?',
    handsOnAction: 'Water a houseplant or pour fresh water for a pet.'
  },
  {
    id: 'card-5',
    title: 'The Loaf of Friendship',
    frontIcon: 'Heart',
    summary: 'Sharing bread and hospitality with strangers and neighbors.',
    verse: 'Love your neighbor as yourself.',
    reflectionQuestion: 'What snack or toy can you share with someone tomorrow?',
    handsOnAction: 'Help set the dinner table or share a treat with a sibling or classmate.'
  },
  {
    id: 'card-6',
    title: 'The Lily of Spring',
    frontIcon: 'Flower',
    summary: 'The renewal of life that breaks through winter cold.',
    verse: 'Behold, I make all things new.',
    reflectionQuestion: 'What new thing are you excited to learn this year?',
    handsOnAction: 'Plant a tiny seed in a cup of soil and watch for the green sprout.'
  }
];

export const MATCHING_MOTIFS: MatchingMotif[] = [
  { id: 'm1', name: 'Golden Sunbeam', symbol: '☀️', description: 'The first word of creation bringing warmth and sight.' },
  { id: 'm2', name: 'Dove of Peace', symbol: '🕊️', description: 'The gentle spirit bearing the green olive branch of harmony.' },
  { id: 'm3', name: 'Rainbow Arch', symbol: '🌈', description: 'The sacred covenant promise that life will endure forever.' },
  { id: 'm4', name: 'Meadow Lamb', symbol: '🐑', description: 'Innocence, trust, and the tender care of the Good Shepherd.' },
  { id: 'm5', name: 'Living Water', symbol: '💧', description: 'The cool, refreshing spring that quenches spiritual thirst.' },
  { id: 'm6', name: 'Flourishing Tree', symbol: '🌳', description: 'The tree planted beside waters with leaves for healing.' }
];

export const CREATION_SEQUENCE_PROMPTS = [
  { stage: 1, name: 'Light & Darkness', icon: '☀️', text: 'God said: "Let there be light!" Day and night begin.' },
  { stage: 2, name: 'Sky & Waters', icon: '☁️', text: 'God divided the clouds above from the oceans below.' },
  { stage: 3, name: 'Dry Land & Green Plants', icon: '🌱', text: 'Earth emerged with tall trees, wildflowers, and fruits.' },
  { stage: 4, name: 'Sun, Moon & Twinkling Stars', icon: '⭐', text: 'Lights in the heavens to mark seasons, days, and years.' },
  { stage: 5, name: 'Flying Birds & Swimming Fish', icon: '🐟', text: 'Great whales in the seas and birds singing in branches.' },
  { stage: 6, name: 'Meadow Animals & Humanity', icon: '🦌', text: 'Gentle creatures and mankind created in divine love.' },
  { stage: 7, name: 'Sabbath Rest & Peace', icon: '🕊️', text: 'God rested from all work and sanctified the day of peace.' }
];

export const ADULT_LESSON_GUIDE = {
  title: 'Adult, Babysitter & Sunday School Lesson Guide',
  subtitle: 'Companion Curriculum for Printed Interactive Scripture Packets',
  introduction: 'This guide helps parents, babysitters, and Sunday school teachers guide children through the printed activity sheets and scriptures. We focus on active goodness, reverence for nature, and Christ as the model of divine love and brotherhood.',
  ageGroupStrategies: [
    {
      ageGroup: 'Early Childhood (Ages 3–5)',
      focus: 'Sensory wonder, colors, kindness, and feeling safe in God’s love.',
      tips: 'Let children color freely without worrying about lines. Emphasize physical sensations: warm sunlight, gentle pet animals, tasting fresh bread.',
      samplePrompt: 'Ask: "What color is the sky today? Did you know God made that sky for you and me?"'
    },
    {
      ageGroup: 'Elementary (Ages 6–9)',
      focus: 'Empathy, friendship, fairness, and understanding creation.',
      tips: 'Use the interactive story cards. Have children take turns reading the verse and asking the reflection question to the group.',
      samplePrompt: 'Ask: "If someone at school feels left out on the playground, how can we be like the Good Samaritan?"'
    },
    {
      ageGroup: 'Pre-Teens (Ages 10–12)',
      focus: 'Courage, moral integrity, finding truth, and science in harmony with faith.',
      tips: 'Discuss how the 115 books encompass history, poetry, and wisdom. Connect the "Resurrection & Renewal of Life" motif to ecosystems and hope.',
      samplePrompt: 'Ask: "Why does doing the right thing take more courage than just following the crowd?"'
    }
  ],
  handsOnActivities: [
    {
      name: 'Rainbow Watercolor Wash',
      materials: 'Watercolors or crayons, paper, sea salt (optional).',
      instructions: 'While reading Chapter 2 (The Ark & Rainbow), invite children to paint an arch across the page, blending colors where they meet. Sprinkle salt onto wet paint for starry texture.'
    },
    {
      name: 'Starlight Gratitude Walk',
      materials: 'Flashlight, notebook or card.',
      instructions: 'Take a short evening walk outside. Spot three stars or trees, and name one thing you are grateful for each day this week.'
    },
    {
      name: 'The Shared Loaf Activity',
      materials: 'Small loaf of pita or roll.',
      instructions: 'Break bread together at the table. Each person offers a piece to their neighbor with a kind word: "Peace to you, my brother / sister."'
    }
  ]
};
