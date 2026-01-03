
import { 
  ModuleData, 
  ListeningPart, 
  ReadingChallenge,
  VocabMatchPair, 
  EscapeChallenge, 
  RolePlayScenario, 
  LeaderboardEntry, 
  VoicePersona, 
  FunnyTopic,
  FlashTapItem,
  ChaosItem,
  GameQuestion 
} from './types';

export const PRACTICE_SPEAKING_DATA = [
  { id: 'animals', topic: 'Animals', icon: '🐾', prompts: ['Describe your favorite animal.', 'Where does it live?'] },
  { id: 'culture', topic: 'Culture', icon: '🏮', prompts: ['Talk about a festival you like.', 'What food is popular in your culture?'] },
  { id: 'history', topic: 'History', icon: '🏺', prompts: ['Talk about a historical place you know.', 'Why is it important?'] },
  { id: 'travel', topic: 'Travel', icon: '✈️', prompts: ['Where do you want to travel?', 'What will you do there?'] },
  { id: 'environment', topic: 'Environment', icon: '🌱', prompts: ['How can we protect the environment?', 'What is one environmental problem?'] },
  { id: 'review', topic: 'Review', icon: '🔁', prompts: ['Talk about your favorite topic in this course.', 'Summarize what you learned today.'] }
];

export const PRACTICE_READING_DATA: ReadingChallenge[] = [
  {
    id: 'r-animals',
    topic: 'Animals',
    title: 'Life in the Forest',
    imageUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=800',
    content: 'Animals live in many different places around the world. Some animals live in the forest, while others live in the sea or on farms. Wild animals find their own food and protect themselves in nature. Pets usually live with people and are cared for every day. Animals can move in different ways. Some animals can fly, some can swim, and others can run very fast. Learning about animals helps us understand how they live and how we can protect them. Many people love animals and enjoy watching them in nature or at zoos.',
    questions: [{ id: 1, text: 'Where do many animals live?', options: ['In the city', 'In the forest', 'In the sea'], correctAnswer: 'B' }]
  },
  {
    id: 'r-culture',
    topic: 'Culture',
    title: 'Importance of Festivals',
    imageUrl: 'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&q=80&w=800',
    content: 'Culture is an important part of people’s lives. It includes food, music, clothes, and traditions. Many countries have festivals where people come together to celebrate special days. During festivals, people often wear traditional clothes, enjoy local food, and listen to music. Culture helps people understand their history and identity. When we learn about different cultures, we learn to respect and understand others. Sharing culture also helps people from different countries become closer and communicate better with each other.',
    questions: [{ id: 1, text: 'What do people wear at festivals?', options: ['Uniforms', 'Traditional clothes', 'Sports clothes'], correctAnswer: 'B' }]
  },
  {
    id: 'r-history',
    topic: 'History',
    title: 'The Old Castle',
    imageUrl: 'https://images.unsplash.com/photo-1533154683836-84ea7a0bc310?auto=format&fit=crop&q=80&w=800',
    content: 'History helps us learn about the past and understand how people lived many years ago. Historical places such as castles and monuments tell stories about kings, queens, and important events. Many castles were built to protect cities during wars. Today, people visit these places to learn and remember history. Studying history helps us understand our culture and our world today. By learning about the past, we can better understand how society has changed over time.',
    questions: [{ id: 1, text: 'What is the castle?', options: ['A school', 'A modern building', 'A historical place'], correctAnswer: 'C' }]
  },
  {
    id: 'r-travel',
    topic: 'Travel',
    title: 'Summer Holidays',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800',
    content: 'Travel allows people to visit new places and experience different cultures. Many people enjoy traveling to the beach, the mountains, or big cities. When people travel, they often use planes, trains, or cars. Tourists like to visit famous places, try local food, and take photos. Traveling helps people relax and learn about the world. It also helps people understand different cultures and ways of life. Many people believe that travel makes them more open-minded and happy.',
    questions: [{ id: 1, text: 'When do tourists visit the beach?', options: ['In winter', 'In summer', 'At night'], correctAnswer: 'B' }]
  },
  {
    id: 'r-environment',
    topic: 'Environment',
    title: 'Why we Recycle',
    imageUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800',
    content: 'The environment is the natural world around us, including trees, rivers, animals, and air. Protecting the environment is very important for our future. Pollution from plastic and factories can harm nature and animals. Recycling and using less plastic can help reduce pollution. People can also protect the environment by saving water and planting trees. When we care for nature, we help create a cleaner and healthier world for everyone.',
    questions: [{ id: 1, text: 'What does recycling help protect?', options: ['The environment', 'The city', 'The weather'], correctAnswer: 'A' }]
  },
  {
    id: 'r-review',
    topic: 'Review',
    title: 'Reviewing Progress',
    imageUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800',
    content: 'In this course, students learn about animals, culture, history, travel, and the environment. These topics help students talk about the world in English. Each module includes reading, listening, speaking, and writing activities. Students also play interactive games to make learning fun and engaging. By practicing all four skills, students can improve their English step by step. This course helps students become more confident and enjoy learning English in a simple and interesting way.',
    questions: [{ id: 1, text: 'What is the text about?', options: ['Cooking', 'Learning journey', 'Playing games'], correctAnswer: 'B' }]
  }
];

