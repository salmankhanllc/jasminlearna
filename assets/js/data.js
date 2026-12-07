/* ============================================================
   JasminLearna — embedded fallback content.
   This is an exact copy of the seed content in supabase/seed.sql.
   It is used ONLY so the public site renders before the Supabase
   project is connected (see README.md). Once Supabase is
   configured in config.js, all content is read live from the
   database and this file is ignored by the data layer.
   The five lessons below are SAMPLE lessons, clearly badged.
   ============================================================ */
window.JL_FALLBACK = {
  categories: [
    { name: "English for Beginners", slug: "english-for-beginners", description: "Start here: the alphabet, basic words, simple sentences and everyday English for new learners.", sort_order: 1 },
    { name: "Grammar", slug: "grammar", description: "Clear, step-by-step grammar lessons — tenses, sentence structure and the rules that matter most.", sort_order: 2 },
    { name: "Vocabulary", slug: "vocabulary", description: "Learn new words in context, remember them, and use them naturally in your own sentences.", sort_order: 3 },
    { name: "Speaking & Conversation", slug: "speaking-conversation", description: "Build speaking confidence with practical conversation patterns for daily life.", sort_order: 4 },
    { name: "Pronunciation", slug: "pronunciation", description: "The sounds of English, word stress and clear speech — be understood the first time.", sort_order: 5 },
    { name: "Listening", slug: "listening", description: "Train your ear for real English: accents, speed and everyday listening skills.", sort_order: 6 },
    { name: "Reading", slug: "reading", description: "Read English with understanding — strategies, practice texts and comprehension skills.", sort_order: 7 },
    { name: "Writing", slug: "writing", description: "From correct sentences to organised paragraphs and essays, write English with clarity.", sort_order: 8 },
    { name: "IELTS & Exam English", slug: "ielts-exam-english", description: "Honest, practical preparation for IELTS and other English exams — skills, not shortcuts.", sort_order: 9 },
    { name: "English for Work", slug: "english-for-work", description: "Professional English for interviews, emails, meetings and the workplace.", sort_order: 10 }
  ],
  lessons: [
    {
      title: "Present Simple vs Present Continuous",
      slug: "present-simple-vs-present-continuous",
      excerpt: "Two of the most common English tenses, explained side by side — when to use each one, how to form them, and the mistakes learners make most often.",
      category_slug: "grammar",
      status: "published",
      is_featured: true,
      is_sample: true,
      author_name: "Jasmin",
      published_at: "2026-11-20",
      updated_at: "2026-11-20",
      reading_time: 6,
      seo_title: "Present Simple vs Present Continuous — JasminLearna",
      seo_description: "Learn the difference between the present simple and present continuous tenses with clear rules, examples and common mistakes to avoid.",
      content: `
<h2>Why these two tenses cause confusion</h2>
<p>The present simple and the present continuous both talk about the present, so learners often ask: which one should I use? The answer depends on one question — is the action a regular fact, or is it happening around now? Once you see that difference clearly, choosing between them becomes much easier.</p>
<h2>The present simple: facts and routines</h2>
<p>Use the present simple for things that are generally true, and for habits and routines.</p>
<ul>
<li>She <strong>teaches</strong> English at a school in Lahore.</li>
<li>The sun <strong>rises</strong> in the east.</li>
<li>We <strong>study</strong> grammar every Friday.</li>
</ul>
<p>Form it with the base verb. For <em>he, she</em> and <em>it</em>, add <strong>-s</strong>: <em>he works, she reads, it rains</em>. This small -s is the mistake learners forget most often, so check for it every time.</p>
<h2>The present continuous: happening now</h2>
<p>Use the present continuous for actions happening at or around the moment of speaking, and for temporary situations.</p>
<ul>
<li>Please be quiet — the baby <strong>is sleeping</strong>.</li>
<li>I <strong>am reading</strong> a very interesting book this week.</li>
<li>They <strong>are preparing</strong> for their exam these days.</li>
</ul>
<p>Form it with <strong>am / is / are + verb-ing</strong>. Notice the second and third examples: the action is not happening at this exact second, but it is temporary and in progress around now. That is why the continuous is correct.</p>
<h2>Side by side</h2>
<table>
<tr><th>Present simple</th><th>Present continuous</th></tr>
<tr><td>He works in a bank. (his job — a fact)</td><td>He is working late today. (temporary — today only)</td></tr>
<tr><td>It rains a lot in July. (a general truth)</td><td>Look outside — it is raining. (happening now)</td></tr>
<tr><td>She speaks Urdu at home. (a habit)</td><td>She is speaking English right now. (at this moment)</td></tr>
</table>
<h2>Common mistakes to avoid</h2>
<blockquote>Do not use the continuous for permanent facts: say "I live in Karachi", not "I am living in Karachi" — unless you mean it is temporary.</blockquote>
<ul>
<li><strong>Wrong:</strong> She is teach English. <strong>Right:</strong> She teaches English.</li>
<li><strong>Wrong:</strong> I am knowing the answer. <strong>Right:</strong> I know the answer. (Verbs like <em>know, like, want, believe</em> are states, not actions, so they usually stay in the simple form.)</li>
<li><strong>Wrong:</strong> He don't like tea. <strong>Right:</strong> He doesn't like tea.</li>
</ul>
<h2>A quick practice</h2>
<p>Choose the correct form: 1) Every morning, Ahmed ___ (drink) tea before work. 2) Shh! The teacher ___ (talk). 3) My sister ___ (live) in Dubai, but this month she ___ (stay) with us. Answers: 1) drinks 2) is talking 3) lives, is staying. If you can explain <em>why</em> each answer is correct, you have understood this lesson.</p>`
    },
    {
      title: "Introducing Yourself with Confidence",
      slug: "introducing-yourself-with-confidence",
      excerpt: "A simple, polite structure for introducing yourself in English — in class, at work, or when meeting someone new — with examples you can adapt.",
      category_slug: "speaking-conversation",
      status: "published",
      is_featured: false,
      is_sample: true,
      author_name: "Jasmin",
      published_at: "2026-11-24",
      updated_at: "2026-11-24",
      reading_time: 5,
      seo_title: "Introducing Yourself with Confidence — JasminLearna",
      seo_description: "Learn a clear structure for introducing yourself in English, with natural examples for class, work and everyday meetings.",
      content: `
<h2>Why a good introduction matters</h2>
<p>The first thirty seconds of a conversation shape how people listen to you. Many learners know enough English to introduce themselves, but they hesitate because they have never practised a clear structure. This lesson gives you one. Learn it, adapt it, and you will never freeze at "Tell me about yourself" again.</p>
<h2>The four-part structure</h2>
<p>A confident introduction has four small parts, in this order:</p>
<ol>
<li><strong>Greeting and name:</strong> "Hello, my name is Ayesha."</li>
<li><strong>Where you are from / where you live:</strong> "I am from Multan, and I live there with my family."</li>
<li><strong>What you do:</strong> "I am a student at the university." / "I work as a nurse."</li>
<li><strong>One personal detail:</strong> "In my free time, I enjoy reading and learning languages."</li>
</ol>
<h2>A complete example</h2>
<blockquote>"Good morning. My name is Bilal Ahmed. I am from Faisalabad, and I currently live in Lahore. I work as a primary school teacher, and I have been teaching for three years. I am learning English because I want to study abroad. In my free time, I play cricket and read history books. It is nice to meet you."</blockquote>
<p>Notice how each sentence does one job. Short, clear sentences sound more confident than long, complicated ones.</p>
<h2>Useful phrases for each situation</h2>
<h3>In the classroom</h3>
<ul>
<li>"My name is Sara, and I am a student of Class 10."</li>
<li>"I joined this course to improve my speaking."</li>
</ul>
<h3>At work or in an interview</h3>
<ul>
<li>"I have five years of experience in customer service."</li>
<li>"I am responsible for managing a small team."</li>
<li>"I am looking for an opportunity to grow professionally."</li>
</ul>
<h3>Meeting someone socially</h3>
<ul>
<li>"Hi, I am Daniyal. I am a friend of Hassan's."</li>
<li>"I live nearby, in the next street."</li>
</ul>
<h2>Three habits of confident speakers</h2>
<ul>
<li><strong>Speak a little more slowly.</strong> Confidence sounds calm, not fast.</li>
<li><strong>Finish your sentences.</strong> Do not stop in the middle because one word is missing — use a simpler word and continue.</li>
<li><strong>Practise out loud.</strong> Record your introduction on your phone once a day for a week. You will hear your own progress.</li>
</ul>
<p>Your introduction is a small speech you will give hundreds of times in your life. It is worth learning properly — start today, with your own four sentences.</p>`
    },
    {
      title: "A Beginner's Path to English",
      slug: "a-beginners-path-to-english",
      excerpt: "New to English? This step-by-step path shows you what to learn first, what to learn next, and how to make steady progress without feeling overwhelmed.",
      category_slug: "english-for-beginners",
      status: "published",
      is_featured: false,
      is_sample: true,
      author_name: "Jasmin",
      published_at: "2026-11-27",
      updated_at: "2026-11-27",
      reading_time: 6,
      seo_title: "A Beginner's Path to English — JasminLearna",
      seo_description: "A clear step-by-step learning path for English beginners: sounds, words, sentences, and daily habits that build real progress.",
      content: `
<h2>Beginners do not need more material — they need an order</h2>
<p>The internet offers thousands of free English lessons, and that is exactly the problem. Beginners jump from video to video, learn a little of everything, and feel they are going nowhere. Language learning is a path: each step prepares you for the next. Here is that path, in order.</p>
<h2>Step 1: The sounds and the alphabet</h2>
<p>Start with how English sounds. Learn the alphabet, then the common sounds of letters and letter pairs such as <em>sh, ch</em> and <em>th</em>. If you can hear a word clearly, you can learn it; if you cannot hear it, it will never stay in your memory. Spend your first week mostly listening.</p>
<h2>Step 2: The first 300 words</h2>
<p>A small group of very common words does most of the work in everyday English — words for family, home, food, time, work and feelings. Learn them in short phrases, not alone: not just "water", but "a glass of water", "I need water". Phrases are what you will actually say.</p>
<h2>Step 3: Simple sentences</h2>
<p>Now build sentences with a simple pattern: subject + verb + object. "I eat rice." "She reads books." "They play football." Master this one pattern in the present, past and future, and you can already talk about most of daily life.</p>
<h2>Step 4: Questions and answers</h2>
<p>Conversation is questions and answers. Learn the question words — <em>what, where, when, who, why, how</em> — and practise the twenty questions you will hear most often, from "What is your name?" to "How was your day?"</p>
<h2>Step 5: A daily habit, not a long session</h2>
<blockquote>Twenty minutes every day will take you further than three hours once a week. Languages grow by contact, not by force.</blockquote>
<ul>
<li>Read one short paragraph aloud each morning.</li>
<li>Write three sentences about your day each evening.</li>
<li>Listen to slow, clear English while you work or travel.</li>
<li>Speak — even to yourself — for two minutes a day.</li>
</ul>
<h2>What progress really looks like</h2>
<p>After one month of daily practice you should understand greetings, introductions and simple instructions. After three months, short everyday conversations. After a year of steady work, you will read simple articles and hold real conversations. Progress in language is slow at the start and faster later — do not stop in the slow part. That is where most learners quit, and it is exactly where the path begins to open.</p>`
    },
    {
      title: "The Sounds of English",
      slug: "the-sounds-of-english",
      excerpt: "English has sounds that many learners' first languages do not — this lesson introduces the most important ones and shows you how to practise them.",
      category_slug: "pronunciation",
      status: "published",
      is_featured: false,
      is_sample: true,
      author_name: "Jasmin",
      published_at: "2026-12-01",
      updated_at: "2026-12-01",
      reading_time: 6,
      seo_title: "The Sounds of English — Pronunciation Guide — JasminLearna",
      seo_description: "An introduction to the key sounds of English pronunciation: vowels, the th sounds, word stress, and how to practise clearly.",
      content: `
<h2>Why pronunciation deserves your attention</h2>
<p>Good pronunciation is not about sounding like a native speaker. It is about being understood the first time, without repeating yourself. A few sounds cause most of the difficulty for learners, and each of them can be learned with focused practice.</p>
<h2>The two "th" sounds</h2>
<p>English has two sounds written <em>th</em>, and many languages have neither. In <strong>think, three, thank</strong>, the sound is soft and voiceless — place the tip of your tongue lightly between your teeth and breathe out. In <strong>this, that, mother</strong>, the sound is voiced — same tongue position, but your throat vibrates. Practise the pairs slowly: <em>think–this, three–these, bath–bathe</em>.</p>
<h2>Short and long vowels</h2>
<p>The difference between <em>ship</em> and <em>sheep</em> is only the vowel — short in the first, long in the second — yet the meaning changes completely. English uses vowel length and quality to separate many word pairs:</p>
<ul>
<li><strong>ship / sheep</strong> — short i / long ee</li>
<li><strong>full / fool</strong> — short u / long oo</li>
<li><strong>cat / cart</strong> — short a / long ah</li>
<li><strong>bed / bad</strong> — e / a</li>
</ul>
<p>When you learn a new word, learn its sound, not only its spelling. English spelling is a poor guide to English sound.</p>
<h2>Word stress: the music of English</h2>
<p>Every English word with more than one syllable has one strong part. In <strong>TEAcher</strong> the first part is strong; in <strong>beGIN</strong> the second is. Wrong stress makes a correct word hard to recognise — listeners rely on stress more than on individual sounds. When you look up a word, notice where its stress falls, and say the word aloud with that rhythm.</p>
<h2>The quiet sound: schwa</h2>
<blockquote>The most common sound in English is one most learners have never been taught: the weak "uh" sound called schwa. It appears in the unstressed parts of words — the first sound of "about", the last sound of "teacher".</blockquote>
<p>Learning to relax unstressed syllables into this weak sound is the secret of natural English rhythm. Strong, weak, strong, weak — that pattern is the heartbeat of the language.</p>
<h2>How to practise</h2>
<ul>
<li>Choose five words a day and say them aloud, slowly, then at normal speed.</li>
<li>Record yourself on your phone and compare with a dictionary recording.</li>
<li>Read a short paragraph aloud daily, marking the stressed words first.</li>
<li>Do not aim for perfection — aim to be understood, clearly and calmly.</li>
</ul>
<p>Pronunciation improves quietly, a little every week. Your ears learn first; your mouth follows.</p>`
    },
    {
      title: "The IELTS Speaking Test: What Really Happens",
      slug: "ielts-speaking-test-what-really-happens",
      excerpt: "An honest walk-through of the three parts of the IELTS Speaking test — what the examiner asks, what they listen for, and how to prepare without memorised scripts.",
      category_slug: "ielts-exam-english",
      status: "published",
      is_featured: false,
      is_sample: true,
      author_name: "Jasmin",
      published_at: "2026-12-04",
      updated_at: "2026-12-04",
      reading_time: 7,
      seo_title: "The IELTS Speaking Test: What Really Happens — JasminLearna",
      seo_description: "A clear, honest guide to the three parts of the IELTS Speaking test and how examiners assess fluency, vocabulary, grammar and pronunciation.",
      content: `
<h2>A conversation, not an interrogation</h2>
<p>The IELTS Speaking test lasts about eleven to fourteen minutes and is a face-to-face conversation with a trained examiner. It is recorded, and it has the same three parts for every candidate, everywhere in the world. Knowing the shape of the test removes most of the fear — so let us walk through it honestly.</p>
<h2>Part 1: Familiar topics (4–5 minutes)</h2>
<p>The examiner asks about familiar things: your home, your studies or work, your town, hobbies, food, weather. The questions are simple on purpose — this part warms you up. Give answers of two or three sentences: answer, add a reason or a detail, and stop. Very short answers give the examiner too little to assess; memorised speeches sound unnatural and are easy to recognise.</p>
<h2>Part 2: The cue card (3–4 minutes)</h2>
<p>You receive a card with a topic — for example, "Describe a book you enjoyed" — with points to cover. You have one minute to prepare and may make notes. Then you speak for one to two minutes. The skill being tested is simple: can you keep speaking, in an organised way, without long pauses? Use your preparation minute to note five or six key words, in order — not full sentences.</p>
<h2>Part 3: Discussion (4–5 minutes)</h2>
<p>The examiner now asks deeper questions connected to your Part 2 topic — about society, change, advantages and problems. Answers should be longer here: give your opinion, a reason, and an example. It is completely acceptable to say "In my opinion…" or "It depends…" — real discussion includes thinking aloud.</p>
<h2>What the examiner listens for</h2>
<ul>
<li><strong>Fluency and coherence:</strong> Can you keep going and organise your ideas?</li>
<li><strong>Vocabulary:</strong> Do you have the words for the topic, used naturally?</li>
<li><strong>Grammar range and accuracy:</strong> Do you use a mix of sentence types, mostly correctly?</li>
<li><strong>Pronunciation:</strong> Can you be understood easily, with natural stress and rhythm?</li>
</ul>
<p>Each of these counts equally. A candidate with simple but clear and fluent English often scores better than one who attempts complicated sentences that break down.</p>
<h2>How to prepare honestly</h2>
<blockquote>No teacher or course can honestly guarantee you a band score. What preparation can do — genuinely — is remove surprises, build your speaking stamina, and make your real level visible on test day.</blockquote>
<ul>
<li>Speak English aloud every day, even for ten minutes.</li>
<li>Practise Part 2 with a timer: one minute to prepare, two minutes speaking.</li>
<li>Record yourself and listen for long pauses and repeated words.</li>
<li>Learn topic vocabulary in phrases, not single words.</li>
<li>Never memorise whole answers — examiners are trained to notice, and Part 3 questions will expose them.</li>
</ul>
<p>The test rewards the English you actually have. Build real English, and the test becomes what it should be: a chance to show it.</p>`
    }
  ]
};
