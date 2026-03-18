import type { Href } from "expo-router";
import type { GameDifficulty } from "@/lib/game-difficulty";

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type Chapter = {
  id: number;
  title: string;
  summary: string;
  goal: string;
  lessonBody: string;
  detailedNotes: string[];
  keyTakeaways: string[];
  checklist: string[];
  quiz: QuizQuestion[];
  relatedGameId: number;
  href: Href;
};

export type Game = {
  id: number;
  title: string;
  summary: string;
  challenge: string;
  scenario: string;
  winCondition: string;
  difficulty: GameDifficulty;
  estimatedMinutes: number;
  steps: string[];
  scoreTips: string[];
  relatedChapterId: number;
  href: Href;
};

const chapterLessonBodies: Record<number, string> = {
  1: "Money is not only about how much comes into your hand. It is also about how clearly you understand where it goes, why it leaves, and what is left after essentials are paid. In many homes, money decisions happen under pressure, so this chapter starts with the most useful habit: noticing. Write down income from pocket money, support from family, part-time work, gifts, or scholarship amounts. Then write down every expense, even very small ones. This shows the truth of your financial life. Once you see the pattern, you can make better choices. Another key idea is inflation. Inflation means the same amount of money buys less over time, so waiting without a plan can quietly reduce your buying power. That is why even small savings matter. Saving is not only for rich people. It is a protection tool. If you save a little every week, you build options, confidence, and breathing room. The goal of money basics is not perfection. It is awareness, honesty, and repeatable habits. When you know your cashflow, you stop guessing and start leading your own decisions.",
  2: "A budget is a plan for your money before the month gets messy. It tells your income where to go so you do not keep wondering where it went. Start with your non-negotiable needs. These may include school items, transport, phone recharge, meals, hygiene products, or support you give at home. After that, create limits for flexible spending such as snacks, outings, streaming, or shopping. A strong budget is realistic. If you make it too strict, you will feel punished and stop following it. If you make it too loose, it will not protect you. The right budget feels disciplined but doable. It should also include savings, even if the amount is small. Savings should not be what is left over after spending. It should be one of the planned categories. Review the budget every week, not just at the end of the month. Weekly review helps you correct mistakes early. If transport cost rises or school expenses increase, you can adjust before the month breaks. Budgeting is not about removing joy. It is about choosing where your money creates the most value, stability, and progress.",
  3: "An emergency fund is money kept only for urgent and unexpected problems. It protects you from being forced into bad borrowing or stressful dependence when something goes wrong. Emergencies can include medical costs, urgent travel, a device needed for study, or sudden income loss in the household. The first mistake people make is thinking they need a large amount before they start. That is not true. Start with a small target, such as one week of essential expenses, then build slowly. The second mistake is mixing emergency savings with everyday money. If it sits in the same place as snack money or general spending, it will disappear too easily. Keep it separate and treat it as a safety tool. The third mistake is using it for non-urgent wants because the money is available. Emergency money must stay protected for real pressure moments. If you ever need to use it, rebuild it as soon as possible. Emergency funds do more than cover bills. They reduce panic, increase confidence, and give you time to think clearly. That emotional safety is one of the most valuable financial benefits.",
  4: "Banking is useful only when you understand the rules. A bank account, UPI app, debit card, or wallet can make life easier, but they can also slowly cost money if you ignore fees, failed payments, or security settings. Start by learning the basics of your account: minimum balance rules, withdrawal limits, transfer charges, and any annual fees. Many people lose money not through one big mistake but through repeated small charges they never noticed. Turn on transaction alerts so every debit and credit is visible. Alerts are not only for fraud. They also help you stay aware of your own spending. If possible, keep one place for spending and one for savings. This separation reduces confusion and makes it harder to accidentally spend money meant for future goals. Digital payments are powerful, but convenience should never replace caution. Always verify names before sending money, and keep your PIN private. Banking confidence comes from understanding systems, not from trusting blindly. When you know how your accounts work, you reduce leakage, prevent errors, and create a stronger foundation for all the other money decisions you will make later.",
  5: "A credit score is a signal of how reliably you handle borrowed money. Even if you do not need credit today, the habits you build now shape your options later. Lenders, landlords, and some institutions may use credit behavior to judge risk. The strongest habit is simple: pay on time. A payment made after the due date can damage trust much more than people expect. The next major issue is utilization. If you use too much of your credit limit, it can look like stress, even when you pay the minimum. That is why low utilization matters. It shows control. Another important principle is patience. Applying for new credit again and again may lower your score and suggest desperation. Good credit health is less about looking active and more about looking stable. Set reminders, use autopay if possible, and check statements carefully. Also remember that credit is not free money. It is delayed payment with responsibility attached. A good score can lower borrowing costs in the future, but only if you avoid turning credit into a habit of overspending. Credit works best when it supports discipline, not when it replaces it.",
  6: "Borrowing can solve real problems, but only when you understand the true cost before you agree. Many people focus only on the monthly EMI because it feels immediate. That is a mistake. A lower EMI stretched over a long time can mean much higher total repayment. Always look at the full picture: interest rate, fees, loan term, penalties, and final amount paid. Ask yourself a harder question too: why am I borrowing? Debt for education, urgent health needs, or productive work may create value. Debt for status, impulse buying, or pressure from others often creates regret. Before taking a loan, test the repayment in your monthly budget. If the EMI leaves no room for food, transport, or emergency savings, the loan is too risky. Borrowing should make life more manageable, not more fragile. Compare at least three offers and read the terms. Never assume the first option is the safest. Good borrowing is not only about approval. It is about affordability, timing, and purpose. The smartest borrowers are not the ones who can access the most debt. They are the ones who can repay without losing stability.",
  7: "Investing is how money is given a job beyond sitting idle. The purpose is not excitement. The purpose is long-term growth that can support education, training, future business ideas, or other important goals. The first lesson in investing is diversification. When all your money sits in one place, one bad outcome can hurt you badly. Spreading it across equity, debt, and cash reduces that concentration risk. The second lesson is time horizon. Money needed soon should usually not take the same risk as money meant for later years. The third lesson is emotional control. Markets go up and down. A temporary fall is not always a signal to run. People often harm returns by reacting too quickly to short-term fear or hype. Regular investing, even in small amounts, builds discipline and allows compounding to work. You do not need to predict every market move to be a good investor. You need a plan, patience, and consistent contribution. Good investing is less about being clever and more about being steady. If you match your risk to your goal and keep learning, investing becomes a skill rather than a gamble.",
  8: "Financial goals turn vague hope into a plan you can actually follow. Saying 'I want to study more' or 'I want to be independent' is meaningful, but money goals become stronger when they have numbers and dates attached to them. If your goal is exam fees, a course, a laptop, or transport for training, write the amount needed and the date by which you need it. Then divide that amount by the number of months available. Now the goal becomes a monthly action target. That is much easier to work with than a dream without structure. The next step is automation or routine. If you can transfer money automatically, do it. If not, set a fixed day every week or month to move money manually. The final step is review. Life changes. Costs rise. Income may improve or shrink. A quarterly review helps you adjust without abandoning the goal. Goal planning works because it connects today's small behavior to tomorrow's bigger outcome. You begin to see that progress is not magic. It is repeated action. When your goals are clear, your spending choices become easier because you know what you are protecting.",
  9: "Taxes and public support systems may seem distant, but they affect everyday life more than many young people realize. Public money helps fund schools, roads, hospitals, safety systems, and many social programs. For families with low income, understanding the basics of identity documents, banking links, and official schemes can open access to support that should not be missed. This chapter is not about complicated tax law. It is about practical awareness. Learn which documents matter in your household, where they are stored, and why accurate records help with applications. Many families lose opportunities because they do not know deadlines, do not trust official sources, or depend on rumors. Government schemes related to girls' education, scholarships, health, skills, or savings can be valuable, but they must be checked carefully through real portals and verified offices. Never rely only on forwarded messages. Good financial literacy includes knowing how systems around money operate, not just how to budget within your home. When you understand documents, eligibility, and official process, you protect your family from misinformation and increase the chance of using the support that already exists for you.",
  10: "Digital safety is now part of financial literacy. If you use UPI, cards, banking apps, scholarship portals, or wallet payments, you are already making security decisions. Scammers often create pressure, fear, or urgency because panic leads people to act before thinking. Their tricks may sound different, but the core pattern is the same: get your OTP, PIN, password, remote access, or quick payment. A safe habit is to pause. No genuine institution needs your OTP from you. No urgent caller deserves instant trust. No unknown link should be opened just because it promises money. Verify using official numbers, official apps, or known websites only. Another important habit is device safety. Use app locks, update your phone, and avoid sharing phones casually when financial apps are open. Scam awareness is not about being suspicious of everything. It is about being calm, slow, and methodical when money or identity is involved. If something feels rushed, emotional, or too good to be true, step back. A few minutes of checking can save weeks or months of stress. Protecting money also means protecting the tools that access it.",
  11: "Income growth is not random. It is usually the result of skills, reliability, visibility, and opportunities that were prepared for ahead of time. If you want to improve your future income, start by asking what skill will be useful and valued. This could be tutoring, digital design, communication, spreadsheets, tailoring, coding, sales, or another practical ability. Then build a small learning plan with milestones. A skill becomes valuable when it is practiced enough to solve real problems for other people. Internships, volunteering, or small paid projects can help prove that ability. Reliability matters too. Showing up on time, communicating clearly, and finishing work consistently are part of income growth. Many people focus only on certificates, but employers and clients also notice trustworthiness. Income planning does not mean predicting your whole future today. It means increasing your options step by step. When you connect skill-building with money goals, you stop seeing learning as separate from earning. You begin to understand that every useful ability can become part of your long-term financial strength. That mindset changes how you choose courses, experiences, and even how you spend your time each week.",
  12: "Negotiation and financial confidence are about speaking up with preparation, not aggression. Many people, especially young women, are taught to accept what is offered quickly so they do not seem difficult. That habit can be expensive over time. Negotiation starts before the conversation. It begins with knowing your value, researching typical pay or prices, and deciding your minimum acceptable outcome. If you are discussing salary, stipend, project payment, or even the price of something you sell, facts help. Confidence grows when you can explain your reasoning clearly. It is also important to compare full value, not just one number. A role with training, mentorship, flexible timing, or lower transport cost may be better than a slightly higher number with hidden downsides. Negotiation is not always about winning more immediately. Sometimes it is about asking the right questions and refusing unfair terms calmly. Practice matters. Saying words out loud before the real conversation helps reduce fear. Financial confidence is built like any other skill: by preparing, testing, learning, and trying again. The goal is not to sound perfect. The goal is to make decisions with clarity, self-respect, and evidence.",
};

