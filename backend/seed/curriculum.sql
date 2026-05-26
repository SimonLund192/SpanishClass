-- Curriculum seed data
-- Unit 1: Greetings & Introductions (A1) — fully seeded with rich exercises
-- Units 2–10: title stubs only

-- ─────────────────────────────────────────────
-- UNIT 1: Greetings & Introductions
-- ─────────────────────────────────────────────

INSERT INTO lessons (id, unit_number, order_in_unit, title, type, content, estimated_minutes) VALUES
(
  'a0000001-0000-0000-0000-000000000001',
  1, 1,
  'Common Greetings',
  'vocabulary',
  '{
    "steps": [
      {
        "type": "intro",
        "text": "Spanish greetings change depending on the time of day. Let''s learn the most common ones — you''ll use these every single day."
      },
      {
        "type": "vocab",
        "items": [
          {"spanish": "Hola", "english": "Hello / Hi", "phonetic": "OH-lah", "formality": "informal"},
          {"spanish": "Buenos días", "english": "Good morning", "phonetic": "BWEH-nos DEE-as", "formality": "formal/informal"}
        ]
      },
      {
        "type": "exercise_listen",
        "audio_text": "Buenos días",
        "question": "What does this mean?",
        "options": ["Good morning", "Good evening", "Good afternoon", "Good night"],
        "correct": 0,
        "explanation": "Buenos días means ''Good morning'' and is used until around noon."
      },
      {
        "type": "exercise_type",
        "prompt": "Hello / Hi",
        "prompt_lang": "en",
        "answer": "Hola",
        "accepted_answers": ["¡Hola!", "hola"],
        "explanation": "Hola is the most universal Spanish greeting — informal and used any time of day."
      },
      {
        "type": "exercise",
        "question": "It''s 9am. Which greeting do you use?",
        "options": ["Buenas noches", "Buenos días", "Buenas tardes", "Adiós"],
        "correct": 1,
        "explanation": "Buenos días is used in the morning, roughly until noon."
      },
      {
        "type": "vocab",
        "items": [
          {"spanish": "Buenas tardes", "english": "Good afternoon", "phonetic": "BWEH-nas TAR-des", "formality": "formal/informal"},
          {"spanish": "Buenas noches", "english": "Good evening / Good night", "phonetic": "BWEH-nas NO-ches", "formality": "formal/informal"}
        ]
      },
      {
        "type": "exercise_listen",
        "audio_text": "Buenas noches",
        "question": "What does this mean?",
        "options": ["Good morning", "Good afternoon", "See you later", "Good evening / Good night"],
        "correct": 3,
        "explanation": "Buenas noches means ''Good evening'' or ''Good night'' — used from around 8–9pm onwards."
      },
      {
        "type": "exercise_type",
        "prompt": "Good afternoon",
        "prompt_lang": "en",
        "answer": "Buenas tardes",
        "accepted_answers": ["buenas tardes"],
        "explanation": "Buenas tardes is used from noon until around 8pm."
      },
      {
        "type": "exercise",
        "question": "It''s 3pm. Which greeting is correct?",
        "options": ["Buenos días", "Buenas noches", "Buenas tardes", "Hola a todos"],
        "correct": 2,
        "explanation": "Buenas tardes covers the afternoon hours, roughly noon to 8pm."
      },
      {
        "type": "cultural_note",
        "text": "In Latin America and Spain, it''s common to greet everyone in a room individually when you walk in — even strangers. Saying ''Hola a todos'' (Hello everyone) as you enter a small gathering is polite and warm."
      },
      {
        "type": "exercise_type",
        "prompt": "Good morning",
        "prompt_lang": "en",
        "answer": "Buenos días",
        "accepted_answers": ["Buenos dias", "buenos días", "buenos dias"],
        "explanation": "Buenos días — literally ''good days'' — is the standard morning greeting."
      },
      {
        "type": "exercise_listen",
        "audio_text": "Buenas tardes",
        "question": "What does this mean?",
        "options": ["Good night", "Good morning", "Good afternoon", "Hello"],
        "correct": 2,
        "explanation": "Buenas tardes — ''good afternoon'' — is used from noon to around 8pm."
      },
      {
        "type": "exercise",
        "question": "It''s 10pm. Which greeting fits?",
        "options": ["Buenos días", "Hola", "Buenas tardes", "Buenas noches"],
        "correct": 3,
        "explanation": "Buenas noches is used from around 8–9pm onwards, as both a greeting and farewell."
      },
      {
        "type": "exercise_type",
        "prompt": "Good evening / Good night",
        "prompt_lang": "en",
        "answer": "Buenas noches",
        "accepted_answers": ["buenas noches"],
        "explanation": "Buenas noches is used late in the evening both as a hello and a goodbye."
      },
      {
        "type": "exercise_listen",
        "audio_text": "Hola",
        "question": "You hear this. What''s the most natural response?",
        "options": ["Adiós", "Hola! / Buenos días", "Gracias", "Por favor"],
        "correct": 1,
        "explanation": "Hola is a greeting, so you respond with a greeting in return."
      }
    ]
  }',
  20
),
(
  'a0000001-0000-0000-0000-000000000002',
  1, 2,
  'Introducing Yourself',
  'vocabulary',
  '{
    "steps": [
      {
        "type": "intro",
        "text": "Now that you can greet someone, let''s learn how to introduce yourself. These phrases are essential for any first conversation."
      },
      {
        "type": "vocab",
        "items": [
          {"spanish": "Me llamo...", "english": "My name is...", "phonetic": "meh YAH-moh", "formality": "informal"},
          {"spanish": "Soy...", "english": "I am...", "phonetic": "soy", "formality": "informal"},
          {"spanish": "Mucho gusto", "english": "Nice to meet you", "phonetic": "MOO-cho GOOS-toh", "formality": "formal/informal"}
        ]
      },
      {
        "type": "exercise_listen",
        "audio_text": "Me llamo Carlos",
        "question": "What does this mean?",
        "options": ["Nice to meet you", "My name is Carlos", "I am Carlos", "How are you?"],
        "correct": 1,
        "explanation": "Me llamo literally means ''I call myself'' — it''s the most natural way to give your name."
      },
      {
        "type": "exercise_type",
        "prompt": "Nice to meet you",
        "prompt_lang": "en",
        "answer": "Mucho gusto",
        "accepted_answers": ["mucho gusto"],
        "explanation": "Mucho gusto — literally ''much pleasure'' — is the standard way to say nice to meet you."
      },
      {
        "type": "exercise",
        "question": "How do you say ''My name is...'' in Spanish?",
        "options": ["Mucho gusto", "Me llamo...", "Soy de...", "¿Cómo estás?"],
        "correct": 1,
        "explanation": "Me llamo is the most common way to introduce your name in Spanish."
      },
      {
        "type": "vocab",
        "items": [
          {"spanish": "¿Cómo te llamas?", "english": "What''s your name? (informal)", "phonetic": "KOH-moh teh YAH-mas", "formality": "informal"},
          {"spanish": "¿Cómo se llama usted?", "english": "What''s your name? (formal)", "phonetic": "KOH-moh seh YAH-mah oos-TED", "formality": "formal"}
        ]
      },
      {
        "type": "exercise_listen",
        "audio_text": "¿Cómo te llamas?",
        "question": "What is this person asking?",
        "options": ["How are you?", "Where are you from?", "What''s your name?", "Nice to meet you"],
        "correct": 2,
        "explanation": "¿Cómo te llamas? — ''What do you call yourself?'' — is the informal way to ask someone''s name."
      },
      {
        "type": "exercise_type",
        "prompt": "What''s your name? (informal)",
        "prompt_lang": "en",
        "answer": "¿Cómo te llamas?",
        "accepted_answers": ["¿Como te llamas?", "Como te llamas", "¿cómo te llamas?"],
        "explanation": "Use te llamas with friends, classmates, and people your age or younger."
      },
      {
        "type": "exercise",
        "question": "You meet your friend''s grandmother for the first time. How do you ask her name?",
        "options": ["¿Cómo te llamas?", "¿Cómo se llama usted?", "Me llamo...", "Mucho gusto"],
        "correct": 1,
        "explanation": "Use the formal usted form with people you don''t know well, especially elders."
      },
      {
        "type": "cultural_note",
        "text": "Spanish has two ways to say ''you'': tú (informal, use with friends and peers) and usted (formal, use with strangers, elders, and professionals). When in doubt, use usted — it''s always respectful."
      },
      {
        "type": "exercise_type",
        "prompt": "My name is...",
        "prompt_lang": "en",
        "answer": "Me llamo",
        "accepted_answers": ["Me llamo...", "me llamo"],
        "explanation": "Me llamo is followed by your name: ''Me llamo Sofía.''"
      },
      {
        "type": "exercise_listen",
        "audio_text": "Mucho gusto",
        "question": "When do you say this?",
        "options": ["When saying goodbye", "When meeting someone new", "When asking for directions", "When ordering food"],
        "correct": 1,
        "explanation": "Mucho gusto is said when you first meet someone — it''s the equivalent of ''pleased to meet you.''"
      },
      {
        "type": "exercise",
        "question": "Someone says ''Me llamo Ana.'' What are they doing?",
        "options": ["Asking your name", "Saying goodbye", "Introducing themselves", "Asking how you are"],
        "correct": 2,
        "explanation": "Me llamo = ''My name is'' — they are introducing themselves."
      },
      {
        "type": "exercise_type",
        "prompt": "What''s your name? (formal)",
        "prompt_lang": "en",
        "answer": "¿Cómo se llama usted?",
        "accepted_answers": ["¿Como se llama usted?", "Como se llama usted", "¿cómo se llama usted?"],
        "explanation": "The formal version uses ''se llama'' and ''usted'' instead of ''te llamas''."
      },
      {
        "type": "exercise_listen",
        "audio_text": "Soy estudiante",
        "question": "What does this mean?",
        "options": ["My name is Student", "Nice to meet you", "I am a student", "Where are you from?"],
        "correct": 2,
        "explanation": "Soy = ''I am'' — a simple way to describe yourself."
      }
    ]
  }',
  20
),
(
  'a0000001-0000-0000-0000-000000000003',
  1, 3,
  'Asking How Someone Is',
  'vocabulary',
  '{
    "steps": [
      {
        "type": "intro",
        "text": "After introducing yourself, the natural next step is asking how someone is doing. Here are the most common phrases."
      },
      {
        "type": "vocab",
        "items": [
          {"spanish": "¿Cómo estás?", "english": "How are you? (informal)", "phonetic": "KOH-moh es-TAS", "formality": "informal"},
          {"spanish": "¿Cómo está usted?", "english": "How are you? (formal)", "phonetic": "KOH-moh es-TAH oos-TED", "formality": "formal"},
          {"spanish": "¿Qué tal?", "english": "How''s it going?", "phonetic": "keh tal", "formality": "informal"}
        ]
      },
      {
        "type": "exercise_listen",
        "audio_text": "¿Cómo estás?",
        "question": "What is the person asking?",
        "options": ["What''s your name?", "How are you?", "Where are you from?", "How old are you?"],
        "correct": 1,
        "explanation": "¿Cómo estás? is the informal ''How are you?'' — used with friends and peers."
      },
      {
        "type": "exercise_type",
        "prompt": "How''s it going?",
        "prompt_lang": "en",
        "answer": "¿Qué tal?",
        "accepted_answers": ["¿Que tal?", "Que tal", "¿qué tal?"],
        "explanation": "¿Qué tal? is a casual, versatile greeting used throughout the Spanish-speaking world."
      },
      {
        "type": "exercise",
        "question": "You''re talking to your doctor. Which form do you use?",
        "options": ["¿Qué tal?", "¿Cómo estás?", "¿Cómo está usted?", "¿Cómo te llamas?"],
        "correct": 2,
        "explanation": "Use the formal usted form with professionals and people you don''t know well."
      },
      {
        "type": "vocab",
        "items": [
          {"spanish": "Bien, gracias", "english": "Fine, thank you", "phonetic": "byehn GRAH-syahs", "formality": "informal"},
          {"spanish": "Muy bien", "english": "Very well", "phonetic": "mwee byehn", "formality": "informal"},
          {"spanish": "Más o menos", "english": "So-so / More or less", "phonetic": "mas oh MEH-nos", "formality": "informal"}
        ]
      },
      {
        "type": "exercise_listen",
        "audio_text": "Muy bien, gracias",
        "question": "What does this mean?",
        "options": ["Not so good", "So-so", "Very well, thank you", "Fine, see you later"],
        "correct": 2,
        "explanation": "Muy bien, gracias — ''Very well, thank you'' — is a positive response to ''How are you?''"
      },
      {
        "type": "exercise_type",
        "prompt": "So-so / More or less",
        "prompt_lang": "en",
        "answer": "Más o menos",
        "accepted_answers": ["Mas o menos", "más o menos", "mas o menos"],
        "explanation": "Más o menos literally means ''more or less'' — it''s the honest middle-ground answer."
      },
      {
        "type": "exercise",
        "question": "Someone asks ''¿Cómo estás?'' You''re doing great. What do you say?",
        "options": ["Más o menos", "Mucho gusto", "Muy bien, gracias", "Buenas noches"],
        "correct": 2,
        "explanation": "Muy bien, gracias — ''Very well, thank you'' — is the ideal response when you''re doing great."
      },
      {
        "type": "cultural_note",
        "text": "¿Qué tal? is very common in casual conversation, especially in Spain. In Latin America, ¿Cómo estás? tends to be more universal. Both are perfectly fine to use anywhere."
      },
      {
        "type": "exercise_type",
        "prompt": "How are you? (informal)",
        "prompt_lang": "en",
        "answer": "¿Cómo estás?",
        "accepted_answers": ["¿Como estas?", "¿Cómo estas?", "Como estas"],
        "explanation": "¿Cómo estás? — use with friends and people you know well."
      },
      {
        "type": "exercise_listen",
        "audio_text": "Más o menos",
        "question": "How is this person doing?",
        "options": ["Very well", "Terrible", "So-so", "Fine, thank you"],
        "correct": 2,
        "explanation": "Más o menos = ''more or less'' — neither great nor bad."
      },
      {
        "type": "exercise",
        "question": "Which phrase means ''Fine, thank you''?",
        "options": ["Mucho gusto", "Más o menos", "Bien, gracias", "¿Qué tal?"],
        "correct": 2,
        "explanation": "Bien, gracias — a polite, standard response to ''How are you?''"
      },
      {
        "type": "exercise_type",
        "prompt": "Fine, thank you",
        "prompt_lang": "en",
        "answer": "Bien, gracias",
        "accepted_answers": ["bien, gracias", "Bien gracias"],
        "explanation": "Bien, gracias is the classic response — short, polite, and universally understood."
      },
      {
        "type": "exercise_listen",
        "audio_text": "¿Qué tal?",
        "question": "What is this person asking?",
        "options": ["What''s your name?", "How''s it going?", "Where are you from?", "Nice to meet you"],
        "correct": 1,
        "explanation": "¿Qué tal? is a casual ''How''s it going?'' — very common in everyday conversation."
      }
    ]
  }',
  20
),
(
  'a0000001-0000-0000-0000-000000000004',
  1, 4,
  'Saying Goodbye',
  'vocabulary',
  '{
    "steps": [
      {
        "type": "intro",
        "text": "Every conversation ends — let''s make sure you can close one gracefully in Spanish. There are many farewell phrases depending on how soon you''ll see the person again."
      },
      {
        "type": "vocab",
        "items": [
          {"spanish": "Adiós", "english": "Goodbye", "phonetic": "ah-DYOS", "formality": "formal/informal"},
          {"spanish": "Hasta luego", "english": "See you later", "phonetic": "AS-tah LWEH-go", "formality": "informal"},
          {"spanish": "Hasta mañana", "english": "See you tomorrow", "phonetic": "AS-tah mah-NYAH-nah", "formality": "informal"}
        ]
      },
      {
        "type": "exercise_listen",
        "audio_text": "Hasta luego",
        "question": "What does this mean?",
        "options": ["Goodbye forever", "See you later", "See you tomorrow", "Take care"],
        "correct": 1,
        "explanation": "Hasta luego literally means ''until later'' — used when you''ll see the person again sometime."
      },
      {
        "type": "exercise_type",
        "prompt": "Goodbye",
        "prompt_lang": "en",
        "answer": "Adiós",
        "accepted_answers": ["Adios", "adiós", "adios"],
        "explanation": "Adiós is the most definitive farewell — used when you won''t see someone for a while."
      },
      {
        "type": "exercise",
        "question": "You''re leaving and will see the person tomorrow. What do you say?",
        "options": ["Adiós", "Hasta luego", "Hasta mañana", "Mucho gusto"],
        "correct": 2,
        "explanation": "Hasta mañana — ''until tomorrow'' — is perfect when you know you''ll see them the next day."
      },
      {
        "type": "vocab",
        "items": [
          {"spanish": "Hasta pronto", "english": "See you soon", "phonetic": "AS-tah PRON-toh", "formality": "informal"},
          {"spanish": "Nos vemos", "english": "See you / We''ll see each other", "phonetic": "nos VEH-mos", "formality": "informal"},
          {"spanish": "Cuídate", "english": "Take care", "phonetic": "KWEE-dah-teh", "formality": "informal"}
        ]
      },
      {
        "type": "exercise_listen",
        "audio_text": "Cuídate",
        "question": "What does this mean?",
        "options": ["See you soon", "Goodbye", "Take care", "See you tomorrow"],
        "correct": 2,
        "explanation": "Cuídate means ''take care of yourself'' — a warm and affectionate farewell."
      },
      {
        "type": "exercise_type",
        "prompt": "See you soon",
        "prompt_lang": "en",
        "answer": "Hasta pronto",
        "accepted_answers": ["hasta pronto"],
        "explanation": "Hasta pronto — ''until soon'' — used when you expect to see them again in the near future."
      },
      {
        "type": "exercise",
        "question": "Which phrase means ''We''ll see each other''?",
        "options": ["Hasta luego", "Cuídate", "Nos vemos", "Hasta pronto"],
        "correct": 2,
        "explanation": "Nos vemos is very casual and friendly — like saying ''see ya!'' in English."
      },
      {
        "type": "cultural_note",
        "text": "In many Spanish-speaking countries, saying goodbye takes longer than in English! It''s common to say ''bueno, me voy'' (okay, I''m going) several times before actually leaving. Rushing a goodbye can seem rude."
      },
      {
        "type": "exercise_type",
        "prompt": "See you tomorrow",
        "prompt_lang": "en",
        "answer": "Hasta mañana",
        "accepted_answers": ["hasta mañana", "Hasta manana", "hasta manana"],
        "explanation": "Mañana means tomorrow — so hasta mañana is literally ''until tomorrow.''"
      },
      {
        "type": "exercise_listen",
        "audio_text": "Nos vemos",
        "question": "What does this mean?",
        "options": ["Take care", "Goodbye", "See you later today", "We''ll see each other"],
        "correct": 3,
        "explanation": "Nos vemos is a casual ''see ya'' — very common among friends."
      },
      {
        "type": "exercise",
        "question": "Your friend is going on a long trip. Which is the most fitting farewell?",
        "options": ["Hasta mañana", "Nos vemos", "Hasta pronto", "Cuídate"],
        "correct": 3,
        "explanation": "Cuídate — ''take care'' — is warm and caring, perfect when someone is heading off on a journey."
      },
      {
        "type": "exercise_type",
        "prompt": "Take care",
        "prompt_lang": "en",
        "answer": "Cuídate",
        "accepted_answers": ["Cuidate", "cuídate", "cuidate"],
        "explanation": "Cuídate is from the verb cuidar — to take care. Adding ''te'' makes it reflexive: ''take care of yourself.''"
      },
      {
        "type": "exercise_listen",
        "audio_text": "Hasta mañana",
        "question": "When would you say this?",
        "options": ["When you''ll see them in an hour", "When you''ll see them tomorrow", "When you''ll never see them again", "When meeting someone new"],
        "correct": 1,
        "explanation": "Hasta mañana = ''until tomorrow'' — used specifically when you expect to see the person the next day."
      }
    ]
  }',
  20
),
(
  'a0000001-0000-0000-0000-000000000005',
  1, 5,
  'Greetings in Context',
  'exercise',
  '{
    "steps": [
      {
        "type": "intro",
        "text": "Time to put it all together! This lesson reviews everything from Unit 1 — greetings, introductions, asking how someone is, and saying goodbye. No new vocabulary, just practice."
      },
      {
        "type": "exercise",
        "question": "Juan says ''¡Buenos días! ¿Cómo estás?'' What do you reply?",
        "options": ["Adiós, Juan", "Muy bien, gracias. ¿Y tú?", "Me llamo Sofía", "Hasta mañana"],
        "correct": 1,
        "explanation": "Reply to ''How are you?'' with your own status, then ask theirs — ''Very well, thanks. And you?''"
      },
      {
        "type": "exercise_type",
        "prompt": "Good afternoon",
        "prompt_lang": "en",
        "answer": "Buenas tardes",
        "accepted_answers": ["buenas tardes"],
        "explanation": "Buenas tardes — used from noon to around 8pm."
      },
      {
        "type": "exercise_listen",
        "audio_text": "Mucho gusto",
        "question": "When do you say this?",
        "options": ["When leaving", "When meeting someone for the first time", "When asking the time", "When ordering food"],
        "correct": 1,
        "explanation": "Mucho gusto = ''nice to meet you'' — said when introduced to someone new."
      },
      {
        "type": "exercise_type",
        "prompt": "See you later",
        "prompt_lang": "en",
        "answer": "Hasta luego",
        "accepted_answers": ["hasta luego"],
        "explanation": "Hasta luego — ''until later'' — a common, casual goodbye."
      },
      {
        "type": "exercise",
        "question": "You meet your professor for the first time. How do you ask their name?",
        "options": ["¿Cómo te llamas?", "¿Qué tal?", "¿Cómo se llama usted?", "¿Cómo estás?"],
        "correct": 2,
        "explanation": "Use the formal usted form with professors and authority figures."
      },
      {
        "type": "exercise_listen",
        "audio_text": "Hasta pronto",
        "question": "What does this mean?",
        "options": ["Goodbye forever", "See you soon", "See you tomorrow", "Take care"],
        "correct": 1,
        "explanation": "Hasta pronto = ''until soon'' — implies you expect to see them again shortly."
      },
      {
        "type": "exercise_type",
        "prompt": "How are you? (informal)",
        "prompt_lang": "en",
        "answer": "¿Cómo estás?",
        "accepted_answers": ["¿Como estas?", "Como estas", "¿Cómo estas?"],
        "explanation": "¿Cómo estás? — informal ''how are you?'' — use with people you know."
      },
      {
        "type": "exercise",
        "question": "It''s 8pm. You''re entering a restaurant. What do you say to the staff?",
        "options": ["Buenos días", "Buenas tardes", "Buenas noches", "Hasta luego"],
        "correct": 2,
        "explanation": "From around 8–9pm, buenas noches is the appropriate greeting."
      },
      {
        "type": "exercise_type",
        "prompt": "My name is...",
        "prompt_lang": "en",
        "answer": "Me llamo",
        "accepted_answers": ["Me llamo...", "me llamo"],
        "explanation": "Me llamo is the standard way to introduce your name in Spanish."
      },
      {
        "type": "exercise_listen",
        "audio_text": "Bien, gracias. ¿Y tú?",
        "question": "What is this person saying?",
        "options": ["Nice to meet you", "Fine, thanks. And you?", "See you later", "Good morning"],
        "correct": 1,
        "explanation": "Bien, gracias. ¿Y tú? = ''Fine, thanks. And you?'' — the ideal response to ¿Cómo estás?"
      },
      {
        "type": "exercise",
        "question": "Which phrase is NOT a farewell?",
        "options": ["Adiós", "Hasta luego", "Mucho gusto", "Cuídate"],
        "correct": 2,
        "explanation": "Mucho gusto means ''nice to meet you'' — it''s used when meeting someone, not when leaving."
      },
      {
        "type": "exercise_type",
        "prompt": "So-so / More or less",
        "prompt_lang": "en",
        "answer": "Más o menos",
        "accepted_answers": ["Mas o menos", "mas o menos"],
        "explanation": "Más o menos — the honest middle-ground when you''re neither great nor bad."
      },
      {
        "type": "exercise_listen",
        "audio_text": "¿Cómo se llama usted?",
        "question": "What is this person asking?",
        "options": ["How are you? (formal)", "What''s your name? (formal)", "Where are you from?", "Nice to meet you"],
        "correct": 1,
        "explanation": "¿Cómo se llama usted? — the formal way to ask someone''s name."
      },
      {
        "type": "exercise_type",
        "prompt": "Take care",
        "prompt_lang": "en",
        "answer": "Cuídate",
        "accepted_answers": ["Cuidate", "cuidate", "cuídate"],
        "explanation": "Cuídate — a warm farewell meaning ''take care of yourself.''"
      },
      {
        "type": "exercise",
        "question": "Complete the mini-dialogue: ''¿Cómo estás?'' → ''_____, gracias. ¿Y tú?''",
        "options": ["Mucho gusto", "Adiós", "Bien", "Hola"],
        "correct": 2,
        "explanation": "Bien, gracias. ¿Y tú? = ''Fine, thanks. And you?'' — the classic polite exchange."
      }
    ]
  }',
  20
)
ON CONFLICT (id) DO UPDATE SET
  content = EXCLUDED.content,
  estimated_minutes = EXCLUDED.estimated_minutes;

