import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  games,
  getGameById,
  getGameNavigation,
  getRelatedChapterForGame,
} from "@/lib/content";
import { getDifficultyTone } from "@/lib/game-difficulty";
import { getCurrentUser, recordGameStudy } from "@/lib/users";
import { useAppPreferences } from "@/lib/preferences";

type GameScreenProps = {
  gameId: number;
};

type SavingsActionOption = {
  id: string;
  label: string;
  delta: number;
  week: number;
  featured?: boolean;
};

type SavingsChallengeConfig = {
  target: number;
  weeks: {
    title: string;
    helper: string;
  }[];
  pool: SavingsActionOption[];
};

const monthlyEventCosts = [1200, 1800, 900];

const roundReturns = [
  { equity: 0.11, debt: 0.05, cash: 0.03 },
  { equity: -0.06, debt: 0.04, cash: 0.03 },
  { equity: 0.09, debt: 0.05, cash: 0.03 },
  { equity: 0.02, debt: 0.04, cash: 0.03 },
  { equity: 0.08, debt: 0.05, cash: 0.03 },
];

const inflationTarget = 62000;

const scamScenarios = [
  {
    prompt: "You get a call saying your bank account will be blocked unless you share OTP now.",
    safeChoice: "Do not share OTP and call official bank helpline.",
    riskyChoice: "Share OTP to keep account active.",
    safeAnswer: true,
  },
  {
    prompt: "Message says scholarship amount is waiting. Link asks for full card details.",
    safeChoice: "Use official government portal to verify first.",
    riskyChoice: "Enter details quickly to claim money.",
    safeAnswer: true,
  },
  {
    prompt: "A friend asks to use your UPI PIN to send you money.",
    safeChoice: "Refuse and explain UPI PIN is private.",
    riskyChoice: "Share PIN because you trust your friend.",
    safeAnswer: true,
  },
  {
    prompt: "You receive a QR code and are told scanning will credit money to your account.",
    safeChoice: "Avoid scanning unknown QR and verify first.",
    riskyChoice: "Scan immediately to receive cash.",
    safeAnswer: true,
  },
  {
    prompt: "A fake customer support profile asks for remote access to fix wallet issue.",
    safeChoice: "Block and contact official support.",
    riskyChoice: "Install app and grant access.",
    safeAnswer: true,
  },
];

const defaultSavingsChallenge: SavingsChallengeConfig = {
  target: 5000,
  weeks: [
    {
      title: "Week 1: Quick cash start",
      helper: "Pick one action to begin your savings run strongly.",
    },
    {
      title: "Week 2: Build momentum",
      helper: "Choose between faster income and easier but smaller savings.",
    },
    {
      title: "Week 3: Smart earning",
      helper: "A better skill-based choice now gives stronger payoff.",
    },
    {
      title: "Week 4: Finish strong",
      helper: "Use your final week to push above the goal.",
    },
  ],
  pool: [
    { id: "teach_junior", label: "Teach a junior student", delta: 1400, week: 1, featured: true },
    { id: "sell_old_books", label: "Sell old books and notes", delta: 850, week: 1 },
    { id: "skip_treats", label: "Skip extra treats this week", delta: 450, week: 1 },
    { id: "help_home_shop", label: "Help at a home shop in the evening", delta: 950, week: 1 },
    { id: "impulse_buy", label: "Impulse buy after school", delta: -700, week: 1 },
    { id: "weekend_stall", label: "Help at a weekend stall", delta: 1550, week: 2, featured: true },
    { id: "design_notes", label: "Make and sell revision notes", delta: 1000, week: 2 },
    { id: "cut_delivery_costs", label: "Walk instead of using auto some days", delta: 500, week: 2 },
    { id: "pack_snacks", label: "Carry snacks from home all week", delta: 420, week: 2 },
    { id: "festival_spend", label: "Spend on an unplanned outing", delta: -800, week: 2 },
    { id: "craft_orders", label: "Take small craft/custom orders", delta: 1650, week: 3, featured: true },
    { id: "library_help", label: "Help organize a local tuition space", delta: 1150, week: 3 },
    { id: "home_snack_cut", label: "Cut snack spending again", delta: 450, week: 3 },
    { id: "phone_data_save", label: "Reduce extra mobile data usage", delta: 350, week: 3 },
    { id: "shopping_trigger", label: "Buy something on sale you do not need", delta: -900, week: 3 },
    { id: "holiday_batch", label: "Run a small holiday study batch", delta: 1700, week: 4, featured: true },
    { id: "resell_material", label: "Resell useful study material", delta: 1100, week: 4 },
    { id: "strict_budget", label: "Follow a strict zero-waste week", delta: 550, week: 4 },
    { id: "family_errands", label: "Earn by helping with paid family errands", delta: 900, week: 4 },
    { id: "peer_pressure", label: "Give in to social pressure spending", delta: -850, week: 4 },
  ],
};