export const chapters: Chapter[] = [
  {
    id: 1,
    title: "Money Basics",
    summary: "Understand money flow, inflation, and daily choices in low-income households.",
    goal: "Build confidence with basic financial language and habits.",
    lessonBody: chapterLessonBodies[1],
    detailedNotes: [
      "Money comes in as income and goes out as expenses. Tracking both is step one.",
      "Inflation increases costs over time, so savings should grow too.",
      "Even small weekly savings can create safety and confidence.",
    ],
    keyTakeaways: [
      "Know your cashflow.",
      "Expect price increases.",
      "Start with small consistent actions.",
    ],
    checklist: [
      "Write every expense for 7 days.",
      "Sort spending into needs and wants.",
      "Set a weekly savings amount.",
    ],
    quiz: [
      {
        id: "c1q1",
        prompt: "What is the best first financial habit?",
        options: ["Track spending", "Take a loan", "Buy on sale only"],
        correctIndex: 0,
        explanation: "Tracking helps you make informed decisions.",
      },
      {
        id: "c1q2",
        prompt: "Inflation means:",
        options: ["Money doubles automatically", "Prices rise over time", "No need to save"],
        correctIndex: 1,
        explanation: "Inflation reduces what one amount can buy in the future.",
      },
    ],
    relatedGameId: 1,
    href: "/chapter/1",
  },
  {
    id: 2,
    title: "Budgeting",
    summary: "Plan monthly money for school, home support, and personal needs.",
    goal: "Create a budget that is practical and sustainable.",
    lessonBody: chapterLessonBodies[2],
    detailedNotes: [
      "Start with fixed costs: school supplies, transport, phone recharge, family support.",
      "Set limits for variable categories like snacks or outings.",
      "Review weekly so one bad day does not ruin the whole month.",
    ],
    keyTakeaways: [
      "Needs first, wants later.",
      "Realistic budgets are easier to follow.",
      "Weekly review prevents surprises.",
    ],
    checklist: [
      "List fixed monthly costs.",
      "Set category limits for variable spending.",
      "Keep a small emergency buffer.",
    ],
    quiz: [
      {
        id: "c2q1",
        prompt: "Which category should be funded first?",
        options: ["Needs", "Entertainment", "Shopping"],
        correctIndex: 0,
        explanation: "Core needs protect your stability.",
      },
      {
        id: "c2q2",
        prompt: "A strong budget is:",
        options: ["Very strict and impossible", "Flexible and realistic", "Used once a year"],
        correctIndex: 1,
        explanation: "Budgets must fit real life to work long term.",
      },
    ],
    relatedGameId: 1,
    href: "/chapter/2",
  },
  {
    id: 3,
    title: "Emergency Fund",
    summary: "Build a safety cushion for urgent needs without borrowing.",
    goal: "Reduce stress during unexpected events.",
    lessonBody: chapterLessonBodies[3],
    detailedNotes: [
      "Start with one-week expense coverage, then grow slowly.",
      "Keep emergency money separate from daily spending accounts.",
      "If used, restart savings immediately to rebuild.",
    ],
    keyTakeaways: [
      "Safety before risk.",
      "Separate your emergency fund.",
      "Rebuild after every withdrawal.",
    ],
    checklist: [
      "Calculate one month of essential expenses.",
      "Set a starter emergency goal.",
      "Automate weekly transfer to savings.",
    ],
    quiz: [
      {
        id: "c3q1",
        prompt: "Emergency savings should be used for:",
        options: ["Medical expenses", "Festival shopping", "Movie outing"],
        correctIndex: 0,
        explanation: "Emergency funds are for urgent, unavoidable needs.",
      },
      {
        id: "c3q2",
        prompt: "After using emergency savings, you should:",
        options: ["Ignore it", "Rebuild it", "Close your account"],
        correctIndex: 1,
        explanation: "Rebuilding keeps you protected for future shocks.",
      },
    ],
    relatedGameId: 1,
    href: "/chapter/3",
  },
  {
    id: 4,
    title: "Banking Essentials",
    summary: "Use bank accounts and digital payments safely and cheaply.",
    goal: "Avoid hidden fees and transaction mistakes.",
    lessonBody: chapterLessonBodies[4],
    detailedNotes: [
      "Review fee rules for balance requirements and transfer charges.",
      "Enable transaction alerts to detect fraud early.",
      "Separate spending and savings for clearer control.",
    ],
    keyTakeaways: [
      "Know bank charges.",
      "Turn on alerts.",
      "Use simple account structure.",
    ],
    checklist: [
      "Check last 2 months of charges.",
      "Enable SMS/app transaction alerts.",
      "Maintain a dedicated savings account.",
    ],
    quiz: [
      {
        id: "c4q1",
        prompt: "Why are transaction alerts useful?",
        options: ["They increase spending", "They catch errors quickly", "They remove taxes"],
        correctIndex: 1,
        explanation: "Alerts help you spot problems in real time.",
      },
      {
        id: "c4q2",
        prompt: "Common banking mistake:",
        options: ["Reading fee details", "Ignoring account charges", "Using UPI safely"],
        correctIndex: 1,
        explanation: "Hidden charges can reduce your savings over time.",
      },
    ],
    relatedGameId: 4,
    href: "/chapter/4",
  },
  {
    id: 5,
    title: "Credit Score",
    summary: "Improve your credit profile with on-time payments and low utilization.",
    goal: "Build long-term borrowing reliability.",
    lessonBody: chapterLessonBodies[5],
    detailedNotes: [
      "Payment history heavily influences credit score.",
      "High card utilization can lower credit health.",
      "Too many new credit applications can hurt score.",
    ],
    keyTakeaways: [
      "Pay on time.",
      "Keep utilization below 30%.",
      "Avoid unnecessary applications.",
    ],
    checklist: [
      "Set auto-pay reminders.",
      "Track utilization weekly.",
      "Check credit report errors quarterly.",
    ],
    quiz: [
      {
        id: "c5q1",
        prompt: "Most important credit habit:",
        options: ["Late payments", "On-time payments", "Max card usage"],
        correctIndex: 1,
        explanation: "On-time payments build trust and improve score.",
      },
      {
        id: "c5q2",
        prompt: "High utilization usually:",
        options: ["Improves score", "No effect", "Can lower score"],
        correctIndex: 2,
        explanation: "High utilization may indicate repayment risk.",
      },
    ],
    relatedGameId: 3,
    href: "/chapter/5",
  },
  {
    id: 6,
    title: "Borrowing Smart",
    summary: "Compare loans with total repayment, not only EMI.",
    goal: "Borrow only when repayment is safe and useful.",
    lessonBody: chapterLessonBodies[6],
    detailedNotes: [
      "APR, fees, and tenure determine true loan cost.",
      "Long tenure may reduce EMI but increase total repayment.",
      "Borrow for education, health, or productive goals, not impulse wants.",
    ],
    keyTakeaways: [
      "Check total loan cost.",
      "Plan repayment before borrowing.",
      "Borrow with purpose.",
    ],
    checklist: [
      "Compare 3 loan offers.",
      "Calculate total repayment.",
      "Ensure EMI fits your cashflow.",
    ],
    quiz: [
      {
        id: "c6q1",
        prompt: "Best loan comparison method:",
        options: ["Only EMI", "Total cost + fees", "Bank logo"],
        correctIndex: 1,
        explanation: "Total cost shows true affordability.",
      },
      {
        id: "c6q2",
        prompt: "Risky borrowing behavior:",
        options: ["Comparing offers", "No repayment plan", "Reading terms"],
        correctIndex: 1,
        explanation: "No repayment plan can trap you in debt.",
      },
    ],
    relatedGameId: 3,
    href: "/chapter/6",
  },
  {
    id: 7,
    title: "Investing Basics",
    summary: "Learn diversification, risk, and long-term growth principles.",
    goal: "Start investing with discipline and safety.",
    lessonBody: chapterLessonBodies[7],
    detailedNotes: [
      "Diversification reduces concentration risk.",
      "Markets move up and down; long horizon helps absorb volatility.",
      "Regular investing beats frequent emotional switching.",
    ],
    keyTakeaways: [
      "Diversify assets.",
      "Think long-term.",
      "Invest regularly.",
    ],
    checklist: [
      "Define your goal timeline.",
      "Select risk mix (equity/debt/cash).",
      "Set up monthly SIP-style investing.",
    ],
    quiz: [
      {
        id: "c7q1",
        prompt: "Diversification means:",
        options: ["One stock only", "Spread investments", "No investing"],
        correctIndex: 1,
        explanation: "Spread lowers risk of one bad outcome.",
      },
      {
        id: "c7q2",
        prompt: "Good long-term investing habit:",
        options: ["Panic selling", "Regular investing", "Rumor trading"],
        correctIndex: 1,
        explanation: "Consistency improves long-term behavior and outcomes.",
      },
    ],
    relatedGameId: 2,
    href: "/chapter/7",
  },
  {
    id: 8,
    title: "Goal Planning",
    summary: "Convert dreams into clear money targets and monthly action plans.",
    goal: "Make future goals measurable and trackable.",
    lessonBody: chapterLessonBodies[8],
    detailedNotes: [
      "Write goals with amount and target date.",
      "Break large goals into monthly contributions.",
      "Review progress quarterly and adjust.",
    ],
    keyTakeaways: [
      "Specific goals work better.",
      "Automation supports discipline.",
      "Review keeps plan realistic.",
    ],
    checklist: [
      "Set one 1-year goal.",
      "Set one 3-year goal.",
      "Automate monthly saving toward both.",
    ],
    quiz: [
      {
        id: "c8q1",
        prompt: "Strong goal format includes:",
        options: ["Wish only", "Amount + timeline", "No date"],
        correctIndex: 1,
        explanation: "Amount and timeline make a goal actionable.",
      },
      {
        id: "c8q2",
        prompt: "How to stay on track:",
        options: ["Ignore progress", "Quarterly review", "Change goals daily"],
        correctIndex: 1,
        explanation: "Regular review supports consistent progress.",
      },
    ],
    relatedGameId: 5,
    href: "/chapter/8",
  },
  {
    id: 9,
    title: "Taxes and Government Schemes",
    summary: "Basic tax awareness and support schemes relevant to families with low income.",
    goal: "Help learners identify benefits and avoid missing support.",
    lessonBody: chapterLessonBodies[9],
    detailedNotes: [
      "Understand that taxes fund public services like schools and roads.",
      "Learn the basics of PAN, bank linkage, and simple eligibility checks.",
      "Government schemes can support girls' education, health, and skill-building.",
    ],
    keyTakeaways: [
      "Know your basic tax identity documents.",
      "Check official scheme eligibility carefully.",
      "Use verified sources for applications.",
    ],
    checklist: [
      "List household identity and banking documents.",
      "Check one education-focused scheme.",
      "Note application deadline and required proofs.",
    ],
    quiz: [
      {
        id: "c9q1",
        prompt: "Why do government schemes matter?",
        options: ["They are only for rich families", "They can support education and health", "They are never useful"],
        correctIndex: 1,
        explanation: "Many schemes are designed to support vulnerable households.",
      },
      {
        id: "c9q2",
        prompt: "Best source for scheme info:",
        options: ["Random social media forwards", "Official government website", "Unknown messages"],
        correctIndex: 1,
        explanation: "Use official sources to avoid misinformation.",
      },
    ],
    relatedGameId: 4,
    href: "/chapter/9",
  },
  {
    id: 10,
    title: "Digital Safety and Scam Awareness",
    summary: "Protect your money and identity in digital transactions.",
    goal: "Build strong fraud prevention habits.",
    lessonBody: chapterLessonBodies[10],
    detailedNotes: [
      "Never share OTP, PIN, or full card details.",
      "Verify links and payment requests before acting.",
      "Report suspicious activity quickly to banks and authorities.",
    ],
    keyTakeaways: [
      "Pause before paying.",
      "Never share OTP or PIN.",
      "Verify with official channels.",
    ],
    checklist: [
      "Enable app lock and transaction alerts.",
      "Save official helpline numbers.",
      "Practice reporting a fake message.",
    ],
    quiz: [
      {
        id: "c10q1",
        prompt: "A caller asks for OTP to cancel a fraud transaction. You should:",
        options: ["Share OTP quickly", "Never share OTP", "Share after two minutes"],
        correctIndex: 1,
        explanation: "OTP should never be shared with anyone.",
      },
      {
        id: "c10q2",
        prompt: "Best way to verify a suspicious payment request:",
        options: ["Click the link", "Call official number from bank app", "Forward to friends"],
        correctIndex: 1,
        explanation: "Use trusted official channels for verification.",
      },
    ],
    relatedGameId: 4,
    href: "/chapter/10",
  },
  {
    id: 11,
    title: "Career Planning and Income Growth",
    summary: "Increase earning power through skills, internships, and smart career moves.",
    goal: "Link education and skill-building to future income.",
    lessonBody: chapterLessonBodies[11],
    detailedNotes: [
      "Income growth depends on skills, communication, and reliability.",
      "Short courses and internships can improve employability.",
      "Track progress with a simple learning and earning plan.",
    ],
    keyTakeaways: [
      "Skills increase earning potential.",
      "Plan career steps early.",
      "Income growth requires consistency.",
    ],
    checklist: [
      "Pick one high-value skill to learn.",
      "Create a 3-month learning plan.",
      "Search one internship or mentorship program.",
    ],
    quiz: [
      {
        id: "c11q1",
        prompt: "Best way to raise future income:",
        options: ["Ignore skills", "Build practical skills", "Rely only on luck"],
        correctIndex: 1,
        explanation: "Skills and discipline generally improve opportunities.",
      },
      {
        id: "c11q2",
        prompt: "A strong career habit is:",
        options: ["No planning", "Learning plan with milestones", "Waiting passively"],
        correctIndex: 1,
        explanation: "Milestones keep growth visible and measurable.",
      },
    ],
    relatedGameId: 6,
    href: "/chapter/11",
  },
  {
    id: 12,
    title: "Negotiation and Financial Confidence",
    summary: "Learn to ask for fair pay, compare offers, and make confident money decisions.",
    goal: "Strengthen decision-making and communication around money.",
    lessonBody: chapterLessonBodies[12],
    detailedNotes: [
      "Negotiation means asking respectfully with facts and confidence.",
      "Compare opportunities by total value, not only headline numbers.",
      "Confidence grows with preparation and practice.",
    ],
    keyTakeaways: [
      "Ask with data and clarity.",
      "Compare full value of options.",
      "Practice builds confidence.",
    ],
    checklist: [
      "Prepare one salary/stipend negotiation script.",
      "List your strengths and achievements.",
      "Practice role-play with a mentor or friend.",
    ],
    quiz: [
      {
        id: "c12q1",
        prompt: "Good negotiation starts with:",
        options: ["Guessing numbers", "Preparation and facts", "Silence"],
        correctIndex: 1,
        explanation: "Preparation improves confidence and outcomes.",
      },
      {
        id: "c12q2",
        prompt: "When comparing offers, you should check:",
        options: ["Only monthly pay", "Total value and growth", "Only office location"],
        correctIndex: 1,
        explanation: "Full value gives better long-term decisions.",
      },
    ],
    relatedGameId: 6,
    href: "/chapter/12",
  },
];