-- ─────────────────────────────────────────────
-- VOCABULARY for Unit 1 lessons
-- ─────────────────────────────────────────────

INSERT INTO vocabulary (lesson_id, spanish, english, phonetic, part_of_speech, example_sentence_es, example_sentence_en) VALUES
-- Lesson 1: Common Greetings
('a0000001-0000-0000-0000-000000000001', 'Hola', 'Hello / Hi', 'OH-lah', 'interjection', '¡Hola! ¿Cómo estás?', 'Hello! How are you?'),
('a0000001-0000-0000-0000-000000000001', 'Buenos días', 'Good morning', 'BWEH-nos DEE-as', 'phrase', 'Buenos días, señora García.', 'Good morning, Mrs. García.'),
('a0000001-0000-0000-0000-000000000001', 'Buenas tardes', 'Good afternoon', 'BWEH-nas TAR-des', 'phrase', 'Buenas tardes, ¿en qué puedo ayudarle?', 'Good afternoon, how can I help you?'),
('a0000001-0000-0000-0000-000000000001', 'Buenas noches', 'Good evening / Good night', 'BWEH-nas NO-ches', 'phrase', 'Buenas noches, que duermas bien.', 'Good night, sleep well.'),
-- Lesson 2: Introducing Yourself
('a0000001-0000-0000-0000-000000000002', 'Me llamo', 'My name is', 'meh YAH-moh', 'phrase', 'Me llamo Carlos. ¿Y tú?', 'My name is Carlos. And you?'),
('a0000001-0000-0000-0000-000000000002', 'Mucho gusto', 'Nice to meet you', 'MOO-cho GOOS-toh', 'phrase', 'Mucho gusto en conocerte.', 'Nice to meet you.'),
('a0000001-0000-0000-0000-000000000002', 'Soy', 'I am', 'soy', 'verb', 'Soy estudiante de español.', 'I am a Spanish student.'),
('a0000001-0000-0000-0000-000000000002', '¿Cómo te llamas?', 'What''s your name? (informal)', 'KOH-moh teh YAH-mas', 'phrase', '¡Hola! ¿Cómo te llamas?', 'Hi! What''s your name?'),
('a0000001-0000-0000-0000-000000000002', '¿Cómo se llama usted?', 'What''s your name? (formal)', 'KOH-moh seh YAH-mah oos-TED', 'phrase', 'Disculpe, ¿cómo se llama usted?', 'Excuse me, what is your name?'),
-- Lesson 3: Asking How Someone Is
('a0000001-0000-0000-0000-000000000003', '¿Cómo estás?', 'How are you? (informal)', 'KOH-moh es-TAS', 'phrase', '¡Hola! ¿Cómo estás hoy?', 'Hi! How are you today?'),
('a0000001-0000-0000-0000-000000000003', '¿Qué tal?', 'How''s it going?', 'keh tal', 'phrase', '¡Hola! ¿Qué tal?', 'Hey! How''s it going?'),
('a0000001-0000-0000-0000-000000000003', 'Bien, gracias', 'Fine, thank you', 'byehn GRAH-syahs', 'phrase', 'Bien, gracias. ¿Y usted?', 'Fine, thank you. And you?'),
('a0000001-0000-0000-0000-000000000003', 'Muy bien', 'Very well', 'mwee byehn', 'phrase', 'Muy bien, es un día precioso.', 'Very well, it''s a beautiful day.'),
('a0000001-0000-0000-0000-000000000003', 'Más o menos', 'So-so', 'mas oh MEH-nos', 'phrase', 'Más o menos, tengo mucho trabajo.', 'So-so, I have a lot of work.'),
-- Lesson 4: Saying Goodbye
('a0000001-0000-0000-0000-000000000004', 'Adiós', 'Goodbye', 'ah-DYOS', 'interjection', 'Adiós, hasta la próxima.', 'Goodbye, until next time.'),
('a0000001-0000-0000-0000-000000000004', 'Hasta luego', 'See you later', 'AS-tah LWEH-go', 'phrase', 'Hasta luego, que te vaya bien.', 'See you later, take care.'),
('a0000001-0000-0000-0000-000000000004', 'Hasta mañana', 'See you tomorrow', 'AS-tah mah-NYAH-nah', 'phrase', 'Hasta mañana, descansa bien.', 'See you tomorrow, rest well.'),
('a0000001-0000-0000-0000-000000000004', 'Hasta pronto', 'See you soon', 'AS-tah PRON-toh', 'phrase', 'Hasta pronto, te llamo esta semana.', 'See you soon, I''ll call you this week.'),
('a0000001-0000-0000-0000-000000000004', 'Nos vemos', 'See you / We''ll see each other', 'nos VEH-mos', 'phrase', 'Nos vemos mañana en clase.', 'See you tomorrow in class.'),
('a0000001-0000-0000-0000-000000000004', 'Cuídate', 'Take care', 'KWEE-dah-teh', 'phrase', 'Cuídate mucho en el viaje.', 'Take good care of yourself on the trip.')
ON CONFLICT DO NOTHING;

