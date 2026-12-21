/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SermonSection {
  id: string;
  title: string;
  scriptureReference: string;
  subtitle: string;
  coreEthicalCommandment: string;
  practicalWWJDGuidance: string;
  summaryProse: string[];
  keyVerses: { citation: string; text: string }[];
}

export const PRIESTHOOD_SERMONS: SermonSection[] = [
  {
    id: 'sermon_on_the_mount',
    title: 'The Sermon on the Mount',
    scriptureReference: 'Matthew 5:1 - 7:29',
    subtitle: 'The Constitution of the Kingdom of God and the Heart of Righteousness',
    coreEthicalCommandment: 'Be perfect in love, even as your Heavenly Father is perfect, causing His sun to rise on the evil and the good.',
    practicalWWJDGuidance: 'Respond to provocation with disarming gentleness; never harbor contempt in your heart; pray in quiet sincerity rather than theatrical display.',
    summaryProse: [
      'Jesus ascended the mountain, sat down, and opened His mouth to teach the multitude the revolutionary constitution of the Kingdom.',
      'He declared blessed those whom the world overlooks: the poor in spirit, the gentle, those who hunger and thirst for righteousness, the merciful, the pure in heart, and the peacemakers.',
      'He deepened the ancient commandments, moving beyond external compliance into inward purity: anger is answered with reconciliation, lust with discipline, and hostility with active love.'
    ],
    keyVerses: [
      {
        citation: 'Matthew 5:9',
        text: 'Blessed are the peacemakers, for they shall be called children of God.'
      },
      {
        citation: 'Matthew 5:44',
        text: 'Love your enemies, bless those who curse you, do good to those who hate you, and pray for those who spitefully use you and persecute you.'
      },
      {
        citation: 'Matthew 7:12',
        text: 'Whatever you want men to do to you, do also to them, for this is the Law and the Prophets.'
      }
    ]
  },
  {
    id: 'sermon_on_the_plain',
    title: 'The Sermon on the Plain',
    scriptureReference: 'Luke 6:17-49',
    subtitle: 'Radical Mercy, Social Reversal, and Unconditional Generosity',
    coreEthicalCommandment: 'Be merciful, just as your Father also is merciful. Judge not, and you shall not be judged.',
    practicalWWJDGuidance: 'Lend expecting nothing in return; extend hospitality to those who cannot repay you; examine your own eye before pointing out the speck in another.',
    summaryProse: [
      'Standing on a level place with a vast crowd of disciples and people from all Judea, Jerusalem, and the seacoast, Christ proclaimed divine solidarity with the afflicted.',
      'He paired blessings for the poor, hungry, and weeping with solemn warnings to those consumed by temporal comfort and public acclaim.',
      'He taught that true discipleship is tested in storm: those who hear His words and put them into practice build upon the unshakeable rock.'
    ],
    keyVerses: [
      {
        citation: 'Luke 6:35',
        text: 'Love your enemies, do good, and lend, hoping for nothing in return; and your reward will be great, and you will be sons of the Most High.'
      },
      {
        citation: 'Luke 6:36-37',
        text: 'Be merciful, just as your Father also is merciful. Do not judge, and you will not be judged. Forgive, and you will be forgiven.'
      }
    ]
  },
  {
    id: 'priesthood_commission',
    title: 'The Priesthood Calling & Commission',
    scriptureReference: 'Matthew 10:1-42 / Matthew 28:18-20',
    subtitle: 'The Universal Fellowship of Little Christs: Freely Given, Freely Shared',
    coreEthicalCommandment: 'Freely you have received, freely give. Provide neither gold nor silver nor copper in your money belts.',
    practicalWWJDGuidance: 'Exercise ministry as a free gift under the $0 non-commercial rule; enter every home with a blessing of peace; be wise as serpents and harmless as doves.',
    summaryProse: [
      'Christ called His disciples and commissioned them to heal the sick, cleanse the lepers, raise the dead, and cast out demons without charge or commercial fee.',
      'He warned that discipleship would invite persecution and misunderstanding, but exhorted them to fear not those who kill the body but cannot touch the soul.',
      'Before ascending, He commanded them to make disciples of all nations, baptizing and teaching them to observe all things He commanded, promising to be with them always.'
    ],
    keyVerses: [
      {
        citation: 'Matthew 10:8',
        text: 'Heal the sick, cleanse the lepers, raise the dead, cast out demons. Freely you have received, freely give.'
      },
      {
        citation: 'Matthew 10:16',
        text: 'Behold, I send you out as sheep in the midst of wolves. Therefore be wise as serpents and harmless as doves.'
      }
    ]
  },
  {
    id: 'upper_room_footwashing',
    title: 'The Upper Room Discourse & Washing of Feet',
    scriptureReference: 'John 13:1 - 17:26',
    subtitle: 'Servant Leadership, The High Priestly Prayer, and the New Commandment of Love',
    coreEthicalCommandment: 'A new commandment I give to you, that you love one another; as I have loved you, that you also love one another.',
    practicalWWJDGuidance: 'Stoop down to wash the feet of those who follow you; lead by serving; abide in the true vine so that your fruit may endure.',
    summaryProse: [
      'During the final Passover supper, knowing that the Father had given all things into His hands, Jesus rose from supper, laid aside His garments, and girded Himself with a towel.',
      'He washed the dusty feet of His disciples, including Peter and Judas, establishing the indelible pattern of Christian authority as selfless service.',
      'In the High Priestly Prayer, He lifted His eyes to heaven and interceded for all future believers: that they may all be one, even as He and the Father are one.'
    ],
    keyVerses: [
      {
        citation: 'John 13:14-15',
        text: 'If I then, your Lord and Teacher, have washed your feet, you also ought to wash one another’s feet. For I have given you an example.'
      },
      {
        citation: 'John 13:35',
        text: 'By this all will know that you are My disciples, if you have love for one another.'
      },
      {
        citation: 'John 17:21',
        text: 'That they all may be one, as You, Father, are in Me, and I in You; that they also may be one in Us, that the world may believe that You sent Me.'
      }
    ]
  },
  {
    id: 'ministry_of_compassion',
    title: 'The Ministry of Compassion & Judgment of Nations',
    scriptureReference: 'Matthew 25:31-46 / Luke 10:25-37',
    subtitle: 'Christ in the Least of These: The Ultimate Test of Faith and Fellowship',
    coreEthicalCommandment: 'Inasmuch as you did it to one of the least of these My brethren, you did it to Me.',
    practicalWWJDGuidance: 'See Christ in every hungry soul, stranger, sick patient, and prisoner; measure your faith not by doctrinal rhetoric but by active mercy.',
    summaryProse: [
      'When asked by a lawyer, "Who is my neighbor?", Christ told of a traveler beaten and left half-dead, ignored by religious officials, but rescued by a despised Samaritan.',
      'In the apocalyptic vision of the sheep and the goats, the King separates the nations based on a single criterion: whether they fed the hungry, welcomed the stranger, clothed the naked, and visited the prisoner.',
      'True religion before God is thus unveiled: Christ dwells not in majestic monuments of stone, but in the vulnerability of suffering human beings.'
    ],
    keyVerses: [
      {
        citation: 'Matthew 25:40',
        text: 'And the King will answer and say to them, ‘Assuredly, I say to you, inasmuch as you did it to one of the least of these My brethren, you did it to Me.’'
      },
      {
        citation: 'Luke 10:37',
        text: 'Then Jesus said to him, ‘Go and do likewise.’'
      }
    ]
  }
];