export const games: Game[] = [
  {
    id: 1,
    title: "Budget Builder",
    summary: "Run a monthly budget in INR with real school and home costs.",
    challenge: "Balance essentials, savings, and surprises using limited income.",
    scenario:
      "You receive monthly support and part-time earnings in INR. Plan for school, transport, and family needs.",
    winCondition: "Finish month with all essentials paid and at least 15% saved.",
    difficulty: "Beginner",
    estimatedMinutes: 8,
    steps: [
      "Set category budgets in INR.",
      "Handle an unexpected expense event.",
      "Check if your savings target survives.",
    ],
    scoreTips: [
      "Prioritize school and essentials first.",
      "Keep a small buffer for shocks.",
      "Reduce optional spending if needed.",
    ],
    relatedChapterId: 2,
    href: "/game/1",
  },
  {
    id: 2,
    title: "Investment Quest",
    summary: "Choose risk mix each round and grow value above inflation.",
    challenge: "Balance growth and safety over 5 market rounds.",
    scenario:
      "You are saving for education. Pick equity, debt, and cash allocations each round.",
    winCondition: "End with value above inflation-adjusted target.",
    difficulty: "Intermediate",
    estimatedMinutes: 10,
    steps: [
      "Select allocation percentages.",
      "Review round performance.",
      "Adjust calmly and finish strong.",
    ],
    scoreTips: [
      "Diversify, do not go all-in.",
      "Think in full-game outcomes.",
      "Avoid panic changes.",
    ],
    relatedChapterId: 7,
    href: "/game/2",
  },
  {
    id: 3,
    title: "Credit Challenge",
    summary: "Take monthly actions to improve credit score health.",
    challenge: "Manage utilization, payment discipline, and credit behavior.",
    scenario:
      "You manage a starter credit profile with limited monthly cashflow.",
    winCondition: "Reach score 700+ in 6 months with healthy utilization.",
    difficulty: "Intermediate",
    estimatedMinutes: 9,
    steps: [
      "Pick one action per month.",
      "Observe score and utilization changes.",
      "Complete all 6 months.",
    ],
    scoreTips: [
      "Never miss due dates.",
      "Keep utilization under 30%.",
      "Avoid unnecessary new credit.",
    ],
    relatedChapterId: 5,
    href: "/game/3",
  },
  {
    id: 4,
    title: "Scam Shield",
    summary: "Spot fraud messages and protect your money like a detective.",
    challenge: "Choose safe actions in real-world scam situations.",
    scenario:
      "You receive calls, links, and messages. Decide quickly: safe or risky?",
    winCondition: "Score at least 4/5 safe decisions.",
    difficulty: "Beginner",
    estimatedMinutes: 6,
    steps: [
      "Read each scenario.",
      "Choose safest action.",
      "Review your score and explanations.",
    ],
    scoreTips: [
      "Never share OTP/PIN.",
      "Verify through official channels.",
      "Pause before any urgent payment.",
    ],
    relatedChapterId: 10,
    href: "/game/4",
  },
  {
    id: 5,
    title: "Savings Sprint",
    summary: "Complete a 4-week mission to fund your goal in INR.",
    challenge: "Choose weekly actions that grow savings quickly.",
    scenario:
      "You want to save for exam fees and study tools in one month.",
    winCondition: "Reach INR 5,000 in 4 weeks.",
    difficulty: "Beginner",
    estimatedMinutes: 7,
    steps: [
      "Pick one action each week.",
      "Track total savings growth.",
      "Hit goal before week 5.",
    ],
    scoreTips: [
      "Choose income-boosting actions.",
      "Avoid impulse spending choices.",
      "Stay consistent each week.",
    ],
    relatedChapterId: 8,
    href: "/game/5",
  },
  {
    id: 6,
    title: "Side Hustle Studio",
    summary: "Run a mini business and grow profit through smart pricing.",
    challenge: "Balance price, sales volume, and costs for best monthly profit.",
    scenario:
      "You launch a small weekend service business and need to make it sustainable.",
    winCondition: "Earn at least INR 6,000 profit after costs.",
    difficulty: "Intermediate",
    estimatedMinutes: 9,
    steps: [
      "Set price and expected customers.",
      "Calculate revenue and costs.",
      "Adjust strategy for higher profit.",
    ],
    scoreTips: [
      "Do not underprice too much.",
      "Track all costs carefully.",
      "Improve value to attract repeat customers.",
    ],
    relatedChapterId: 11,
    href: "/game/6",
  },
];