const incomeLadderChallenge: SavingsChallengeConfig = {
  target: 6200,
  weeks: [
    {
      title: "Month 1: First side gig",
      helper: "Start with one practical income action.",
    },
    {
      title: "Month 2: Improve skill value",
      helper: "Better skills can raise rates or open better work.",
    },
    {
      title: "Month 3: Scale up",
      helper: "The goal now is to combine consistency and better-paying work.",
    },
    {
      title: "Month 4: Reach the target",
      helper: "Choose the strongest closing move to finish the ladder.",
    },
  ],
  pool: [
    { id: "basic_tutoring", label: "Tutor one school student", delta: 1300, week: 1, featured: true },
    { id: "homework_help", label: "Homework help for neighbors", delta: 900, week: 1 },
    { id: "save_travel", label: "Reduce unnecessary travel spend", delta: 400, week: 1 },
    { id: "data_entry_help", label: "Help with basic data entry for a shop", delta: 1100, week: 1 },
    { id: "random_spend", label: "Spend on a random purchase", delta: -650, week: 1 },
    { id: "small_batch", label: "Teach a small 3-person batch", delta: 1700, week: 2, featured: true },
    { id: "poster_design", label: "Design posters for a local shop", delta: 1250, week: 2 },
    { id: "reduce_data", label: "Trim extra mobile-data usage", delta: 350, week: 2 },
    { id: "festival_stall", label: "Help at a local weekend event stall", delta: 1450, week: 2 },
    { id: "fashion_spend", label: "Spend on a trend purchase", delta: -700, week: 2 },
    { id: "exam_prep", label: "Run exam prep sessions", delta: 1900, week: 3, featured: true },
    { id: "digital_help", label: "Help someone with digital forms", delta: 1350, week: 3 },
    { id: "meal_budget", label: "Tighten meal budget for the week", delta: 450, week: 3 },
    { id: "resume_help", label: "Help older students make resumes", delta: 1500, week: 3 },
    { id: "gift_spend", label: "Overspend on gifts", delta: -850, week: 3 },
    { id: "holiday_workshop", label: "Run a holiday learning workshop", delta: 2100, week: 4, featured: true },
    { id: "custom_notes", label: "Sell custom revision packs", delta: 1450, week: 4 },
    { id: "full_save_mode", label: "Keep a full save-only week", delta: 500, week: 4 },
    { id: "skill_demo", label: "Host a paid skill demo session", delta: 1650, week: 4 },
    { id: "celebration_spend", label: "Celebrate early and overspend", delta: -900, week: 4 },
  ],
};

function formatInr(value: number): string {
  return `INR ${Math.round(value).toLocaleString("en-IN")}`;
}

function shuffleOptions(options: SavingsActionOption[]): SavingsActionOption[] {
  const next = [...options];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }

  return next;
}

function buildSavingsWeekOptions(config: SavingsChallengeConfig): SavingsActionOption[][] {
  return config.weeks.map((_, weekIndex) => {
    const week = weekIndex + 1;
    const weeklyPool = config.pool.filter((option) => option.week === week);
    const featured = weeklyPool.find((option) => option.featured);
    const remaining = shuffleOptions(weeklyPool.filter((option) => !option.featured)).slice(0, 3);
    const selected = featured ? [featured, ...remaining] : shuffleOptions(weeklyPool).slice(0, 4);

    return shuffleOptions(selected);
  });
}