export const PRACTICE_WRITING_DATA = [
  { id: 'w-animals', topic: 'Animals', prompt: 'Write about your favorite pet.' },
  { id: 'w-culture', topic: 'Culture', prompt: 'Describe a traditional food.' },
  { id: 'w-history', topic: 'History', prompt: 'Write about a famous person in history.' },
  { id: 'w-travel', topic: 'Travel', prompt: 'Describe your dream vacation.' },
  { id: 'w-environment', topic: 'Environment', prompt: 'How can you save water?' }
];

export const MODULES: ModuleData[] = [
  {
    id: 'animals',
    title: 'Animals',
    icon: '🐾',
    description: 'Explore wildlife and the wonders of the animal kingdom.',
    objectives: [
      'Learn basic animal vocabulary',
      'Talk about animals and their habitats',
      'Practice listening and speaking through fun activities'
    ],
    vocabulary: [
      { word: 'animal', ipa: '/ˈæn.ɪ.məl/', type: 'n', meaning: 'động vật' },
      { word: 'pet', ipa: '/pet/', type: 'n', meaning: 'thú cưng' },
      { word: 'wild', ipa: '/waɪld/', type: 'adj', meaning: 'hoang dã' },
      { word: 'forest', ipa: '/ˈfɔːr.ɪst/', type: 'n', meaning: 'rừng' },
      { word: 'sea', ipa: '/siː/', type: 'n', meaning: 'biển' },
      { word: 'farm', ipa: '/fɑːrm/', type: 'n', meaning: 'nông trại' },
      { word: 'fly', ipa: '/flaɪ/', type: 'v', meaning: 'bay' },
      { word: 'swim', ipa: '/swɪm/', type: 'v', meaning: 'bơi' }
    ],
    listeningParts: [
      {
        id: 1,
        title: 'Favorite Animals',
        script: 'I love lions because they are strong and live in the wild forest.',
        questions: [{ id: 1, text: 'Where does the lion live?', options: ['Forest', 'City', 'Farm'], correctAnswer: 'A' }]
      }
    ],
    readingPart: {
      title: 'Global Habitats',
      content: 'Animals live in many different places around the world. Some animals live in the forest, while others live in the sea or on farms. Wild animals find their own food and protect themselves in nature. Pets usually live with people and are cared for every day. Animals can move in different ways. Some animals can fly, some can swim, and others can run very fast. Learning about animals helps us understand how they live and how we can protect them. Many people love animals and enjoy watching them in nature or at zoos.'
    },
    speakingPrompt: 'Describe your favorite animal and its habitat.',
    suggestedGames: ['Vocab Match', 'Flash Tap Challenge']
  },
  {
    id: 'culture',
    title: 'Culture',
    icon: '🏮',
    description: 'Understand traditions, festivals, and cultural diversity.',
    objectives: [
      'Learn vocabulary about culture and traditions',
      'Talk about festivals and food',
      'Understand cultural differences'
    ],
    vocabulary: [
      { word: 'festival', ipa: '/ˈfes.tə.vəl/', type: 'n', meaning: 'lễ hội' },
      { word: 'tradition', ipa: '/trəˈdɪʃ.ən/', type: 'n', meaning: 'truyền thống' },
      { word: 'food', ipa: '/fuːd/', type: 'n', meaning: 'thức ăn' },
      { word: 'music', ipa: '/ˈmjuː.zɪk/', type: 'n', meaning: 'âm nhạc' },
      { word: 'dance', ipa: '/dæns/', type: 'v', meaning: 'nhảy múa' },
      { word: 'clothes', ipa: '/kloʊðz/', type: 'n', meaning: 'quần áo' },
      { word: 'art', ipa: '/ɑːrt/', type: 'n', meaning: 'nghệ thuật' },
      { word: 'custom', ipa: '/ˈkʌs.təm/', type: 'n', meaning: 'phong tục' }
    ],
    listeningParts: [
      {
        id: 1,
        title: 'The Lunar Festival',
        script: 'In my country, the Lunar Festival is the biggest event of the year. People enjoy traditional food and music.',
        questions: [{ id: 1, text: 'What is mentioned about the festival?', options: ['It is a small event', 'People enjoy food and music', 'It is only for children'], correctAnswer: 'B' }]
      }
    ],
    readingPart: {
      title: 'The Meaning of Culture',
      content: 'Culture is an important part of people’s lives. It includes food, music, clothes, and traditions. Many countries have festivals where people come together to celebrate special days. During festivals, people often wear traditional clothes, enjoy local food, and listen to music. Culture helps people understand their history and identity. When we learn about different cultures, we learn to respect and understand others. Sharing culture also helps people from different countries become closer and communicate better with each other.'
    },
    speakingPrompt: 'Talk about a festival in your country.',
    suggestedGames: ['Vocab Match', 'Role-Play']
  },
  {
    id: 'history',
    title: 'History',
    icon: '🏰',
    description: 'Journey through time and explore historical monuments.',
    objectives: [
      'Learn basic history-related vocabulary',
      'Talk about historical places',
      'Practice reading simple historical texts'
    ],
    vocabulary: [
      { word: 'king', ipa: '/kɪŋ/', type: 'n', meaning: 'vua' },
      { word: 'queen', ipa: '/kwiːn/', type: 'n', meaning: 'nữ hoàng' },
      { word: 'castle', ipa: '/ˈkæs.əl/', type: 'n', meaning: 'lâu đài' },
      { word: 'ancient', ipa: '/ˈeɪn.ʃənt/', type: 'adj', meaning: 'cổ xưa' },
      { word: 'war', ipa: '/wɔːr/', type: 'n', meaning: 'chiến tranh' },
      { word: 'monument', ipa: '/ˈmɑːn.jə.mənt/', type: 'n', meaning: 'tượng đài' },
      { word: 'soldier', ipa: '/ˈsoʊl.dʒɚ/', type: 'n', meaning: 'binh lính' },
      { word: 'empire', ipa: '/ˈem.paɪər/', type: 'n', meaning: 'đế chế' }
    ],
    listeningParts: [
      {
        id: 1,
        title: 'The Old Castle History',
        script: 'This is an old castle. It was built many years ago. Many kings and queens lived here. Today, people visit the castle to learn about history.',
        questions: [
          { id: 1, text: 'What is the place?', options: ['A school', 'A castle', 'A hotel'], correctAnswer: 'B' },
          { id: 2, text: 'Who lived there in the past?', options: ['Teachers', 'Tourists', 'Kings and queens'], correctAnswer: 'C' }
        ]
      }
    ],
    readingPart: {
      title: 'Lessons from the Past',
      content: 'History helps us learn about the past and understand how people lived many years ago. Historical places such as castles and monuments tell stories about kings, queens, and important events. Many castles were built to protect cities during wars. Today, people visit these places to learn and remember history. Studying history helps us understand our culture and our world today. By learning about the past, we can better understand how society has changed over time.'
    },
    speakingPrompt: 'Describe a historical place you know.',
    suggestedGames: ['Vocab Match', 'Escape Room']
  },
  {
    id: 'travel',
    title: 'Travel',
    icon: '✈️',
    description: 'Discover new destinations and travel tips.',
    objectives: [
      'Learn travel vocabulary',
      'Talk about trips and destinations',
      'Practice real-life communication'
    ],
    vocabulary: [
      { word: 'travel', ipa: '/ˈtræv.əl/', type: 'v', meaning: 'du lịch' },
      { word: 'plane', ipa: '/pleɪn/', type: 'n', meaning: 'máy bay' },
      { word: 'hotel', ipa: '/hoʊˈtel/', type: 'n', meaning: 'khách sạn' },
      { word: 'beach', ipa: '/biːtʃ/', type: 'n', meaning: 'bãi biển' },
      { word: 'map', ipa: '/mæp/', type: 'n', meaning: 'bản đồ' },
      { word: 'passport', ipa: '/ˈpæs.pɔːrt/', type: 'n', meaning: 'hộ chiếu' },
      { word: 'tourist', ipa: '/ˈtʊr.ɪst/', type: 'n', meaning: 'khách du lịch' },
      { word: 'journey', ipa: '/ˈdʒɝː.ni/', type: 'n', meaning: 'hành trình' }
    ],
    listeningParts: [
      {
        id: 1,
        title: 'A Trip to the Beach',
        script: 'Last summer, I traveled to the beach with my family. We stayed in a hotel near the sea. I swam and took many photos.',
        questions: [
          { id: 1, text: 'Where did the speaker go?', options: ['The mountains', 'The city', 'The beach'], correctAnswer: 'C' },
          { id: 2, text: 'Where did they stay?', options: ['At home', 'In a hotel', 'In a school'], correctAnswer: 'B' }
        ]
      }
    ],
    readingPart: {
      title: 'The Joy of Travel',
      content: 'Travel allows people to visit new places and experience different cultures. Many people enjoy traveling to the beach, the mountains, or big cities. When people travel, they often use planes, trains, or cars. Tourists like to visit famous places, try local food, and take photos. Traveling helps people relax and learn about the world. It also helps people understand different cultures and ways of life. Many people believe that travel makes them more open-minded and happy.'
    },
    speakingPrompt: 'Talk about a place you want to visit.',
    suggestedGames: ['Role-Play', 'Chaos Switch']
  },
  {
    id: 'environment',
    title: 'Environment',
    icon: '🌱',
    description: 'Protect our planet and learn about nature.',
    objectives: [
      'Learn vocabulary about the environment',
      'Talk about protecting nature',
      'Raise awareness of environmental issues'
    ],
    vocabulary: [
      { word: 'environment', ipa: '/ɪnˈvaɪ.rən.mənt/', type: 'n', meaning: 'môi trường' },
      { word: 'nature', ipa: '/ˈneɪ.tʃɚ/', type: 'n', meaning: 'thiên nhiên' },
      { word: 'pollution', ipa: '/pəˈluː.ʃən/', type: 'n', meaning: 'ô nhiễm' },
      { word: 'recycle', ipa: '/ˌriːˈsaɪ.kəl/', type: 'v', meaning: 'tái chế' },
      { word: 'forest', ipa: '/ˈfɔːr.ɪst/', type: 'n', meaning: 'rừng' },
      { word: 'river', ipa: '/ˈrɪv.ɚ/', type: 'n', meaning: 'sông' },
      { word: 'climate', ipa: '/ˈklaɪ.mət/', type: 'n', meaning: 'khí hậu' },
      { word: 'protect', ipa: '/prəˈtekt/', type: 'v', meaning: 'bảo vệ' }
    ],
    listeningParts: [
      {
        id: 1,
        title: 'Protecting Our Planet',
        script: 'We should protect the environment. Recycling helps reduce pollution. People can use less plastic and plant more trees.',
        questions: [
          { id: 1, text: 'What helps reduce pollution?', options: ['Driving cars', 'Recycling', 'Cutting trees'], correctAnswer: 'B' },
          { id: 2, text: 'What should people do?', options: ['Use more plastic', 'Plant more trees', 'Waste water'], correctAnswer: 'B' }
        ]
      }
    ],
    readingPart: {
      title: 'Our Natural World',
      content: 'The environment is the natural world around us, including trees, rivers, animals, and air. Protecting the environment is very important for our future. Pollution from plastic and factories can harm nature and animals. Recycling and using less plastic can help reduce pollution. People can also protect the environment by saving water and planting trees. When we care for nature, we help create a cleaner and healthier world for everyone.'
    },
    speakingPrompt: 'Talk about how to protect the environment.',
    suggestedGames: ['Vocab Match', 'Flash Tap Challenge']
  },
  {
    id: 'review',
    title: 'Review & Challenge',
    icon: '🔁',
    description: 'Consolidate your knowledge with mixed challenges.',
    objectives: [
      'Review vocabulary and skills',
      'Apply language in fun challenges',
      'Build confidence through interaction'
    ],
    vocabulary: [
      { word: 'review', ipa: '/rɪˈvjuː/', type: 'v', meaning: 'ôn tập' },
      { word: 'challenge', ipa: '/ˈtʃæl.ɪndʒ/', type: 'n', meaning: 'thách thức' },
      { word: 'mastery', ipa: '/ˈmæs.tɚ.i/', type: 'n', meaning: 'sự thành thạo' },
      { word: 'goal', ipa: '/ɡoʊl/', type: 'n', meaning: 'mục tiêu' },
      { word: 'score', ipa: '/skɔːr/', type: 'n', meaning: 'điểm số' }
    ],
    listeningParts: [
      {
        id: 1,
        title: 'Course Summary Review',
        script: 'In this course, we learn about animals, culture, history, travel, and the environment. These topics help us talk about the world in English.',
        questions: [
          { id: 1, text: 'What does the course talk about?', options: ['One topic', 'Two topics', 'Many topics'], correctAnswer: 'C' },
          { id: 2, text: 'What does the course help students do?', options: ['Talk in English about the world', 'Learn math', 'Play sports'], correctAnswer: 'A' }
        ]
      }
    ],
    readingPart: {
      title: 'Mastering the Course',
      content: 'In this course, students learn about animals, culture, history, travel, and the environment. These topics help students talk about the world in English. Each module includes reading, listening, speaking, and writing activities. Students also play interactive games to make learning fun and engaging. By practicing all four skills, students can improve their English step by step. This course helps students become more confident and enjoy learning English in a simple and interesting way.'
    },
    speakingPrompt: 'Write about the topic you like most.',
    suggestedGames: ['Lucky Wheel Game', 'Chaos Switch']
  }
];