const expandedChapterBlueprints = [
  {
    title: "Insurance Basics",
    summary: "Understand health, accident, and term insurance for family safety.",
    goal: "Learn how to compare coverage, premium, and claim process.",
    relatedGameId: 7,
  },
  {
    title: "Entrepreneurship Foundations",
    summary: "Turn a local idea into a simple business model with basic costing.",
    goal: "Build confidence to start a low-risk micro venture.",
    relatedGameId: 8,
  },
  {
    title: "Scholarship and Education Funding",
    summary: "Find and track scholarships to reduce education costs.",
    goal: "Create a repeatable application and document workflow.",
    relatedGameId: 9,
  },
  {
    title: "Household Financial Communication",
    summary: "Discuss money goals and tradeoffs at home without conflict.",
    goal: "Lead productive family money conversations using facts.",
    relatedGameId: 10,
  },
  {
    title: "Income Diversification",
    summary: "Design multiple small income streams to reduce dependence on one source.",
    goal: "Improve resilience through skill-based side earnings.",
    relatedGameId: 11,
  },
  {
    title: "Spending Psychology",
    summary: "Recognize triggers behind impulse purchases and emotional spending.",
    goal: "Replace reactive spending with intentional choices.",
    relatedGameId: 12,
  },
  {
    title: "Community Finance and SHGs",
    summary: "Use community savings groups safely and transparently.",
    goal: "Evaluate group discipline, trust, and record-keeping quality.",
    relatedGameId: 8,
  },
  {
    title: "Financial Leadership",
    summary: "Mentor peers and teach core financial habits in your community.",
    goal: "Convert your learning into practical leadership.",
    relatedGameId: 11,
  },
];