-- ─────────────────────────────────────────────
-- UNITS 2–10: Title stubs
-- ─────────────────────────────────────────────

INSERT INTO lessons (unit_number, order_in_unit, title, type, content, estimated_minutes) VALUES
(2, 1, 'Numbers 1–20', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(2, 2, 'Numbers 21–100', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(2, 3, 'Telling the Time', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(3, 1, 'Family Members', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(3, 2, 'Describing People', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(4, 1, 'Food & Drink Vocabulary', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(4, 2, 'Ordering at a Restaurant', 'exercise', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(5, 1, 'Common Verbs', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(5, 2, 'Present Tense -AR Verbs', 'grammar', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(5, 3, 'Present Tense -ER/-IR Verbs', 'grammar', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(6, 1, 'Directions & Places', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(6, 2, 'Asking for Directions', 'exercise', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(7, 1, 'Shopping Vocabulary', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(7, 2, 'Prices & Bargaining', 'exercise', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(8, 1, 'Jobs & Professions', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(8, 2, 'Hobbies & Interests', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(9, 1, 'Body Parts & Health', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(9, 2, 'Emotions & Feelings', 'vocabulary', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(10, 1, 'Opinions & Preferences', 'grammar', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15),
(10, 2, 'Talking About Current Events', 'exercise', '{"steps":[{"type":"intro","text":"Coming soon"}]}', 15)
ON CONFLICT DO NOTHING;