export const LEADERBOARD: LeaderboardEntry[] = [{ rank: 1, name: 'Scholar', score: 1000, badge: 'A' }];

export const LISTENING_TEST_1: ListeningPart[] = [
  {
    id: 1,
    title: 'Academic campus life',
    script: "Attention all students. The library will be closed this Friday for maintenance. Please return all borrowed books by Thursday afternoon. Thank you.",
    questions: [
      { id: 1, text: 'When will the library close?', options: ['Thursday', 'Friday', 'Saturday'], correctAnswer: 'B' }
    ]
  },
  {
    id: 2,
    title: 'Historical Landmarks',
    script: "This is an old castle. It was built many years ago. Many kings and queens lived here. Today, people visit the castle to learn about history.",
    questions: [
      { id: 1, text: 'What is the place?', options: ['A school', 'A castle', 'A hotel'], correctAnswer: 'B' },
      { id: 2, text: 'Who lived there?', options: ['Teachers', 'Tourists', 'Kings and queens'], correctAnswer: 'C' }
    ]
  },
  {
    id: 3,
    title: 'Travel Diaries',
    script: "Last summer, I traveled to the beach with my family. We stayed in a hotel near the sea. I swam and took many photos.",
    questions: [
      { id: 1, text: 'Where did the speaker go?', options: ['The mountains', 'The city', 'The beach'], correctAnswer: 'C' },
      { id: 2, text: 'Where did they stay?', options: ['At home', 'In a hotel', 'In a school'], correctAnswer: 'B' }
    ]
  },
  {
    id: 4,
    title: 'Environmental Care',
    script: "We should protect the environment. Recycling helps reduce pollution. People can use less plastic and plant more trees.",
    questions: [
      { id: 1, text: 'What helps reduce pollution?', options: ['Driving cars', 'Recycling', 'Cutting trees'], correctAnswer: 'B' },
      { id: 2, text: 'What should people do?', options: ['Use more plastic', 'Plant more trees', 'Waste water'], correctAnswer: 'B' }
    ]
  },
  {
    id: 5,
    title: 'Learning Review',
    script: "In this course, we learn about animals, culture, history, travel, and the environment. These topics help us talk about the world in English.",
    questions: [
      { id: 1, text: 'What does the course talk about?', options: ['One topic', 'Two topics', 'Many topics'], correctAnswer: 'C' },
      { id: 2, text: 'What does the course help students do?', options: ['Talk in English about the world', 'Learn math', 'Play sports'], correctAnswer: 'A' }
    ]
  }
];