expandedChapterBlueprints.forEach((entry) => {
  const id = chapters.length + 1;
  chapters.push({
    id,
    title: entry.title,
    summary: entry.summary,
    goal: entry.goal,
    lessonBody: `${entry.summary} This lesson explains the idea in simple language and shows how it can be used in real life. Start by identifying where this topic appears in your own household or school routine. Then connect it to money choices you already make, even if the amounts are small. Good financial learning is not only theory. It is the habit of observing, planning, acting, and reviewing. In this chapter, focus on one repeatable action you can practice every week. If you make mistakes, treat them as information rather than failure. The goal is to become more aware, more confident, and more consistent. Over time, small improvements create stronger control over money. This chapter should help you move from understanding the concept to applying it in a way that fits your own life, responsibilities, and future goals.`,
    detailedNotes: [
      `Core concept: ${entry.summary}`,
      "Use a simple weekly tracker to make decisions based on real numbers.",
      "Review mistakes early and improve with small iterative changes.",
    ],
    keyTakeaways: [
      "Use evidence over assumptions.",
      "Create one repeatable weekly habit.",
      "Measure progress and adjust quickly.",
    ],
    checklist: [
      "Write one practical weekly action.",
      "Discuss your plan with a parent, mentor, or friend.",
      "Track outcomes at the end of each week.",
    ],
    quiz: [
      {
        id: `c${id}q1`,
        prompt: `What is the strongest first step in ${entry.title.toLowerCase()}?`,
        options: [
          "Track and review your current situation",
          "Make random decisions quickly",
          "Wait for perfect conditions",
        ],
        correctIndex: 0,
        explanation: "Tracking and review improve financial decisions over time.",
      },
      {
        id: `c${id}q2`,
        prompt: "Which habit improves outcomes the most?",
        options: ["Weekly review and adjustment", "No planning", "Ignoring results"],
        correctIndex: 0,
        explanation: "Regular review prevents drift and keeps plans practical.",
      },
    ],
    relatedGameId: entry.relatedGameId,
    href: `/chapter/${id}`,
  });
});

