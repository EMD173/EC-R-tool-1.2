
export type ModuleId =
  | "week1"
  | "week2"
  | "week3"
  | "week4"
  | "week5"
  | "week6";

export interface KeyDefinition {
  term: string;
  definition: string;
}

export interface MicroLesson {
  id?: string;
  title: string;
  body: string;
}

export interface ModuleExample {
  id?: string;
  title: string;
  body: string;
}

export interface JournalPrompt {
  id: string;
  prompt: string;
  analysisTags: string[];
}

export interface ModuleDefinition {
  id: ModuleId;
  weekNumber: number;
  title: string;
  subtitle: string;
  description: string;
  keyDefinitions: KeyDefinition[];
  microLessons: MicroLesson[];
  examples: ModuleExample[];
  glossaryTerms: string[]; // terms that should link to glossary tooltips
  journalPrompts: JournalPrompt[];
}

export const modulesConfig: ModuleDefinition[] = [
  {
    id: "week1",
    weekNumber: 1,
    title: "Week 1 — The Historical Self",
    subtitle: "How ancestry, memory, and lived history shape how we teach.",
    description:
      "Every educator carries a historical self shaped by lineage, geography, and the accumulated pressures of racialized experience. This idea aligns with the work of scholars who show how memory and social context influence identity and behavior (Wynter 2003; McKittrick 2015). The historical self is not nostalgia. It is the living residue of what your people survived, adapted to, resisted, and passed forward in both biological and sociogenic ways.",
    keyDefinitions: [
      {
        term: "Historical Self",
        definition:
          "The inherited set of experiences, pressures, adaptations, and cultural narratives passed across generations. This idea connects to research showing that cultural and structural conditions imprint on identity over time (Du Bois 1903; Fanon 1967; Wynter 2003).",
      },
      {
        term: "Epigenetic Consciousness",
        definition:
          "Awareness that lived experience, history, and social context interact with biological processes, influencing gene expression and shaping human development (Yehuda et al. 2018).",
      }
    ],
    microLessons: [
      {
        title: "Your story began before you.",
        body:
          "Epigenetic and sociogenic theorists argue that human development reflects the interplay of biology and social meaning (Yehuda et al. 2018; Moore 2015). Your temperament, triggers, and instincts carry traces of what your ancestors endured. Understanding this creates a richer foundation for reading students with care.",
      },
      {
        title: "Classrooms hold historical pressure.",
        body:
          "School environments reproduce long historical patterns—from labeling to discipline to expectation-setting. Scholars studying structural racism show how these pressures accumulate over time (Noguera 2003; Morris 2016). Awareness of this helps educators see their classrooms as sites where history still acts.",
      }
    ],
    examples: [
      {
        title: "Example: The inherited tone",
        body:
          "A teacher who grew up in a community shaped by chronic vigilance may enter the classroom with high sensitivity to noise or unpredictability. This aligns with research showing that stress exposure across generations influences nervous system patterns (Van der Kolk 2014; McEwen 2012).",
      }
    ],
    glossaryTerms: ["historical self", "epigenetic consciousness"],
    journalPrompts: [
      {
        id: "W1_J1",
        prompt:
          "Describe a moment in your teaching where you felt something rise in you that didn’t belong to the present moment. Where do you believe that response originated in your lineage or history?",
        analysisTags: ["ancestral_neurogenesis", "lineage_awareness"]
      },
      {
        id: "W1_J2",
        prompt:
          "Think about a student who triggered a strong reaction in you. How might your historical self have shaped that response?",
        analysisTags: ["ancestral_neurogenesis", "epigenetic_literacy"]
      }
    ]
  },
  {
    id: "week2",
    weekNumber: 2,
    title: "Week 2 — The Body, the Nervous System, and the Classroom",
    subtitle: "Understanding how bodies interpret safety, threat, and relationship.",
    description:
      "Human behavior emerges from biological processes that respond to environment, stress, and relationship. Trauma researchers show that the nervous system constantly scans for signals of safety or danger, shaping how people act long before conscious thought appears (Porges 2011; Van der Kolk 2014). In classrooms, educators and students influence one another through this physiological exchange. The body becomes a site where historical and present experiences meet.",
    keyDefinitions: [
      {
        term: "Nervous System Regulation",
        definition:
          "The capacity of the body to return to balance after stress. Research on neuroception shows that humans detect threat and safety automatically (Porges 2011), influencing emotion, attention, and behavior.",
      },
      {
        term: "Stress Response Cycle",
        definition:
          "A sequence of physiological reactions triggered by perceived threat. Chronic activation disrupts learning, connection, and self-regulation (McEwen 2012).",
      },
      {
        term: "Co-Regulation",
        definition:
          "The process where two nervous systems influence each other. In education, students regulate better when they experience calm, attuned adults (Siegel 2012).",
      }
    ],
    microLessons: [
      {
        title: "The body reacts before thinking.",
        body:
          "Neuroscience shows that emotional and behavioral reactions arise milliseconds before conscious interpretation (LeDoux 2015). When a student shouts, shuts down, or withdraws, their nervous system has already chosen a survival strategy—fight, flight, freeze, or fawn. This framework invites educators to read behavior with physiological insight, not moral judgment.",
      },
      {
        title: "Your nervous system shapes the room.",
        body:
          "Educators set a physiological tone. Students respond to adult cues more than spoken instructions (Porges 2011). A dysregulated adult often produces dysregulated students, not because of intent but because nervous systems mirror threat and calm in real time.",
      }
    ],
    examples: [
      {
        title: "Example: The loud room",
        body:
          "A teacher enters a classroom already stressed from the hallway. Their voice sharpens. Their posture tightens. Research shows that children sense these cues and react with heightened vigilance or avoidance (Van der Kolk 2014; Perry 2006). The teacher interprets the students’ behavior as defiance, though both are responding to the same dysregulated atmosphere.",
      }
    ],
    glossaryTerms: ["nervous system", "co-regulation", "neuroception", "fight-flight-freeze"],
    journalPrompts: [
      {
        id: "W2_J1",
        prompt:
          "Describe a recent moment in your classroom where the energy shifted. What happened in your body first? What happened in the students’ bodies?",
        analysisTags: ["defiance_biology", "repair_orientation"]
      },
      {
        id: "W2_J2",
        prompt:
          "Reflect on a situation where your calm helped a student settle. What does that tell you about co-regulation and the way you shape your classroom?",
        analysisTags: ["repair_orientation"]
      }
    ]
  },
  {
    id: "week3",
    weekNumber: 3,
    title: "Week 3 — Epigenetics and Historical Pressure",
    subtitle: "How experience, stress, and history influence gene expression and behavior.",
    description:
      "Epigenetics examines how lived experience and environmental conditions influence how genes activate or deactivate. These processes do not rewrite DNA but shape how the body interprets it (Meaney 2010). Research shows that trauma, chronic stress, and sustained discrimination alter patterns of gene expression across a lifetime and sometimes across generations (Yehuda et al. 2016; McGowan et al. 2009). For Black people and other historically oppressed groups, the body often carries the weight of historical pressure in biological and sociogenic forms.",
    keyDefinitions: [
      {
        term: "Epigenetics",
        definition:
          "The study of how environment and experience influence gene activity without altering DNA sequences. Stress, nurturance, nutrition, and exposure to trauma all leave epigenetic marks (Meaney 2010; Heard and Martienssen 2014).",
      },
      {
        term: "Historical Trauma",
        definition:
          "The cumulative emotional and psychological injury carried across generations as a result of massive group trauma (Brave Heart 2003). In epigenetic studies, historical trauma appears as biological and behavioral adaptations shaped by what a group has endured (Yehuda et al. 2016).",
      },
      {
        term: "Sociogenic Pressure",
        definition:
          "The impact of social meaning, racialization, and structural forces on identity, behavior, and well-being. This aligns with Wynter’s analysis of how society scripts who counts as fully human (Wynter 2003) and McKittrick’s work on the geographies of Black life (McKittrick 2011)."
      }
    ],
    microLessons: [
      {
        title: "Trauma writes in the body.",
        body:
          "Epigenetic studies show that trauma exposure alters the way stress-response genes function, influencing cortisol regulation, emotional reactivity, and memory formation (McGowan et al. 2009; Yehuda et al. 2016). These biological adjustments help people survive harsh conditions but can later create challenges with regulation, learning, and connection.",
      },
      {
        title: "History lives inside physiology.",
        body:
          "Black people in the United States carry the weight of enslavement, segregation, and racialized violence. Scholars show that historical trauma shapes health, stress sensitivity, and family narratives (Sotero 2006; Williams and Mohammed 2013). Epigenetic research suggests these pressures can imprint across generations, influencing how bodies respond to stress even when the individual has not directly experienced the original trauma (Yehuda et al. 2018)."
      },
      {
        title: "Schools often activate epigenetic stress patterns.",
        body:
          "Rigid discipline systems, labeling practices, and deficit ideologies activate stress-response pathways in students whose bodies are already carrying heightened vigilance from chronic stress or historical trauma (Perry 2006; Morris 2016). Understanding the epigenetic frame helps educators read behavior with care rather than punishment."
      }
    ],
    examples: [
      {
        title: "Example: The generational flinch",
        body:
          "A student who reacts strongly to sudden corrections may be responding through an inherited stress-response sensitivity. Research shows that children of traumatized parents often display elevated reactivity to threat signals (Yehuda et al. 2016), even when raised in stable environments. This is not defiance. It is physiology shaped by history."
      }
    ],
    glossaryTerms: [
      "epigenetics",
      "historical trauma",
      "gene expression",
      "sociogenic pressure"
    ],
    journalPrompts: [
      {
        id: "W3_J1",
        prompt:
          "Reflect on a student whose reactions seemed larger than the moment. How might epigenetic or historical pressure help you reinterpret that behavior?",
        analysisTags: ["epigenetic_literacy"]
      },
      {
        id: "W3_J2",
        prompt:
          "Think about your own stress patterns. How have family history, geography, or community shaped the ways your body responds under pressure?",
        analysisTags: ["epigenetic_literacy", "sociogenic_harm"]
      }
    ]
  },
  {
    id: "week4",
    weekNumber: 4,
    title: "Week 4 — Lineage, Memory, and Ancestral Neurogenesis",
    subtitle: "How ancestral memory lives in the body and shapes how we teach.",
    description:
      "Every educator carries a lineage. Our histories, struggles, triumphs, and cultural practices live within us in both biological and sociogenic ways. Black studies scholars argue that ancestry is not symbolic. It is lived, embodied, and materially present in our sense of self, our responses to stress, and our ways of perceiving the world (Hartman 2007; Gilroy 1993; Collins 2000). Epigenetic research suggests that memory and adaptation patterns can pass forward across generations, shaping how bodies respond to environment, connection, and harm (Yehuda et al. 2016; Suderman et al. 2014). When we talk about ancestral neurogenesis, we are naming the activation of ancestral memory through awareness, reflection, and embodied practice.",
    keyDefinitions: [
      {
        term: "Lineage",
        definition:
          "The ancestral, cultural, and historical pathways that shape identity. Lineage includes both biological inheritance and the sociogenic narratives transmitted through family, community, and place (Collins 2000; Hartman 2007)."
      },
      {
        term: "Ancestral Neurogenesis",
        definition:
          "The activation of ancestral memory through reflection, awareness, and embodied experience. This concept draws on epigenetic findings that environmental signals and relational practices shape neural pathways (Szyf 2009) and on Black intellectual traditions that describe ancestry as a living force in identity (Wynter 2003; Gilroy 1993)."
      },
      {
        term: "Cultural Memory",
        definition:
          "The collective remembrances and practices passed through generations that influence identity, belonging, and resilience (Assmann 2011)."
      }
    ],
    microLessons: [
      {
        title: "Your ancestors shape your instincts.",
        body:
          "Epigenetic research shows that patterns of stress regulation, vigilance, and resilience form through both lived experience and inherited biological adaptations (Yehuda et al. 2016; Suderman et al. 2014). Black scholars describe similar processes through the language of ancestral presence, memory, and embodied knowledge (Hartman 2007; Gilroy 1993). These frameworks converge on a simple truth: we carry our people with us."
      },
      {
        title: "Teaching activates lineage.",
        body:
          "Certain classroom moments awaken parts of our identity shaped by who raised us, who protected us, and who taught us how to survive. This aligns with research showing that memory and emotional responses activate neural pathways that reflect early relational experiences (Siegel 2012). In Black educational contexts, lineage often shapes our commitment to protection, advocacy, and dignity in ways not captured by traditional teacher preparation (Morris 2016)."
      },
      {
        title: "Students carry lineage into the room too.",
        body:
          "Children inherit not only genetic traits but also patterns of behavior, coping, and cultural meaning passed across generations. Family narratives, community stress, and historical trauma shape student responses long before they enter your classroom (Brave Heart 2003; Perry 2006). Seeing this clearly helps educators move from judgment to understanding."
      }
    ],
    examples: [
      {
        title: "Example: The protective stance",
        body:
          "A teacher feels a deep instinct to shield a targeted student during a disciplinary conflict. That instinct may arise from ancestral narratives of protection and resistance within their family history. Black educational researchers note that such impulses often reflect historical commitments to safeguarding Black children from institutional harm (hooks 1994; Morris 2016)."
      }
    ],
    glossaryTerms: [
      "lineage",
      "ancestral neurogenesis",
      "cultural memory",
      "embodiment"
    ],
    journalPrompts: [
      {
        id: "W4_J1",
        prompt:
          "Recall a moment this year when you felt guided by something older than your present self. What part of your lineage felt active in that moment?",
        analysisTags: ["lineage_awareness", "ancestral_neurogenesis"]
      },
      {
        id: "W4_J2",
        prompt:
          "Think about a time when you protected or advocated for a student. What ancestral memory or inherited value might have shaped that response?",
        analysisTags: ["ancestral_neurogenesis", "repair_orientation"]
      }
    ]
  },
  {
    id: "week5",
    title: "Week 5 — Sociogenic Entropy and the Production of Harm in Schools",
    subtitle: "How labels, structures, and racialized expectations destabilize learning and identity.",
    description:
      "Schools are not neutral. They carry the historical weight of racialization, stratification, and the social scripts that determine who is seen as capable, safe, intelligent, or disruptive. Wynter (2003) argues that society produces categories of the human that shape how people are read and treated. In schools, these categories become labels, expectations, and policies that often reproduce inequality. Sociogenic entropy names the slow degradation of identity and possibility caused by repeated exposure to harmful narratives and structures. It describes the erosion of potential when children are interpreted through deficit ideologies rather than through humanity and context (Ferguson 2000; Morris 2016).",
    weekNumber: 5,
    keyDefinitions: [
      {
        term: "Sociogenic Harm",
        definition:
          "The injury created when society assigns meaning, value, or deficit to a person through labels, narratives, and institutional practices. This idea aligns with Wynter’s analysis of the overrepresentation of certain categories of the human (2003) and with educational research on racialized discipline (Gregory et al. 2010)."
      },
      {
        term: "Sociogenic Entropy",
        definition:
          "The gradual erosion of a student’s sense of capability, identity, and possibility due to repeated negative social signals. This includes labeling practices, deficit language, biased discipline, and racialized expectations. Entropy increases when children experience cumulative micro-harms over time (Ferguson 2000; Morris 2016)."
      },
      {
        term: "Deficit Ideology",
        definition:
          "A belief system that interprets students’ challenges as personal or cultural failings rather than responses to structural inequity (Valencia 2010). Deficit ideology fuels sociogenic harm in both subtle and explicit ways."
      }
    ],
    microLessons: [
      {
        title: "Labels act as scripts.",
        body:
          "Research shows that labels such as 'below grade level,' 'behavior problem,' or 'unmotivated' shape how educators interact with students and how students see themselves (Ferguson 2000; Anyon 1981). Labels become scripts that guide classroom interactions long before a child speaks."
      },
      {
        title: "Schools activate racialized histories.",
        body:
          "Black children are disproportionately disciplined, surveilled, and pathologized in schools (Gregory et al. 2010; Morris 2016). These patterns reflect historical structures that criminalized Black behavior and policed Black existence. Sociogenic harm occurs when everyday school moments echo those historical patterns."
      },
      {
        title: "Entropy accumulates quietly.",
        body:
          "Sociogenic entropy builds slowly. Each lowered expectation, each misinterpretation of behavior, each punitive response adds friction to the child’s growth. Over time, this erosion shapes identity, confidence, and academic pathways (Moller et al. 2011). Naming entropy allows educators to notice where harm accumulates in small, everyday ways."
      }
    ],
    examples: [
      {
        title: "Example: The tracked child",
        body:
          "A teacher meets a new student and reviews their file. The record lists reading deficits and multiple discipline referrals. Before the child enters the room, the teacher already expects struggle. Research shows that educator expectations directly influence student performance and engagement (Rosenthal and Jacobson 1968). This is sociogenic scripting."
      }
    ],
    glossaryTerms: [
      "sociogenic harm",
      "sociogenic entropy",
      "deficit ideology",
      "racialized discipline"
    ],
    journalPrompts: [
      {
        id: "W5_J1",
        prompt:
          "Reflect on a moment when you realized a label shaped how you interpreted a student. What changed for you when you noticed it?",
        analysisTags: ["sociogenic_harm", "sociogenic_entropy"]
      },
      {
        id: "W5_J2",
        prompt:
          "Think about a time you lowered expectations for a student without realizing it. What influenced that shift—history, narrative, training, or environment?",
        analysisTags: ["sociogenic_harm"]
      }
    ]
  },
  {
    id: "week6",
    weekNumber: 6,
    title: "Week 6 — Classroom as a Site of Repair",
    subtitle: "How relational attunement, care, and consciousness interrupt harm and support healing.",
    description:
      "Trauma-informed neuroscience shows that positive relational experiences can reshape neural pathways, support regulation, and promote long-term healing (Perry 2006; Siegel 2012). Epigenetic research demonstrates that supportive environments and consistent nurturing experiences influence gene expression, often reversing the impacts of chronic stress (Meaney 2010; Hölzel et al. 2011). In education, classrooms become sites of either harm or repair, depending on whether educators approach students through deficit, bias, or regulated presence. When educators teach from awareness of history, lineage, and sociogenic pressure, they help students experience school as a place where their bodies and identities can rest and grow.",
    keyDefinitions: [
      {
        term: "Repair Orientation",
        definition:
          "A commitment to relational attunement, dignity, and healing within everyday classroom practice. This parallels trauma-informed approaches that emphasize connection before correction (Perry 2006) and aligns with restorative educational frameworks that center humanity and accountability (Morrison and Vaandering 2012)."
      },
      {
        term: "Neuroplasticity",
        definition:
          "The brain’s ability to reorganize neural pathways in response to experience. Positive relationships, mindfulness, and supportive environments strengthen regulatory circuits and improve emotional functioning (Hölzel et al. 2011; Siegel 2012)."
      },
      {
        term: "Epigenetic Flexibility",
        definition:
          "The capacity for gene expression patterns to shift in response to nurturing environments, safety, attunement, and reduced stress. Epigenetic flexibility is a biological expression of healing and potential (Meaney 2010; Szyf 2009)."
      }
    ],
    microLessons: [
      {
        title: "Repair is biological.",
        body:
          "Studies show that warm, predictable relationships reshape the brain’s stress-response systems (Perry 2006). When students experience consistency and care, cortisol regulation improves, emotional reactivity decreases, and learning capacity expands. Epigenetic research confirms that these supportive environments alter gene activity related to stress, attachment, and resilience (Meaney 2010; Szyf 2009)."
      },
      {
        title: "Repair is relational.",
        body:
          "Healing in classrooms emerges from presence, tone, and attunement. When educators slow down, soften their voice, and respond with curiosity, they help students move toward regulation. This mirrors findings from interpersonal neurobiology showing that attuned relationships strengthen integrative neural circuits (Siegel 2012)."
      },
      {
        title: "Repair is sociogenic.",
        body:
          "Students experience healing not only through biology but through restored meaning. When educators refuse deficit ideologies and affirm students’ brilliance, they disrupt sociogenic harm (Wynter 2003; Morris 2016). Restorative practice in education emphasizes belonging, accountability, and shared dignity as core components of healing (Morrison and Vaandering 2012)."
      },
      {
        title: "Repair is possible for educators too.",
        body:
          "Educators carrying historical pressure or chronic stress can also experience regulation and healing through awareness, reflection, and relational connection. Mindfulness research shows increases in gray matter density in regions related to learning, emotion regulation, and perspective-taking (Hölzel et al. 2011)."
      }
    ],
    examples: [
      {
        title: "Example: The soft start",
        body:
          "A teacher begins each class with a quiet check-in and gentle tone. Students settle. The room feels predictable and safe. Research on trauma-informed practice shows that consistent routines support regulation and reduce reactive behavior (Perry 2006). Over time, the class becomes a space where students experience calm they may not have elsewhere."
      }
    ],
    glossaryTerms: [
      "repair orientation",
      "neuroplasticity",
      "epigenetic flexibility",
      "trauma-informed practice"
    ],
    journalPrompts: [
      {
        id: "W6_J1",
        prompt:
          "Describe a moment when you created safety or calm for a student. How did your presence shift the room?",
        analysisTags: ["repair_orientation", "epigenetic_literacy", "lineage_awareness"]
      },
      {
        id: "W6_J2",
        prompt:
          "Reflect on how these six weeks have changed the way you see your students’ bodies, histories, and potential. What feels different in you?",
        analysisTags: [
          "epigenetic_literacy",
          "ancestral_neurogenesis",
          "sociogenic_entropy",
          "repair_orientation"
        ]
      }
    ]
  },
];
