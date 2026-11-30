/* storage.js - localStorage data layer + seed data */
const SUBJECTS = [
  {name:'Mathematics',icon:'assets/icons/math.svg'},{name:'Physics',icon:'assets/icons/physics.svg'},
  {name:'Chemistry',icon:'assets/icons/chemistry.svg'},{name:'Biology',icon:'assets/icons/biology.svg'},
  {name:'Computer Science',icon:'assets/icons/cs.svg'},{name:'English',icon:'assets/icons/english.svg'},
  {name:'History',icon:'assets/icons/history.svg'},{name:'Geography',icon:'assets/icons/geography.svg'},
  {name:'Economics',icon:'assets/icons/economics.svg'},{name:'Social Science',icon:'assets/icons/social.svg'}
];

const Store = {
  get(k, d) { try { const v = localStorage.getItem('bc_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('bc_' + k, JSON.stringify(v)); } catch (e) { console.warn('Storage unavailable'); } },
  uid() { return Date.now() * 1000 + Math.floor(Math.random() * 1000); },
  users() { return this.get('users', []); },
  questions() { return this.get('questions', []); },
  answers() { return this.get('answers', []); },
  votes() { return this.get('votes', {}); },
  bookmarks() { return this.get('bookmarks', {}); },
  activity() { return this.get('activity', []); },
  notifs() { return this.get('notifs', []); },
  session() { return this.get('session', null); },
  user(username) { return this.users().find(u => u.username === username); },
  updateUser(username, fn) {
    const us = this.users(); const u = us.find(x => x.username === username);
    if (u) { fn(u); this.set('users', us); }
  },
  addActivity(user, text) {
    const a = this.activity(); a.unshift({ id: this.uid(), user, text, time: new Date().toISOString() });
    this.set('activity', a.slice(0, 40));
  },
  addNotif(user, text) {
    const n = this.notifs(); n.unshift({ id: this.uid(), user, text, time: new Date().toISOString(), read: false });
    this.set('notifs', n.slice(0, 60));
  },
  addPoints(username, pts) {
    this.updateUser(username, u => { u.points += pts; u.weekly += pts; u.monthly += pts; });
  },
  init() {
    if (this.get('seeded_v1', false)) return;
    const ago = d => new Date(Date.now() - d * 86400000 - Math.random() * 3600000).toISOString();
    const colors = ['#2d6cdf', '#22b573', '#7c3aed', '#f59e0b', '#e11d48', '#0ea5e9', '#0d9488', '#9333ea'];
    const U = [
      ['aarav_k', 'Aarav Kumar', 1840, 320, 780, ['Top Solver', 'Math Wizard', 'Rising Star']],
      ['priya_s', 'Priya Sharma', 1625, 290, 710, ['Top Solver', 'Science Star']],
      ['rohan_m', 'Rohan Mehta', 1410, 240, 650, ['Code Ninja', 'Helper']],
      ['sneha_r', 'Sneha Reddy', 1290, 260, 590, ['Bio Expert', 'Helper']],
      ['kabir_j', 'Kabir Joshi', 1105, 180, 470, ['History Buff']],
      ['ananya_p', 'Ananya Patel', 980, 210, 430, ['Word Smith', 'Rising Star']],
      ['vikram_t', 'Vikram Thakur', 870, 140, 380, ['Chem Master']],
      ['meera_d', 'Meera Desai', 760, 150, 330, ['Eco Expert']],
      ['ishaan_b', 'Ishaan Bose', 640, 90, 270, ['Helper']],
      ['tanvi_g', 'Tanvi Gupta', 520, 110, 240, ['Geo Explorer']],
      ['demo_student', 'Demo Student', 120, 40, 90, ['Rising Star']]
    ];
    const users = U.map((u, i) => ({
      username: u[0], fullName: u[1], email: u[0] + '@example.com', password: u[0] === 'demo_student' ? 'Demo@123' : null,
      about: u[0] === 'demo_student' ? 'Curious learner who loves web development and science. Here to learn and help others!' : 'Passionate student helping others learn every day.',
      points: u[2], weekly: u[3], monthly: u[4], badges: u[5], color: colors[i % colors.length], joined: ago(120 + i * 15), seed: true
    }));
    users[10].email = 'demo@brainly.com';
    // [id,title,desc,subject,topic,user,daysAgo,votes,img]
    const Q = [
      [1, 'How do I solve the quadratic equation 2x² - 5x - 3 = 0?', 'I tried factoring but keep getting stuck. Can someone show the step-by-step method using the quadratic formula?', 'Mathematics', 'Algebra', 'priya_s', 0.2, 24],
      [2, 'What is the derivative of sin(x)cos(x)?', 'I am learning calculus and not sure whether to use the product rule or a trigonometric identity first.', 'Mathematics', 'Calculus', 'ishaan_b', 1, 18],
      [3, 'Can you explain a simple proof of the Pythagorean theorem?', 'My teacher mentioned there are many proofs. Which one is easiest for a Class 9 student to understand?', 'Mathematics', 'Geometry', 'tanvi_g', 3, 12],
      [4, 'Why do heavier objects not fall faster than lighter ones?', 'Everyday experience says a stone falls faster than a feather. How does physics explain that both fall at the same rate?', 'Physics', 'Gravitation', 'kabir_j', 0.5, 31],
      [5, 'What is the difference between speed and velocity?', 'Both seem to measure how fast something moves. Why do textbooks treat them as different quantities?', 'Physics', 'Kinematics', 'meera_d', 2, 15],
      [6, "How does Ohm's law apply in a series circuit?", 'Three resistors of 2Ω, 3Ω and 5Ω are connected in series to a 20V battery. How do I find the current?', 'Physics', 'Electricity', 'rohan_m', 4, 20],
      [7, 'How do I balance Fe + O2 → Fe2O3?', 'I always end up with an odd number of oxygen atoms. What is the trick to balancing this equation?', 'Chemistry', 'Chemical Reactions', 'ananya_p', 1.5, 17],
      [8, 'What is the difference between ionic and covalent bonds?', 'Please explain with examples like NaCl and H2O and tell me how to predict which bond forms.', 'Chemistry', 'Chemical Bonding', 'aarav_k', 5, 22],
      [9, 'Why is the pH of pure water 7?', 'I understand pH is a scale, but why exactly is neutral water exactly 7 at room temperature?', 'Chemistry', 'Acids and Bases', 'sneha_r', 0.1, 6],
      [10, 'What is the role of mitochondria in a cell?', 'Everyone calls it the powerhouse of the cell, but what does it actually do step by step?', 'Biology', 'Cell Biology', 'vikram_t', 2.5, 27],
      [11, 'What is the difference between mitosis and meiosis?', 'I confuse the two during exams. Can someone give a clear comparison of the outcomes and purpose?', 'Biology', 'Cell Division', 'priya_s', 6, 29],
      [12, 'How does photosynthesis convert light into food?', 'Explain the light reaction and the Calvin cycle in simple words with the main inputs and outputs.', 'Biology', 'Plant Biology', 'demo_student', 7, 19],
      [13, 'What is the difference between a stack and a queue?', 'Both store collections of items. When should I use each, and what are real-world examples?', 'Computer Science', 'Data Structures', 'demo_student', 3.5, 33],
      [14, 'What is the time complexity of binary search and why?', 'People say O(log n). Can someone explain why dividing the array in half gives a logarithmic time?', 'Computer Science', 'Algorithms', 'rohan_m', 8, 26],
      [15, 'How do I center a div horizontally and vertically in CSS?', 'I have tried margin auto and text-align but the div never sits in the middle of the page.', 'Computer Science', 'Web Development', 'ishaan_b', 0.8, 41],
      [16, 'When should I use "affect" and when "effect"?', 'These two words look similar and I keep mixing them in my essays. Is there a simple rule?', 'English', 'Grammar', 'meera_d', 4.5, 14],
      [17, 'How do I write a strong thesis statement?', 'I have to write an argumentative essay on social media. What makes a thesis statement strong?', 'English', 'Essay Writing', 'tanvi_g', 9, 21],
      [18, 'What were the main causes of World War I?', 'My textbook lists militarism, alliances, imperialism and nationalism. How did they connect to the assassination in Sarajevo?', 'History', 'World History', 'sneha_r', 5.5, 23],
      [19, 'Why was the Industrial Revolution so significant?', 'I need a short answer on how the Industrial Revolution changed society and the economy.', 'History', 'Modern History', 'kabir_j', 10, 16],
      [20, 'How are tectonic plates related to earthquakes?', 'Where do most earthquakes occur and why do they cluster along certain lines on the map?', 'Geography', 'Physical Geography', 'aarav_k', 6.5, 18],
      [21, 'What causes the monsoon in India?', 'Explain the role of differential heating of land and sea and the movement of the ITCZ.', 'Geography', 'Climate', 'ananya_p', 0.3, 9],
      [22, 'What is the difference between inflation and deflation?', 'Which is more harmful to an economy and how do central banks control them?', 'Economics', 'Macroeconomics', 'vikram_t', 7.5, 13],
      [23, 'What does the law of demand say?', 'Why does demand fall when prices rise? Are there exceptions like Giffen goods?', 'Economics', 'Microeconomics', 'priya_s', 11, 11],
      [24, 'What are the fundamental rights in the Indian Constitution?', 'List the six fundamental rights and briefly explain each for my civics exam.', 'Social Science', 'Civics', 'rohan_m', 8.5, 25],
      [25, 'Why is democracy considered the best form of government?', 'I need arguments for and against democracy for a class debate.', 'Social Science', 'Political Science', 'meera_d', 1.2, 7]
    ];
    const questions = Q.map(q => ({ id: q[0], title: q[1], description: q[2], subject: q[3], topic: q[4], user: q[5], date: ago(q[6]), votes: q[7], image: '' }));
    // [qid,user,text,up,down,best,daysAgo]
    const A = [
      [1, 'aarav_k', 'Use the quadratic formula x = (-b ± √(b²-4ac)) / 2a. Here a=2, b=-5, c=-3, so the discriminant is 25+24 = 49. Then x = (5 ± 7)/4, which gives x = 3 or x = -1/2.', 19, 0, true, 0.1],
      [1, 'rohan_m', 'You can also factor it: 2x² - 6x + x - 3 = 2x(x-3) + 1(x-3) = (2x+1)(x-3). Set each factor to zero to get the same two roots.', 8, 1, false, 0.1],
      [2, 'aarav_k', 'Use the identity sin(x)cos(x) = ½ sin(2x). Differentiating gives cos(2x). The product rule gives cos²x - sin²x, which equals cos(2x) too.', 15, 0, true, 0.9],
      [3, 'priya_s', 'Draw a square of side (a+b) and place four copies of the right triangle inside. The leftover area is a tilted square of side c. Equating areas gives (a+b)² = 4(½ab) + c², so a² + b² = c².', 11, 0, true, 2.5],
      [4, 'priya_s', 'Gravitational acceleration is the same (g ≈ 9.8 m/s²) for all masses because the extra force on a heavy object is cancelled by its extra inertia. The feather falls slower only because of air resistance. In a vacuum both land together.', 28, 1, true, 0.4],
      [4, 'rohan_m', 'Galileo showed this centuries ago, and Apollo 15 astronaut David Scott dropped a hammer and a feather on the Moon where both hit the ground together.', 14, 0, false, 0.3],
      [5, 'kabir_j', 'Speed is a scalar: only magnitude (e.g. 60 km/h). Velocity is a vector: magnitude and direction (60 km/h north). Running a full lap gives non-zero speed but zero average velocity.', 12, 0, true, 1.8],
      [6, 'aarav_k', 'In series, resistances add: R = 2+3+5 = 10Ω. By Ohm\'s law I = V/R = 20/10 = 2A. The same current flows through every resistor, and voltage drops are 4V, 6V and 10V.', 17, 0, true, 3.8],
      [7, 'vikram_t', 'Start with 4Fe + 3O2 → 2Fe2O3. Make oxygen even by multiplying Fe2O3 by 2 (giving 6 oxygen atoms), then use 3 O2 on the left. Finally balance iron with 4 Fe.', 16, 0, true, 1.2],
      [8, 'priya_s', 'Ionic bonds form by electron transfer between a metal and a non-metal (NaCl). Covalent bonds form by sharing electrons between non-metals (H2O). A large electronegativity difference (above about 1.7) suggests ionic.', 21, 0, true, 4.6],
      [10, 'sneha_r', 'Mitochondria carry out cellular respiration. Glucose-derived molecules enter the Krebs cycle, and the electron transport chain on the inner membrane produces most of the cell\'s ATP, the energy currency.', 24, 0, true, 2.2],
      [10, 'demo_student', 'They also have their own DNA and ribosomes, which supports the endosymbiotic theory that they evolved from bacteria.', 9, 0, false, 2],
      [11, 'sneha_r', 'Mitosis makes two identical diploid cells for growth and repair. Meiosis has two divisions and makes four genetically different haploid cells (gametes) for reproduction, with crossing over in prophase I.', 26, 0, true, 5.5],
      [12, 'sneha_r', 'In the light reactions chlorophyll absorbs light, splits water and makes ATP and NADPH, releasing O2. The Calvin cycle in the stroma uses that ATP and NADPH to fix CO2 into glucose.', 18, 0, true, 6.5],
      [13, 'rohan_m', 'A stack is LIFO (last in, first out) like a pile of plates, used for undo and function calls. A queue is FIFO (first in, first out) like a ticket line, used in scheduling and BFS.', 30, 0, true, 3],
      [13, 'aarav_k', 'Tip: stack operations are push/pop, queue operations are enqueue/dequeue. Both can be built with arrays or linked lists with O(1) operations.', 10, 0, false, 2.9],
      [14, 'rohan_m', 'Each comparison halves the search space: n, n/2, n/4 ... 1. The number of halvings k satisfies n/2^k = 1, so k = log2(n). Hence O(log n), but the array must be sorted.', 22, 0, true, 7.5],
      [15, 'rohan_m', 'Use flexbox on the parent: display:flex; justify-content:center; align-items:center; min-height:100vh;. Alternatively use display:grid; place-items:center;.', 38, 0, true, 0.6],
      [15, 'demo_student', 'With CSS Grid the shortest version is body{display:grid;place-items:center;min-height:100vh}.', 12, 0, false, 0.5],
      [16, 'ananya_p', 'Affect is usually a verb (the weather affects my mood). Effect is usually a noun (the effect of the weather). Remember RAVEN: Remember, Affect Verb, Effect Noun.', 13, 0, true, 4],
      [17, 'ananya_p', 'A strong thesis is specific, arguable and previews your reasoning. Example: "Social media harms teenagers because it reduces sleep, increases anxiety and weakens face-to-face communication."', 19, 0, true, 8.5],
      [18, 'kabir_j', 'The MAIN causes were Militarism, Alliances, Imperialism and Nationalism. The assassination of Archduke Franz Ferdinand in Sarajevo triggered Austria-Hungary\'s ultimatum and the alliance system pulled the great powers into war.', 20, 0, true, 5],
      [19, 'kabir_j', 'It shifted production from hand-made to machine-made goods, led to urbanization, factories, new social classes and sustained economic growth, but also child labour and pollution.', 12, 0, true, 9.5],
      [20, 'tanvi_g', 'Earthquakes occur where plates collide, spread or slide past each other. Stress builds up at faults and is suddenly released as seismic waves. The Pacific Ring of Fire is the most active belt.', 16, 0, true, 6],
      [22, 'meera_d', 'Inflation is a sustained rise in general price levels; deflation is a sustained fall. Deflation can be more dangerous as consumers delay spending. Central banks use interest rates and money supply to manage both.', 12, 0, true, 7],
      [23, 'meera_d', 'The law of demand says that, other things equal, quantity demanded falls as price rises. Exceptions include Giffen goods and Veblen (luxury) goods.', 9, 0, true, 10],
      [24, 'kabir_j', 'The six rights are: Right to Equality, Right to Freedom, Right against Exploitation, Right to Freedom of Religion, Cultural and Educational Rights, and Right to Constitutional Remedies.', 22, 0, true, 8]
    ];
    const answers = A.map((a, i) => ({ id: 1000 + i, qid: a[0], user: a[1], text: a[2], up: a[3], down: a[4], best: a[5], date: ago(a[6]) }));
    this.set('users', users); this.set('questions', questions); this.set('answers', answers);
    this.set('votes', {}); this.set('bookmarks', { demo_student: [4, 13] });
    this.set('activity', [
      { id: 1, user: 'aarav_k', text: 'answered "How do I solve the quadratic equation..."', time: ago(0.1) },
      { id: 2, user: 'sneha_r', text: 'asked "Why is the pH of pure water 7?"', time: ago(0.1) },
      { id: 3, user: 'rohan_m', text: 'earned the Code Ninja badge', time: ago(0.5) },
      { id: 4, user: 'priya_s', text: 'got a Best Answer on a Physics question', time: ago(0.4) },
      { id: 5, user: 'ananya_p', text: 'asked "What causes the monsoon in India?"', time: ago(0.3) },
      { id: 6, user: 'ishaan_b', text: 'asked "How do I center a div..."', time: ago(0.8) }
    ]);
    this.set('notifs', [{ id: 1, user: 'demo_student', text: 'Welcome to Brainly Clone! Ask your first question.', time: ago(0.05), read: false },
      { id: 2, user: 'demo_student', text: 'rohan_m answered your question about centering a div.', time: ago(0.5), read: false }]);
    this.set('seeded_v1', true);
  }
};
Store.init();