export const VOICE_PERSONAS: VoicePersona[] = [
  { id: 'robot', name: 'Cyber Bot', icon: '🤖', color: 'from-slate-500 to-slate-700', accentNote: 'Monotone', description: 'Robotic voice.' }
];

export const FUNNY_TOPICS: FunnyTopic[] = [
  { id: 'pizza', name: 'Pizza Planet', icon: '🍕', prompt: 'Pizzas are flying saucers.' }
];

export const FLASH_TAP_DATA: Record<string, FlashTapItem[]> = {
  animals: [{ icon: '🦁', text: 'Lion', tags: ['wild', 'mammal'] }]
};

export const CHAOS_SWITCH_DATA: Record<string, ChaosItem[]> = {
  animals: [{ icon: '🐯', label: 'Tiger', attributes: ['mammal', 'wild'] }]
};

export const LUCKY_WHEEL_DATA: Record<string, GameQuestion[]> = {
  animals: [
    { category: 'Vocabulary', question: 'What is the king of the jungle?', options: ['Lion', 'Tiger', 'Elephant'], correctAnswer: 'A' },
    { category: 'Listening', question: 'Listen and identify the animal.', dialogue: 'The lion roared loudly.', multiQuestions: [{ text: 'Which animal makes this sound?', options: ['Lion', 'Cat', 'Dog'], correctAnswer: 'A' }] },
    { category: 'Speaking', question: 'Describe your favorite animal.', prompt: 'Talk about what it looks like.' },
    { category: 'Reading', question: 'Lions live in prides.', options: ['True', 'False'], correctAnswer: 'A' },
    { category: 'Writing', question: 'Write a sentence about a tiger.' }
  ],
  culture: [
    { category: 'Vocabulary', question: 'What is a traditional Vietnamese dress?', options: ['Ao Dai', 'Kimono', 'Sari'], correctAnswer: 'A' }
  ],
  history: [
    { category: 'Vocabulary', question: 'Who ruled the kingdom in the past?', options: ['King', 'Teacher', 'Pilot'], correctAnswer: 'A' }
  ],
  travel: [
    { category: 'Vocabulary', question: 'What vehicle flies in the sky?', options: ['Plane', 'Boat', 'Bus'], correctAnswer: 'A' }
  ],
  environment: [
    { category: 'Vocabulary', question: 'What protects the Earth from pollution?', options: ['Trees', 'Factories', 'Cars'], correctAnswer: 'A' }
  ],
  health: [
    { category: 'Vocabulary', question: 'What is a healthy fruit?', options: ['Apple', 'Pizza', 'Burger'], correctAnswer: 'A' }
  ],
  review: [
    { category: 'Vocabulary', question: 'What language are we learning?', options: ['English', 'Math', 'History'], correctAnswer: 'A' }
  ]
};

