import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, ScrollView, Text, TouchableOpacity, View } from "react-native";
import {
  chapters,
  getChapterById,
  getChapterNavigation,
  getRelatedGameForChapter,
  type QuizQuestion,
} from "@/lib/content";
import { getCurrentUser, recordChapterStudy } from "@/lib/users";
import { useAppPreferences } from "@/lib/preferences";

type ChapterScreenProps = {
  chapterId: number;
};

export function ChapterScreen({ chapterId }: ChapterScreenProps) {
  const router = useRouter();
  const { commonStyles } = useAppPreferences();
  const chapter = getChapterById(chapterId);
  const relatedGame = getRelatedGameForChapter(chapterId);
  const { previous, next } = getChapterNavigation(chapterId);

  const reveal = useRef(new Animated.Value(0)).current;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [resultMessage, setResultMessage] = useState("");

  useEffect(() => {
    Animated.timing(reveal, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [reveal]);

  const score = useMemo(() => {
    if (!chapter) {
      return 0;
    }

    return chapter.quiz.reduce((total, question) => {
      return total + (answers[question.id] === question.correctIndex ? 1 : 0);
    }, 0);
  }, [answers, chapter]);

  const lessonParagraphs = useMemo(() => {
    if (!chapter) {
      return [];
    }

    const paragraphOne = chapter.lessonBody;
    const paragraphTwo = `In practice, this chapter is about ${chapter.goal.toLowerCase()}. Focus on these core ideas: ${chapter.keyTakeaways.join(", ").toLowerCase()}.`;
    const paragraphThree = `To turn this lesson into action, start with small steps. Use this chapter’s checklist as a weekly routine: ${chapter.checklist.join(", ").toLowerCase()}.`;

    return [paragraphOne, paragraphTwo, paragraphThree];
  }, [chapter]);

  if (!chapter) {
    return (
      <View style={[commonStyles.screen, commonStyles.content]}>
        <Text style={commonStyles.title}>Chapter not found</Text>
      </View>
    );
  }

  const allAnswered = chapter.quiz.every((question) => answers[question.id] !== undefined);

  const selectAnswer = (question: QuizQuestion, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }));
  };

  const submitChapterTest = async () => {
    if (submitted) {
      return;
    }

    setSubmitted(true);

    const perfectScore = score === chapter.quiz.length;
    const oneWrong = score === chapter.quiz.length - 1;
    const minutes = perfectScore ? 10 : oneWrong ? 5 : 2;

    const username = await getCurrentUser();
    if (!username) {
      setResultMessage(`Score saved locally. You earned ${minutes} study minutes, but sign in to add them to the leaderboard.`);
      return;
    }

    await recordChapterStudy(username, chapter.id, minutes);
    setResultMessage(`+${minutes} study minutes added to your leaderboard profile.`);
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
            <Text style={commonStyles.badgeText}>Chapter {chapter.id} of {chapters.length}</Text>
          </View>
          <Text style={commonStyles.title}>{chapter.title}</Text>
          <Text style={commonStyles.subtitle}>{chapter.summary}</Text>
          <View style={commonStyles.metaRow}>
            <View style={commonStyles.metaPill}>
              <Text style={commonStyles.metaPillText}>Goal Focus</Text>
            </View>
          </View>
        </View>
      </Animated.View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Learning Goal</Text>
        <Text style={commonStyles.cardText}>{chapter.goal}</Text>
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Lesson</Text>
        {lessonParagraphs.map((paragraph) => (
          <Text key={paragraph} style={commonStyles.paragraphText}>
            {paragraph}
          </Text>
        ))}
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Study Points</Text>
        {chapter.detailedNotes.map((item) => (
          <Text key={item} style={commonStyles.pointText}>
            • {item}
          </Text>
        ))}
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Key Takeaways</Text>
        {chapter.keyTakeaways.map((item) => (
          <Text key={item} style={commonStyles.pointText}>
            • {item}
          </Text>
        ))}
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Action Checklist</Text>
        {chapter.checklist.map((item) => (
          <Text key={item} style={commonStyles.pointText}>
            • {item}
          </Text>
        ))}
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Chapter Test</Text>
        <Text style={commonStyles.cardText}>Answer all questions, then submit to get your score.</Text>

        {chapter.quiz.map((question) => (
          <View key={question.id} style={commonStyles.quizBlock}>
            <Text style={commonStyles.quizQuestion}>{question.prompt}</Text>
            {question.options.map((option, index) => {
              const selected = answers[question.id] === index;
              const isCorrect = index === question.correctIndex;
              const showCorrect = submitted && isCorrect;
              const showWrong = submitted && selected && !isCorrect;

              return (
                <TouchableOpacity
                  key={option}
                  style={[
                    commonStyles.quizOption,
                    selected ? commonStyles.quizOptionSelected : null,
                    showCorrect ? commonStyles.quizOptionCorrect : null,
                    showWrong ? commonStyles.quizOptionWrong : null,
                  ]}
                  onPress={() => selectAnswer(question, index)}
                >
                  <Text style={commonStyles.quizOptionText}>{option}</Text>
                </TouchableOpacity>
              );
            })}

            {submitted ? (
              <Text style={commonStyles.quizExplanation}>{question.explanation}</Text>
            ) : null}
          </View>
        ))}

        <TouchableOpacity
          style={[commonStyles.button, !allAnswered ? commonStyles.buttonDisabled : null]}
          disabled={!allAnswered}
          onPress={submitChapterTest}
        >
          <Text style={commonStyles.buttonText}>Submit Test</Text>
        </TouchableOpacity>

        {submitted ? (
          <Text style={commonStyles.cardText}>
            Score: {score}/{chapter.quiz.length}
          </Text>
        ) : null}
        {resultMessage ? <Text style={commonStyles.successText}>{resultMessage}</Text> : null}
      </View>

      <TouchableOpacity style={commonStyles.button} onPress={() => router.push("/learning")}>
        <Text style={commonStyles.buttonText}>Back To Learning Path</Text>
      </TouchableOpacity>

      {relatedGame ? (
        <TouchableOpacity style={commonStyles.outlineButton} onPress={() => router.push(relatedGame.href)}>
          <Text style={commonStyles.outlineButtonText}>Practice In {relatedGame.title}</Text>
        </TouchableOpacity>
      ) : null}

      <View style={commonStyles.buttonRow}>
        {previous ? (
          <TouchableOpacity style={commonStyles.miniButton} onPress={() => router.push(previous.href)}>
            <Text style={commonStyles.miniButtonText}>Previous Chapter</Text>
          </TouchableOpacity>
        ) : null}
        {next ? (
          <TouchableOpacity style={commonStyles.miniButton} onPress={() => router.push(next.href)}>
            <Text style={commonStyles.miniButtonText}>Next Chapter</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </ScrollView>
  );
}