const expandedGameBlueprints = [
  {
    title: "Insurance Matchup",
    summary: "Pick the right insurance product for each family situation.",
    challenge: "Match needs with coverage without overspending premium.",
    scenario: "You compare multiple policies with different premiums and benefits.",
    winCondition: "Protect all key risks while keeping total premium affordable.",
    difficulty: "Beginner" as const,
    estimatedMinutes: 8,
    relatedChapterId: 13,
  },
  {
    title: "Startup Street",
    summary: "Test product pricing and unit economics for a micro-business.",
    challenge: "Keep revenue above costs while growing customer trust.",
    scenario: "You launch a small local service and optimize every week.",
    winCondition: "Reach stable monthly profit in 4 rounds.",
    difficulty: "Intermediate" as const,
    estimatedMinutes: 10,
    relatedChapterId: 14,
  },
  {
    title: "Scholarship Sprint",
    summary: "Prioritize applications by deadline, eligibility, and value.",
    challenge: "Maximize funding potential with limited weekly time.",
    scenario: "You can only complete a few applications each week.",
    winCondition: "Submit high-value eligible applications before deadlines.",
    difficulty: "Beginner" as const,
    estimatedMinutes: 7,
    relatedChapterId: 15,
  },
  {
    title: "Family Budget Council",
    summary: "Negotiate household priorities and align a shared budget.",
    challenge: "Protect essentials and reduce conflict through planning.",
    scenario: "Family members have competing priorities for limited money.",
    winCondition: "Finalize a balanced plan with emergency savings included.",
    difficulty: "Intermediate" as const,
    estimatedMinutes: 9,
    relatedChapterId: 16,
  },
  {
    title: "Income Ladder",
    summary: "Sequence skill upgrades and side gigs to grow monthly income.",
    challenge: "Choose tradeoffs between quick cash and long-term growth.",
    scenario: "You plan income strategy over a 6-month timeline.",
    winCondition: "Increase monthly earnings while maintaining study goals.",
    difficulty: "Intermediate" as const,
    estimatedMinutes: 9,
    relatedChapterId: 17,
  },
  {
    title: "Impulse Breaker",
    summary: "Handle emotional spending triggers through practical tactics.",
    challenge: "Protect your savings goal despite daily temptations.",
    scenario: "You face social pressure and flash-sale decisions each round.",
    winCondition: "Complete all rounds with spending under planned limit.",
    difficulty: "Beginner" as const,
    estimatedMinutes: 7,
    relatedChapterId: 18,
  },
  {
    title: "Market Storm",
    summary: "Rebalance a portfolio through inflation, panic selling, and interest-rate shocks.",
    challenge: "Protect long-term growth while surviving multiple market disruptions.",
    scenario: "Every round introduces a major macro event that changes asset risk and return expectations.",
    winCondition: "Finish six rounds above your target corpus with controlled drawdowns.",
    difficulty: "Advanced" as const,
    estimatedMinutes: 12,
    relatedChapterId: 7,
  },
  {
    title: "Debt Rescue",
    summary: "Stabilize a household facing overlapping EMIs, irregular income, and rising expenses.",
    challenge: "Prioritize repayments, avoid default, and rebuild emergency savings under pressure.",
    scenario: "You inherit a difficult cashflow situation and must choose which debt actions protect the family best.",
    winCondition: "End the simulation with no defaults, lower utilization, and a positive cash buffer.",
    difficulty: "Advanced" as const,
    estimatedMinutes: 11,
    relatedChapterId: 6,
  },
  {
    title: "Negotiation Table",
    summary: "Navigate salary, stipend, and freelance-rate negotiations across multiple offers.",
    challenge: "Compare full value, push back intelligently, and avoid accepting weak terms too early.",
    scenario: "You face timed offers with different pay, training, travel costs, and long-term growth tradeoffs.",
    winCondition: "Secure the strongest total-value outcome across all rounds.",
    difficulty: "Advanced" as const,
    estimatedMinutes: 10,
    relatedChapterId: 12,
  },
];