export const VOCAB_MATCH_DATA: Record<string, VocabMatchPair[]> = {
  animals: [
    { id: 'a1', word: 'Lion', ipa: '/ˈlaɪ.ən/', icon: '🦁' },
    { id: 'a2', word: 'Tiger', ipa: '/ˈtaɪ.ɡər/', icon: '🐯' },
    { id: 'a3', word: 'Elephant', ipa: '/ˈel.ɪ.fənt/', icon: '🐘' },
    { id: 'a4', word: 'Giraffe', ipa: '/dʒɪˈrɑːf/', icon: '🦒' }
  ],
  culture: [
    { id: 'c1', word: 'Festival', ipa: '/ˈfes.tɪ.vəl/', icon: '🏮' },
    { id: 'c2', word: 'Music', ipa: '/ˈmjuː.zɪk/', icon: '🎵' },
    { id: 'c3', word: 'Tradition', ipa: '/trəˈdɪʃ.ən/', icon: '🏺' },
    { id: 'c4', word: 'Clothes', ipa: '/kloʊðz/', icon: '👔' }
  ],
  travel: [
    { id: 't1', word: 'Plane', ipa: '/pleɪn/', icon: '✈️' },
    { id: 't2', word: 'Beach', ipa: '/biːtʃ/', icon: '🏖️' },
    { id: 't3', word: 'Passport', ipa: '/ˈpæs.pɔːrt/', icon: '🛂' },
    { id: 't4', word: 'Map', ipa: '/mæp/', icon: '🗺️' }
  ],
  history: [
    { id: 'h1', word: 'Castle', ipa: '/ˈkæs.əl/', icon: '🏰' },
    { id: 'h2', word: 'King', ipa: '/kɪŋ/', icon: '👑' },
    { id: 'h3', word: 'Queen', ipa: '/kwiːn/', icon: '👸' },
    { id: 'h4', word: 'War', ipa: '/wɔːr/', icon: '⚔️' },
    { id: 'h5', word: 'Soldier', ipa: '/ˈsoʊl.dʒɚ/', icon: '🪖' },
    { id: 'h6', word: 'Monument', ipa: '/ˈmɑːn.jə.mənt/', icon: '🏛️' },
    { id: 'h7', word: 'Past', ipa: '/pæst/', icon: '📜' },
    { id: 'h8', word: 'History', ipa: '/ˈhɪs.tər.i/', icon: '⏳' }
  ],
  environment: [
    { id: 'e1', word: 'Environment', ipa: '/ɪnˈvaɪ.rən.mənt/', icon: '🌍' },
    { id: 'e2', word: 'Pollution', ipa: '/pəˈluː.ʃən/', icon: '🏭' },
    { id: 'e3', word: 'Recycle', ipa: '/ˌriːˈsaɪ.kəl/', icon: '♻️' },
    { id: 'e4', word: 'Tree', ipa: '/triː/', icon: '🌳' },
    { id: 'e5', word: 'River', ipa: '/ˈrɪv.ɚ/', icon: '🌊' },
    { id: 'e6', word: 'Plastic', ipa: '/ˈplæs.tɪk/', icon: '🥤' },
    { id: 'e7', word: 'Nature', ipa: '/ˈneɪ.tʃɚ/', icon: '🌿' },
    { id: 'e8', word: 'Protect', ipa: '/prəˈtekt/', icon: '🛡️' }
  ],
  review: [
    { id: 'r1', word: 'Animal', ipa: '/ˈæn.ɪ.məl/', icon: '🦁' },
    { id: 'r2', word: 'Culture', ipa: '/ˈkʌl.tʃɚ/', icon: '🏮' },
    { id: 'r3', word: 'History', ipa: '/ˈhɪs.tər.i/', icon: '🏰' },
    { id: 'r4', word: 'Travel', ipa: '/ˈtræv.əl/', icon: '✈️' },
    { id: 'r5', word: 'Environment', ipa: '/ɪnˈvaɪ.rən.mənt/', icon: '🌱' },
    { id: 'r6', word: 'Learn', ipa: '/lɝːn/', icon: '📚' },
    { id: 'r7', word: 'Language', ipa: '/ˈlæŋ.ɡwɪdʒ/', icon: '🗣️' },
    { id: 'r8', word: 'English', ipa: '/ˈɪŋ.ɡlɪʃ/', icon: '🇬🇧' }
  ]
};