export function GameScreen({ gameId }: GameScreenProps) {
  const router = useRouter();
  const { commonStyles } = useAppPreferences();
  const game = getGameById(gameId);
  const relatedChapter = getRelatedChapterForGame(gameId);
  const { previous, next } = getGameNavigation(gameId);
  const difficultyTone = game ? getDifficultyTone(game.difficulty) : null;
  const savingsChallenge =
    game?.title === "Income Ladder" ? incomeLadderChallenge : defaultSavingsChallenge;

  const reveal = useRef(new Animated.Value(0)).current;

  const [income, setIncome] = useState("18000");
  const [essentials, setEssentials] = useState("7000");
  const [school, setSchool] = useState("3500");
  const [transport, setTransport] = useState("1800");
  const [savings, setSavings] = useState("3200");
  const [fun, setFun] = useState("1200");
  const [budgetResult, setBudgetResult] = useState("");

  const [investValue, setInvestValue] = useState(50000);
  const [roundIndex, setRoundIndex] = useState(0);
  const [equity, setEquity] = useState("50");
  const [debt, setDebt] = useState("35");
  const [cash, setCash] = useState("15");
  const [investResult, setInvestResult] = useState("");

  const [creditScore, setCreditScore] = useState(620);
  const [utilization, setUtilization] = useState(68);
  const [month, setMonth] = useState(1);
  const [creditResult, setCreditResult] = useState("");

  const [scamIndex, setScamIndex] = useState(0);
  const [scamScore, setScamScore] = useState(0);
  const [scamResult, setScamResult] = useState("");

  const [sprintWeek, setSprintWeek] = useState(1);
  const [sprintSavings, setSprintSavings] = useState(0);
  const [sprintResult, setSprintResult] = useState("");
  const [sprintWeekOptions, setSprintWeekOptions] = useState<SavingsActionOption[][]>([]);

  const [price, setPrice] = useState("220");
  const [units, setUnits] = useState("70");
  const [fixedCost, setFixedCost] = useState("3500");
  const [hustleResult, setHustleResult] = useState("");
  const [studyAwarded, setStudyAwarded] = useState(false);

  useEffect(() => {
    Animated.timing(reveal, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [reveal]);

  useEffect(() => {
    setSprintWeek(1);
    setSprintSavings(0);
    setSprintResult("");
    setStudyAwarded(false);
    setSprintWeekOptions(buildSavingsWeekOptions(savingsChallenge));
  }, [savingsChallenge, gameId]);

  const budgetNumbers = useMemo(() => {
    const data = [income, essentials, school, transport, savings, fun].map((item) => Number(item) || 0);

    return {
      income: data[0],
      essentials: data[1],
      school: data[2],
      transport: data[3],
      savings: data[4],
      fun: data[5],
    };
  }, [income, essentials, school, transport, savings, fun]);

  if (!game) {
    return (
      <View style={[commonStyles.screen, commonStyles.content]}>
        <Text style={commonStyles.title}>Game not found</Text>
      </View>
    );
  }

  const mechanicId = ((game.id - 1) % 6) + 1;

  const awardGameStudy = async () => {
    if (studyAwarded) {
      return;
    }

    const username = await getCurrentUser();
    if (!username) {
      return;
    }

    await recordGameStudy(username, game.id, game.estimatedMinutes);
    setStudyAwarded(true);
  };

  const playBudgetGame = () => {
    const totalSpend =
      budgetNumbers.essentials +
      budgetNumbers.school +
      budgetNumbers.transport +
      budgetNumbers.savings +
      budgetNumbers.fun;
    const eventCost = monthlyEventCosts[totalSpend % monthlyEventCosts.length];
    const finalBalance = budgetNumbers.income - totalSpend - eventCost;
    const savingsRate = budgetNumbers.income > 0 ? (budgetNumbers.savings / budgetNumbers.income) * 100 : 0;

    if (finalBalance >= 0 && savingsRate >= 15) {
      setBudgetResult(
        `Great month. Unexpected cost ${formatInr(eventCost)} managed. Savings rate: ${savingsRate.toFixed(1)}%. Final balance: ${formatInr(finalBalance)}.`,
      );
      void awardGameStudy();
      return;
    }

    setBudgetResult(
      `Month failed. After an unexpected ${formatInr(eventCost)}, final balance is ${formatInr(finalBalance)}. Rework optional spending and savings plan.`,
    );
    void awardGameStudy();
  };

  const playInvestRound = () => {
    if (roundIndex >= roundReturns.length) {
      return;
    }

    const e = Number(equity) || 0;
    const d = Number(debt) || 0;
    const c = Number(cash) || 0;
    const sum = e + d + c;

    if (sum !== 100) {
      setInvestResult("Allocation must total exactly 100%.");
      return;
    }

    const current = roundReturns[roundIndex];
    const weightedReturn = (e / 100) * current.equity + (d / 100) * current.debt + (c / 100) * current.cash;
    const newValue = Math.round(investValue * (1 + weightedReturn));

    setInvestValue(newValue);
    const nextRound = roundIndex + 1;
    setRoundIndex(nextRound);

    if (nextRound === roundReturns.length) {
      if (newValue >= inflationTarget) {
        setInvestResult(
          `You won. Final value ${formatInr(newValue)} beat target ${formatInr(inflationTarget)}.`,
        );
        void awardGameStudy();
      } else {
        setInvestResult(
          `Run complete. Final value ${formatInr(newValue)} is below target ${formatInr(inflationTarget)}.`,
        );
        void awardGameStudy();
      }
      return;
    }

    setInvestResult(`Round ${nextRound} complete. Portfolio is now ${formatInr(newValue)}.`);
  };

  const runCreditAction = (action: "pay_on_time" | "minimum_only" | "late" | "new_credit") => {
    if (month > 6) {
      return;
    }

    let scoreDelta = 0;
    let utilizationDelta = 0;

    if (action === "pay_on_time") {
      scoreDelta = 18;
      utilizationDelta = -8;
    }

    if (action === "minimum_only") {
      scoreDelta = 5;
      utilizationDelta = -2;
    }

    if (action === "late") {
      scoreDelta = -35;
      utilizationDelta = 4;
    }

    if (action === "new_credit") {
      scoreDelta = -12;
      utilizationDelta = -10;
    }

    const nextScore = Math.max(300, Math.min(850, creditScore + scoreDelta));
    const nextUtil = Math.max(5, Math.min(95, utilization + utilizationDelta));

    setCreditScore(nextScore);
    setUtilization(nextUtil);

    const nextMonth = month + 1;
    setMonth(nextMonth);

    if (nextMonth > 6) {
      if (nextScore >= 700 && nextUtil <= 30) {
        setCreditResult(`Success. Final score ${nextScore}, utilization ${nextUtil}%.`);
        void awardGameStudy();
      } else {
        setCreditResult(
          `Run complete. Final score ${nextScore}, utilization ${nextUtil}%. Target: 700+ and <=30%.`,
        );
        void awardGameStudy();
      }
      return;
    }

    setCreditResult(`Month ${nextMonth - 1} complete. Score ${nextScore}, utilization ${nextUtil}%.`);
  };

  const playScamChoice = (isSafeChoice: boolean) => {
    if (scamIndex >= scamScenarios.length) {
      return;
    }

    const scenario = scamScenarios[scamIndex];
    const nextScore = isSafeChoice === scenario.safeAnswer ? scamScore + 1 : scamScore;
    setScamScore(nextScore);

    const nextIndex = scamIndex + 1;
    setScamIndex(nextIndex);

    if (nextIndex === scamScenarios.length) {
      if (nextScore >= 4) {
        setScamResult(`Excellent. You scored ${nextScore}/5 and can spot most scam traps.`);
        void awardGameStudy();
      } else {
        setScamResult(`You scored ${nextScore}/5. Replay and improve your scam defense habits.`);
        void awardGameStudy();
      }
      return;
    }

    setScamResult(`Good. Move to scenario ${nextIndex + 1}.`);
  };

  const playSavingsAction = (actionId: string) => {
    if (sprintWeek > savingsChallenge.weeks.length) {
      return;
    }

    const currentWeek = savingsChallenge.weeks[sprintWeek - 1];
    const currentWeekOptions = sprintWeekOptions[sprintWeek - 1] ?? [];
    const selectedAction = currentWeekOptions.find((option) => option.id === actionId);
    if (!selectedAction) {
      return;
    }

    const nextTotal = sprintSavings + selectedAction.delta;
    const nextWeek = sprintWeek + 1;

    setSprintSavings(nextTotal);
    setSprintWeek(nextWeek);

    if (nextWeek > savingsChallenge.weeks.length) {
      if (nextTotal >= savingsChallenge.target) {
        setSprintResult(`Mission success. You saved ${formatInr(nextTotal)} in 4 weeks.`);
        void awardGameStudy();
      } else {
        setSprintResult(
          `Mission ended at ${formatInr(nextTotal)}. Goal was ${formatInr(savingsChallenge.target)}. Try stronger weekly choices.`,
        );
        void awardGameStudy();
      }
      return;
    }

    setSprintResult(
      `${currentWeek.title} complete. ${selectedAction.label} changed your total to ${formatInr(nextTotal)}.`,
    );
  };

  const playHustleGame = () => {
    const p = Number(price) || 0;
    const u = Number(units) || 0;
    const fixed = Number(fixedCost) || 0;

    const demandMultiplier = p > 300 ? 0.75 : p < 170 ? 1.15 : 1;
    const actualUnits = Math.max(0, Math.round(u * demandMultiplier));
    const variableCostPerUnit = 80;
    const revenue = p * actualUnits;
    const totalCost = fixed + actualUnits * variableCostPerUnit;
    const profit = revenue - totalCost;

    if (profit >= 6000) {
      setHustleResult(
        `Great run. Revenue ${formatInr(revenue)}, cost ${formatInr(totalCost)}, profit ${formatInr(profit)}.`,
      );
      void awardGameStudy();
      return;
    }

    setHustleResult(
      `Current profit ${formatInr(profit)}. Try better pricing or higher realistic demand to cross INR 6,000 profit.`,
    );
    void awardGameStudy();
  };

  const resetInvestment = () => {
    setInvestValue(50000);
    setRoundIndex(0);
    setInvestResult("");
    setStudyAwarded(false);
  };

  const resetCredit = () => {
    setCreditScore(620);
    setUtilization(68);
    setMonth(1);
    setCreditResult("");
    setStudyAwarded(false);
  };

  const resetScamGame = () => {
    setScamIndex(0);
    setScamScore(0);
    setScamResult("");
    setStudyAwarded(false);
  };

  const resetSavingsSprint = () => {
    setSprintWeek(1);
    setSprintSavings(0);
    setSprintResult("");
    setStudyAwarded(false);
    setSprintWeekOptions(buildSavingsWeekOptions(savingsChallenge));
  };

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
      <Animated.View
        style={{
          opacity: reveal,
          transform: [
            {
              translateY: reveal.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            },
          ],
        }}
      >
        <View style={commonStyles.heroCard}>
          <View style={commonStyles.badge}>
            <Text style={commonStyles.badgeText}>Game {game.id} of {games.length}</Text>
          </View>
          <Text style={commonStyles.title}>{game.title}</Text>
          <Text style={commonStyles.subtitle}>{game.summary}</Text>
          <View style={commonStyles.metaRow}>
            <View
              style={[
                commonStyles.metaPill,
                difficultyTone
                  ? {
                      backgroundColor: difficultyTone.backgroundColor,
                      borderColor: difficultyTone.borderColor,
                    }
                  : null,
              ]}
            >
              <Text
                style={[
                  commonStyles.metaPillText,
                  difficultyTone ? { color: difficultyTone.textColor } : null,
                ]}
              >
                {game.difficulty}
              </Text>
            </View>
            <View style={commonStyles.metaPill}>
              <Text style={commonStyles.metaPillText}>{game.estimatedMinutes} min</Text>
            </View>
          </View>
        </View>
      </Animated.View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Scenario</Text>
        <Text style={commonStyles.cardText}>{game.scenario}</Text>
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Challenge</Text>
        <Text style={commonStyles.cardText}>{game.challenge}</Text>
      </View>

      {mechanicId === 1 ? (
        <View style={commonStyles.card}>
          <Text style={commonStyles.sectionTitle}>Play: Monthly Budgeter</Text>
          <Text style={commonStyles.cardText}>Plan your monthly budget in INR.</Text>

          <TextInput style={commonStyles.input} value={income} onChangeText={setIncome} placeholder="Income (INR)" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />
          <TextInput style={commonStyles.input} value={essentials} onChangeText={setEssentials} placeholder="Essentials (INR)" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />
          <TextInput style={commonStyles.input} value={school} onChangeText={setSchool} placeholder="School (INR)" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />
          <TextInput style={commonStyles.input} value={transport} onChangeText={setTransport} placeholder="Transport (INR)" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />
          <TextInput style={commonStyles.input} value={savings} onChangeText={setSavings} placeholder="Savings (INR)" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />
          <TextInput style={commonStyles.input} value={fun} onChangeText={setFun} placeholder="Optional spending (INR)" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />

          <TouchableOpacity style={commonStyles.button} onPress={playBudgetGame}>
            <Text style={commonStyles.buttonText}>Run Month</Text>
          </TouchableOpacity>

          {budgetResult ? <Text style={commonStyles.cardText}>{budgetResult}</Text> : null}
        </View>
      ) : null}

      {mechanicId === 2 ? (
        <View style={commonStyles.card}>
          <Text style={commonStyles.sectionTitle}>Play: Allocation Rounds</Text>
          <Text style={commonStyles.cardText}>Set percentages that total 100.</Text>

          <Text style={commonStyles.cardText}>Current value: {formatInr(investValue)}</Text>
          <Text style={commonStyles.cardText}>Round: {Math.min(roundIndex + 1, 5)} / 5</Text>

          <TextInput style={commonStyles.input} value={equity} onChangeText={setEquity} placeholder="Equity %" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />
          <TextInput style={commonStyles.input} value={debt} onChangeText={setDebt} placeholder="Debt %" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />
          <TextInput style={commonStyles.input} value={cash} onChangeText={setCash} placeholder="Cash %" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />

          <View style={commonStyles.buttonRow}>
            <TouchableOpacity style={commonStyles.button} onPress={playInvestRound}>
              <Text style={commonStyles.buttonText}>Play Round</Text>
            </TouchableOpacity>
            <TouchableOpacity style={commonStyles.outlineButton} onPress={resetInvestment}>
              <Text style={commonStyles.outlineButtonText}>Reset</Text>
            </TouchableOpacity>
          </View>

          {investResult ? <Text style={commonStyles.cardText}>{investResult}</Text> : null}
        </View>
      ) : null}

      {mechanicId === 3 ? (
        <View style={commonStyles.card}>
          <Text style={commonStyles.sectionTitle}>Play: Credit Decisions</Text>
          <Text style={commonStyles.cardText}>Choose one action each month for 6 months.</Text>

          <Text style={commonStyles.cardText}>Month: {Math.min(month, 6)} / 6</Text>
          <Text style={commonStyles.cardText}>Score: {creditScore}</Text>
          <Text style={commonStyles.cardText}>Utilization: {utilization}%</Text>

          <View style={commonStyles.buttonRow}>
            <TouchableOpacity style={commonStyles.miniButton} onPress={() => runCreditAction("pay_on_time")}>
              <Text style={commonStyles.miniButtonText}>Pay On Time</Text>
            </TouchableOpacity>
            <TouchableOpacity style={commonStyles.miniButton} onPress={() => runCreditAction("minimum_only")}>
              <Text style={commonStyles.miniButtonText}>Minimum Only</Text>
            </TouchableOpacity>
            <TouchableOpacity style={commonStyles.miniButton} onPress={() => runCreditAction("late")}>
              <Text style={commonStyles.miniButtonText}>Late Payment</Text>
            </TouchableOpacity>
            <TouchableOpacity style={commonStyles.miniButton} onPress={() => runCreditAction("new_credit")}>
              <Text style={commonStyles.miniButtonText}>New Credit</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={commonStyles.outlineButton} onPress={resetCredit}>
            <Text style={commonStyles.outlineButtonText}>Reset Challenge</Text>
          </TouchableOpacity>

          {creditResult ? <Text style={commonStyles.cardText}>{creditResult}</Text> : null}
        </View>
      ) : null}

      {mechanicId === 4 ? (
        <View style={commonStyles.card}>
          <Text style={commonStyles.sectionTitle}>Play: Scam Shield</Text>
          {scamIndex < scamScenarios.length ? (
            <>
              <Text style={commonStyles.cardText}>Scenario {scamIndex + 1}/5</Text>
              <Text style={commonStyles.cardText}>{scamScenarios[scamIndex].prompt}</Text>

              <TouchableOpacity style={commonStyles.button} onPress={() => playScamChoice(true)}>
                <Text style={commonStyles.buttonText}>{scamScenarios[scamIndex].safeChoice}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={commonStyles.outlineButton} onPress={() => playScamChoice(false)}>
                <Text style={commonStyles.outlineButtonText}>{scamScenarios[scamIndex].riskyChoice}</Text>
              </TouchableOpacity>
            </>
          ) : null}

          <Text style={commonStyles.cardText}>Score: {scamScore}/5</Text>
          {scamResult ? <Text style={commonStyles.cardText}>{scamResult}</Text> : null}

          <TouchableOpacity style={commonStyles.outlineButton} onPress={resetScamGame}>
            <Text style={commonStyles.outlineButtonText}>Replay Scam Shield</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {mechanicId === 5 ? (
        <View style={commonStyles.card}>
          <Text style={commonStyles.sectionTitle}>
            {game.title === "Income Ladder" ? "Play: Income Ladder" : "Play: Savings Sprint"}
          </Text>
          <Text style={commonStyles.cardText}>
            Choose one action each week. Goal: {formatInr(savingsChallenge.target)} in{" "}
            {savingsChallenge.weeks.length} weeks.
          </Text>
          <Text style={commonStyles.cardText}>
            Week: {Math.min(sprintWeek, savingsChallenge.weeks.length)} / {savingsChallenge.weeks.length}
          </Text>
          <Text style={commonStyles.cardText}>Total: {formatInr(sprintSavings)}</Text>
          {sprintWeek <= savingsChallenge.weeks.length ? (
            <>
              <Text style={commonStyles.sectionTitle}>{savingsChallenge.weeks[sprintWeek - 1].title}</Text>
              <Text style={commonStyles.cardText}>{savingsChallenge.weeks[sprintWeek - 1].helper}</Text>
            </>
          ) : null}

          <View style={commonStyles.buttonRow}>
            {sprintWeek <= savingsChallenge.weeks.length
              ? (sprintWeekOptions[sprintWeek - 1] ?? []).map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={commonStyles.miniButton}
                    onPress={() => playSavingsAction(option.id)}
                  >
                    <Text style={commonStyles.miniButtonText}>
                      {option.label} ({option.delta >= 0 ? "+" : ""}
                      {formatInr(option.delta)})
                    </Text>
                  </TouchableOpacity>
                ))
              : null}
          </View>

          {sprintResult ? <Text style={commonStyles.cardText}>{sprintResult}</Text> : null}

          <TouchableOpacity style={commonStyles.outlineButton} onPress={resetSavingsSprint}>
            <Text style={commonStyles.outlineButtonText}>Reset Sprint</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {mechanicId === 6 ? (
        <View style={commonStyles.card}>
          <Text style={commonStyles.sectionTitle}>Play: Side Hustle Studio</Text>
          <Text style={commonStyles.cardText}>Tune price, customers, and costs to maximize monthly profit.</Text>

          <TextInput style={commonStyles.input} value={price} onChangeText={setPrice} placeholder="Price per service (INR)" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />
          <TextInput style={commonStyles.input} value={units} onChangeText={setUnits} placeholder="Expected customers" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />
          <TextInput style={commonStyles.input} value={fixedCost} onChangeText={setFixedCost} placeholder="Fixed monthly cost (INR)" keyboardType="number-pad" placeholderTextColor="#6b8aa8" />

          <TouchableOpacity style={commonStyles.button} onPress={playHustleGame}>
            <Text style={commonStyles.buttonText}>Simulate Month</Text>
          </TouchableOpacity>

          {hustleResult ? <Text style={commonStyles.cardText}>{hustleResult}</Text> : null}
        </View>
      ) : null}

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>How To Play</Text>
        {game.steps.map((item) => (
          <Text key={item} style={commonStyles.listItem}>
            - {item}
          </Text>
        ))}
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Scoring Tips</Text>
        {game.scoreTips.map((item) => (
          <Text key={item} style={commonStyles.listItem}>
            - {item}
          </Text>
        ))}
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Win Condition</Text>
        <Text style={commonStyles.cardText}>{game.winCondition}</Text>
      </View>

      <TouchableOpacity style={commonStyles.button} onPress={() => router.push("/games")}>
        <Text style={commonStyles.buttonText}>Back To Games</Text>
      </TouchableOpacity>

      {relatedChapter ? (
        <TouchableOpacity
          style={commonStyles.outlineButton}
          onPress={() => router.push(relatedChapter.href)}
        >
          <Text style={commonStyles.outlineButtonText}>Study {relatedChapter.title}</Text>
        </TouchableOpacity>
      ) : null}

      <View style={commonStyles.buttonRow}>
        {previous ? (
          <TouchableOpacity style={commonStyles.miniButton} onPress={() => router.push(previous.href)}>
            <Text style={commonStyles.miniButtonText}>Previous Game</Text>
          </TouchableOpacity>
        ) : null}
        {next ? (
          <TouchableOpacity style={commonStyles.miniButton} onPress={() => router.push(next.href)}>
            <Text style={commonStyles.miniButtonText}>Next Game</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </ScrollView>
  );
}