export interface WWJDPathway {
  category: string;
  question: string;
  scriptureCitation: string;
  counsel: string;
  action: string;
}

export const WWJD_DECISION_PATHWAYS: WWJDPathway[] = [
  {
    category: 'Facing Contempt or Insult',
    question: 'How do I respond when someone insults or belittles me?',
    scriptureCitation: 'Matthew 5:39, 44',
    counsel: 'Whoever slaps you on your right cheek, turn the other to him also... Love your enemies, bless those who curse you, do good to those who hate you, and pray for those who spitefully use you.',
    action: 'Disarm hostility with gentleness; refuse revenge; pray privately for their healing and peace.'
  },
  {
    category: 'Struggles with Forgiveness',
    question: 'How many times must I forgive someone who repeatedly hurts me?',
    scriptureCitation: 'Matthew 18:21-22 / Luke 17:3-4',
    counsel: 'I do not say to you, up to seven times, but up to seventy times seven. If your brother sins against you, rebuke him; and if he repents, forgive him.',
    action: 'Release the ledger of grievances; entrust the debt to God; offer restoration whenever repentance is sought.'
  },
  {
    category: 'Anxiety About Money & Tomorrow',
    question: 'What do I do when gripped by anxiety over finances and provision?',
    scriptureCitation: 'Matthew 6:25-34',
    counsel: 'Do not worry about your life, what you will eat or what you will drink... Seek first the kingdom of God and His righteousness, and all these things shall be added to you.',
    action: 'Anchor your trust in God’s fatherly care; simplify needs; focus your attention on doing today’s good.'
  },
  {
    category: 'Encountering Suffering & the Needy',
    question: 'How should I respond to the poor, the stranger, and the sick?',
    scriptureCitation: 'Matthew 25:40 / Luke 10:33-37',
    counsel: 'Inasmuch as you did it to one of the least of these My brethren, you did it to Me. Go and do likewise.',
    action: 'Offer immediate, practical relief; share bread; treat the vulnerable as the living presence of Christ.'
  },
  {
    category: 'Dealing with Spiritual Exhaustion',
    question: 'What should I do when heavy-laden with burdens and fatigue?',
    scriptureCitation: 'Matthew 11:28-30',
    counsel: 'Come to Me, all you who labor and are heavy laden, and I will give you rest. Take My yoke upon you and learn from Me, for I am gentle and lowly in heart.',
    action: 'Cease striving in self-reliance; enter into quiet prayer; take on Christ’s gentle yoke of love.'
  }
];