export const ESCAPE_ROOM_DATA: Record<string, EscapeChallenge[]> = {
  main: [
    {
      id: 1,
      type: 'reading',
      title: 'The Forest Gate',
      description: 'Read the clue to find the keyword.',
      content: 'The king of the jungle is strong and has a golden mane.',
      options: ['Lion', 'Tiger', 'Bear'],
      correctAnswer: 'A'
    },
    {
      id: 2,
      type: 'match',
      title: 'Linguistic Lock',
      description: 'Match the words with their phonetics.',
      content: 'Match items.',
      pairs: [
        { left: 'Lion', right: '/ˈlaɪ.ən/', id: '1' },
        { left: 'Tiger', right: '/ˈtaɪ.ɡər/', id: '2' }
      ]
    }
  ]
};

export const ROLE_PLAY_DATA: RolePlayScenario[] = [
  {
    id: 'rp-animals',
    topic: 'Zoo Keeper Mission',
    role: 'Zoo Keeper',
    icon: '🦁',
    situation: 'A visitor asks you about the animals in the zoo.',
    task: 'Explain how you take care of animals and answer visitor questions.',
    prompts: [
      'What animals do you take care of?',
      'What does your favorite animal eat?',
      'How do you protect animals every day?',
      'Why are animals important to humans?'
    ],
    color: 'from-orange-400 to-amber-700'
  },
  {
    id: 'rp-culture',
    topic: 'Cultural Guiding',
    role: 'Cultural Guide',
    icon: '🏮',
    situation: 'You are guiding tourists during a cultural festival.',
    task: 'Introduce traditions and local festival customs to your group.',
    prompts: [
      'What festival is happening today?',
      'What traditional food do people eat?',
      'What clothes do people wear?',
      'Why is this festival important?'
    ],
    color: 'from-indigo-400 to-purple-600'
  },
  {
    id: 'rp-history',
    topic: 'Museum Journey',
    role: 'Museum Guide',
    icon: '🏰',
    situation: 'You are showing visitors around a history museum.',
    task: 'Tell stories about historical places and important events from the past.',
    prompts: [
      'What historical place is this?',
      'Who lived here in the past?',
      'What happened a long time ago?',
      'Why should people learn history?'
    ],
    color: 'from-amber-400 to-orange-600'
  },
  {
    id: 'rp-travel',
    topic: 'City Exploration',
    role: 'Tour Guide',
    icon: '✈️',
    situation: 'Tourists ask you for travel advice in a new city.',
    task: 'Give advice on destinations, food, and travel tips.',
    prompts: [
      'Where should tourists visit first?',
      'What food should they try?',
      'How can they travel around the city?',
      'Why is this place special?'
    ],
    color: 'from-sky-400 to-blue-600'
  },
  {
    id: 'rp-environment',
    topic: 'Park Stewardship',
    role: 'Park Ranger',
    icon: '🤠',
    situation: 'You talk to visitors in a national park about nature.',
    task: 'Explain park rules and the importance of protecting the environment.',
    prompts: [
      'What animals live in this park?',
      'How do you protect the environment?',
      'What rules should visitors follow?',
      'Why is nature important?'
    ],
    color: 'from-emerald-400 to-green-600'
  },
  {
    id: 'rp-review',
    topic: 'English Mastery',
    role: 'English Scholar',
    icon: '🎓',
    situation: 'You talk freely using English about any topic in the course.',
    task: 'Reflect on your learning journey and share your favorite moments.',
    prompts: [
      'Talk about your favorite topic in this course.',
      'Describe a place, animal, or event you like.',
      'Share what you learned from this course.',
      'Why do you enjoy learning English?'
    ],
    color: 'from-slate-500 to-slate-700'
  }
];