expandedGameBlueprints.forEach((entry) => {
  const id = games.length + 1;
  games.push({
    id,
    title: entry.title,
    summary: entry.summary,
    challenge: entry.challenge,
    scenario: entry.scenario,
    winCondition: entry.winCondition,
    difficulty: entry.difficulty,
    estimatedMinutes: entry.estimatedMinutes,
    steps: [
      "Read the round objective.",
      "Pick the best action from available choices.",
      "Review result and optimize for next round.",
    ],
    scoreTips: [
      "Prioritize long-term stability over short-term excitement.",
      "Use quick math before confirming any decision.",
      "Avoid emotional decisions under pressure.",
    ],
    relatedChapterId: entry.relatedChapterId,
    href: `/game/${id}`,
  });
});

export function getChapterById(id: number): Chapter | undefined {
  return chapters.find((chapter) => chapter.id === id);
}

export function getGameById(id: number): Game | undefined {
  return games.find((game) => game.id === id);
}

export function getChapterNavigation(id: number): { previous?: Chapter; next?: Chapter } {
  const index = chapters.findIndex((chapter) => chapter.id === id);
  if (index === -1) {
    return {};
  }

  return {
    previous: chapters[index - 1],
    next: chapters[index + 1],
  };
}

export function getGameNavigation(id: number): { previous?: Game; next?: Game } {
  const index = games.findIndex((game) => game.id === id);
  if (index === -1) {
    return {};
  }

  return {
    previous: games[index - 1],
    next: games[index + 1],
  };
}

export function getRelatedGameForChapter(chapterId: number): Game | undefined {
  const chapter = getChapterById(chapterId);
  if (!chapter) {
    return undefined;
  }

  return getGameById(chapter.relatedGameId);
}

export function getRelatedChapterForGame(gameId: number): Chapter | undefined {
  const game = getGameById(gameId);
  if (!game) {
    return undefined;
  }

  return getChapterById(game.relatedChapterId);
}
