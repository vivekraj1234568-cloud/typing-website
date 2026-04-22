// ===== DATA.JS - All content data =====

const LESSONS = [
  { id:1, title:"Home Row Keys", level:"Beginner", text:"asdf jkl; asdf jkl; aaa sss ddd fff jjj kkk lll ;;; asdf jkl; fads fads jade jade fall fall glad glad flask flask", desc:"Learn the home row: A S D F J K L ;" },
  { id:2, title:"Top Row Keys", level:"Beginner", text:"qwer tyui op qwer tyui quite quite tower tower power power quote quote write write route route tower power", desc:"Extend fingers to Q W E R T Y U I O P" },
  { id:3, title:"Bottom Row Keys", level:"Beginner", text:"zxcv bnm, zxcv bnm, zoom zoom cave cave vibe vibe name name zinc zinc bomb bomb calm calm verb verb", desc:"Learn Z X C V B N M row" },
  { id:4, title:"Capital Letters", level:"Beginner", text:"The Cat sat on the Mat. A Big Dog ran Fast. She Loves to Type. He can Code very Well. Sun rises in East.", desc:"Practice shift key and capitals" },
  { id:5, title:"Common Words", level:"Beginner", text:"the and for are but not you all any can her was one our out day had his how its old one see two who did get has him his how let man new now old see two way who did", desc:"Type the most common English words" },
  { id:6, title:"Short Sentences", level:"Elementary", text:"I love to type fast. She has a big house. The dog ran away quickly. We need more time to finish. They went to the store.", desc:"Practice with short sentences" },
  { id:7, title:"Numbers & Symbols", level:"Elementary", text:"123 456 789 0 100 200 300 time: 3:45pm date: 12/25 age: 25 price: $9.99 score: 98% code: #abc123", desc:"Numbers and basic symbols" },
  { id:8, title:"Punctuation Power", level:"Elementary", text:"Hello, world! How are you? I'm fine, thanks. Wait... really? Yes! That's great. Let's go, shall we? Come on!", desc:"Commas, periods, apostrophes, exclamations" },
  { id:9, title:"Paragraph Practice", level:"Intermediate", text:"The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet. Typing is a skill that improves with daily practice. Start slow and build up your speed gradually.", desc:"Multi-sentence paragraphs" },
  { id:10, title:"Speed Builder", level:"Intermediate", text:"fast type keys word race game score win top pro best high skill build grow rise push hard work play fun joy run win beat", desc:"Short punchy words to boost speed" },
  { id:11, title:"Technical Words", level:"Intermediate", text:"function variable boolean integer string array object return import export class method async await promise database server client request response", desc:"Programming vocabulary" },
  { id:12, title:"Essay Style", level:"Advanced", text:"In the modern world, technology has transformed the way we communicate, work, and learn. Computers and smartphones have become essential tools for daily life. The ability to type quickly and accurately is now a fundamental skill for success in the digital age.", desc:"Long-form essay typing" },
  { id:13, title:"Code Typing", level:"Advanced", text:"const sum = (a, b) => a + b; let result = sum(10, 20); console.log(result); function greet(name) { return `Hello, ${name}!`; }", desc:"Type real JavaScript code" },
  { id:14, title:"Accuracy Focus", level:"Advanced", text:"The beautiful butterfly fluttered gracefully through the magnificent garden, pausing briefly on colorful flowers before continuing its extraordinary journey through the afternoon sunshine.", desc:"Long complex words for accuracy" },
  { id:15, title:"Speed Champion", level:"Expert", text:"achievement acknowledge advertisement approximately arrangements association communication comprehension concentration consideration contemplation determination encouragement establishment extraordinary", desc:"Long words at high speed" },
];

const QUOTES = [
  "The only way to do great work is to love what you do. If you have not found it yet keep looking and do not settle.",
  "In the middle of every difficulty lies opportunity. We cannot solve our problems with the same thinking we used when we created them.",
  "Life is what happens to you while you are busy making other plans. The future belongs to those who believe in the beauty of their dreams.",
  "It does not matter how slowly you go as long as you do not stop. Our greatest glory is not in never falling but in rising every time we fall.",
  "The best time to plant a tree was twenty years ago. The second best time is now. Success is not final failure is not fatal it is the courage to continue that counts.",
  "You miss one hundred percent of the shots you do not take. Believe you can and you are halfway there. Do what you can with what you have where you are.",
];

const RANDOM_WORDS = [
  "the","be","to","of","and","a","in","that","have","it","for","not","on","with","he","as","you","do","at","this","but","his","by","from","they","we","say","her","she","or","an","will","my","one","all","would","there","their","what","so","up","out","if","about","who","get","which","go","me","when","make","can","like","time","no","just","him","know","take","people","into","year","your","good","some","could","them","see","other","than","then","now","look","only","come","its","over","think","also","back","after","use","two","how","our","work","first","well","way","even","new","want","because","any","these","give","day","most","us","great","between","need","large","often","hand","high","place","hold","turn","being","still","free","real","life","few","north","open","seem","together","next","white","children","begin","got","walk","example","ease","paper","group","always","music","those","both","mark","book","letter","until","mile","river","car","feet","care","second","enough","plain","girl","usual","young"
];

const CODE_SNIPPETS = [
  "const add = (a, b) => a + b; const multiply = (a, b) => a * b; console.log(add(5, 3)); console.log(multiply(4, 6));",
  "function fibonacci(n) { if (n <= 1) return n; return fibonacci(n - 1) + fibonacci(n - 2); } console.log(fibonacci(10));",
  "const arr = [1, 2, 3, 4, 5]; const doubled = arr.map(x => x * 2); const sum = arr.reduce((a, b) => a + b, 0);",
];

const GAME_WORDS = {
  easy: ["cat","dog","sun","run","fun","hat","bat","big","hot","top","map","cup","bed","red","sit","but","hop","dig","web","fog"],
  medium: ["quick","brown","jumps","power","laser","score","level","speed","blast","dream","flame","float","giant","happy","index"],
  hard: ["quantum","keyboard","champion","algorithm","javascript","function","variable","interface","construct","framework"],
};

function getRandomWords(count = 50) {
  let words = [];
  for (let i = 0; i < count; i++) {
    words.push(RANDOM_WORDS[Math.floor(Math.random() * RANDOM_WORDS.length)]);
  }
  return words.join(" ");
}

function getRandomQuote() {
  return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}

function getRandomCode() {
  return CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)];
}

function getTextForType(type) {
  if (type === 'words') return getRandomWords();
  if (type === 'quote') return getRandomQuote();
  if (type === 'code') return getRandomCode();
  return getRandomWords();
}

// ===== LOCAL STORAGE HELPERS =====
const DB = {
  getUsers() { return JSON.parse(localStorage.getItem('tm_users') || '{}'); },
  saveUsers(u) { localStorage.setItem('tm_users', JSON.stringify(u)); },
  getCurrentUser() { return JSON.parse(localStorage.getItem('tm_current') || 'null'); },
  saveCurrentUser(u) { localStorage.setItem('tm_current', JSON.stringify(u)); },
  clearCurrentUser() { localStorage.removeItem('tm_current'); },
  getUserData(username) {
    const users = this.getUsers();
    return users[username] || { lessons: {}, bestWPM: 0, bestAcc: 0, totalTests: 0 };
  },
  saveUserData(username, data) {
    const users = this.getUsers();
    users[username] = data;
    this.saveUsers(users);
  },
  updateCurrentUserSession(data) {
    const cur = this.getCurrentUser();
    if (cur) {
      Object.assign(cur, data);
      this.saveCurrentUser(cur);
    }
  }
};
