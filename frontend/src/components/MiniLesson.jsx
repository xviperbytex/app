import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, ChevronDown, ChevronUp, Lightbulb, Target, CheckCircle } from 'lucide-react';

const MINI_LESSONS = {
  gpc: {
    title: 'GPC Recognition Mini Lesson',
    icon: '📝',
    color: 'cyan',
    objective: 'Help learner master instant grapheme-phoneme correspondence recognition',
    activities: [
      {
        title: 'Flash Card Drill',
        description: 'Use physical or digital flashcards showing individual graphemes. Show each card for 2-3 seconds and ask learner to say the sound.',
        tips: ['Start with 5 graphemes at a time', 'Mix known and unknown sounds', 'Celebrate immediate correct responses'],
      },
      {
        title: 'Sound Hunt',
        description: 'Give learner a specific sound (e.g., "s"). Ask them to find objects in the room that start with that sound.',
        tips: ['Make it a game with points', 'Use a timer for engagement', 'Allow learner to teach YOU a sound'],
      },
      {
        title: 'Sky Writing',
        description: 'Say a sound aloud and have learner "write" the letter in the air with large arm movements while repeating the sound.',
        tips: ['Helps with muscle memory', 'Engage multiple senses', 'Do it together for struggling sounds'],
      },
      {
        title: 'Sound Sort',
        description: 'Give learner picture cards and ask them to sort by initial sound. Focus on the graphemes they missed.',
        tips: ['Use real objects when possible', 'Start with 2-3 sounds only', 'Gradually increase complexity'],
      },
    ],
    practiceWords: ['s: sun, sat, sip', 'a: ant, apple, at', 't: tap, top, ten', 'p: pat, pen, pot'],
    reinforcement: 'Practice daily for 5-10 minutes. Mastery comes with repetition and multi-sensory engagement.',
  },
  blending: {
    title: 'Blending (CVC) Mini Lesson',
    icon: '🔤',
    color: 'indigo',
    objective: 'Teach learner to smoothly blend individual phonemes into complete words',
    activities: [
      {
        title: 'Robot Talk',
        description: 'Say words in "robot voice" with clear gaps between sounds (c...a...t). Learner repeats in robot voice, then says it "fast" (cat).',
        tips: ['Start with 2-phoneme words (at, it)', 'Use hand gestures to show blending', 'Make it fun with robot character'],
      },
      {
        title: 'Sound Buttons',
        description: 'Write a CVC word and put dots under each letter. Touch each dot while saying the sound, then slide finger under whole word while blending.',
        tips: ['Use Elkonin boxes for visual support', 'Start with continuous sounds (m, s, f)', 'Avoid stopping between sounds'],
      },
      {
        title: 'Blending Slide',
        description: 'Draw or use a slide visual. Learner says first sound at top, keeps saying it while "sliding" to next sound, creating smooth blend.',
        tips: ['Best for continuous consonants', 'Encourage "stretching" sounds', 'Model slowly first'],
      },
      {
        title: 'Word Building',
        description: 'Use letter tiles/magnets. Build a word together, sounding out each letter as you place it, then blend at the end.',
        tips: ['Change one letter at a time (cat→hat→hat→hot)', 'Let learner manipulate letters', 'Celebrate successes loudly'],
      },
    ],
    practiceWords: ['mat, sat, pat, rat', 'pin, tin, bin, win', 'dog, log, fog, hog'],
    reinforcement: 'Blending improves with practice. Focus on continuous consonants first (s, m, f, l, n, r).',
  },
  tricky: {
    title: 'Tricky Words Mini Lesson',
    icon: '⭐',
    color: 'purple',
    objective: 'Help learner memorize high-frequency words that cannot be fully decoded',
    activities: [
      {
        title: 'Tricky Word Flashcards',
        description: 'Show word card for 3 seconds. Learner reads it. If correct, it goes in "mastered" pile. If incorrect, review and try again.',
        tips: ['Focus on 1-2 words per session', 'Review daily', 'Use multi-sensory approaches'],
      },
      {
        title: 'Word Detective',
        description: 'Write the tricky word. Circle or highlight the "tricky part" (non-phonetic). Explain why it\'s tricky. Learner traces the tricky part.',
        tips: ['For "the": the "e" says "uh"', 'For "to": the "o" says "oo"', 'Make tricky parts colorful'],
      },
      {
        title: 'Sentence Building',
        description: 'Create simple sentences using the tricky word. Learner reads the sentence multiple times in different contexts.',
        tips: ['Use learner\'s name in sentences', 'Make sentences silly for engagement', 'Point to each word while reading'],
      },
      {
        title: 'Rainbow Writing',
        description: 'Learner writes the tricky word in multiple colors, saying each letter as they write. Repeat 5 times.',
        tips: ['Use different colored pencils/crayons', 'Say word aloud while writing', 'Display finished rainbow words'],
      },
    ],
    practiceWords: ['the: "the" cat, go to "the" park', 'to: go "to" bed, "to" the shop', 'I: "I" like, "I" can', 'no: "no" way, say "no"', 'go: "go" home, let\'s "go"'],
    reinforcement: 'Tricky words need repeated exposure. Use them in context daily and praise recognition.',
  },
  segmenting: {
    title: 'Segmenting/Encoding Mini Lesson',
    icon: '✍️',
    color: 'emerald',
    objective: 'Help learner hear individual phonemes in words and write corresponding graphemes',
    activities: [
      {
        title: 'Elkonin Boxes',
        description: 'Draw 3 boxes for CVC word. Say word slowly. Learner puts a counter in each box for each sound heard, then writes letters.',
        tips: ['Start with just counters (no writing)', 'Use consistent colored counters', 'Model first for new words'],
      },
      {
        title: 'Sound Counting',
        description: 'Say a CVC word. Learner holds up fingers for each sound they hear. Then they write the word.',
        tips: ['Start with 2-sound words', 'Use mirrors so learner sees mouth shapes', 'Clap or tap for each sound'],
      },
      {
        title: 'Dictation Practice',
        description: 'Dictate a CVC word. Learner says it back, segments it aloud (c-a-t), then writes it. Check together.',
        tips: ['Provide immediate feedback', 'Use word families (cat, hat, mat)', 'Start with words they can blend'],
      },
      {
        title: 'Sound Stretching',
        description: 'Say word slowly with learner. Stretch out each sound while pulling hands apart. Write one letter for each stretch.',
        tips: ['Physical movement aids memory', 'Exaggerate continuous sounds', 'Use arm movements dramatically'],
      },
    ],
    practiceWords: ['bat, cat, mat, sat', 'pin, tin, win, bin', 'hop, mop, pop, top'],
    reinforcement: 'Segmenting is the reverse of blending. Strong blending skills support segmenting. Practice both daily.',
  },
};

const MiniLesson = ({ area, onComplete }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [completedActivities, setCompletedActivities] = useState([]);

  const lesson = MINI_LESSONS[area];
  if (!lesson) return null;

  const toggleActivity = (index) => {
    if (completedActivities.includes(index)) {
      setCompletedActivities(completedActivities.filter(i => i !== index));
    } else {
      setCompletedActivities([...completedActivities, index]);
    }
  };

  const allActivitiesComplete = completedActivities.length === lesson.activities.length;

  const colorClasses = {
    cyan: 'border-cyan-300 bg-cyan-50',
    indigo: 'border-indigo-300 bg-indigo-50',
    purple: 'border-purple-300 bg-purple-50',
    emerald: 'border-emerald-300 bg-emerald-50',
  };

  const headerColorClasses = {
    cyan: 'from-cyan-100 to-cyan-50 text-cyan-900',
    indigo: 'from-indigo-100 to-indigo-50 text-indigo-900',
    purple: 'from-purple-100 to-purple-50 text-purple-900',
    emerald: 'from-emerald-100 to-emerald-50 text-emerald-900',
  };

  const buttonColorClasses = {
    cyan: 'bg-cyan-600 hover:bg-cyan-700',
    indigo: 'bg-indigo-600 hover:bg-indigo-700',
    purple: 'bg-purple-600 hover:bg-purple-700',
    emerald: 'bg-emerald-600 hover:bg-emerald-700',
  };

  return (
    <Card 
      className={`border-2 ${colorClasses[lesson.color]} shadow-lg`}
      data-testid={`mini-lesson-${area}`}
    >
      <CardHeader className={`bg-gradient-to-r ${headerColorClasses[lesson.color]} cursor-pointer`} onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{lesson.icon}</span>
            <div>
              <CardTitle className="text-lg">{lesson.title}</CardTitle>
              <CardDescription className="text-sm mt-1 text-gray-700">
                Click to {isExpanded ? 'hide' : 'view'} teaching activities
              </CardDescription>
            </div>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-700" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-700" />
          )}
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-6 space-y-6">
          {/* Objective */}
          <div className="flex items-start gap-3 p-4 bg-white rounded-lg border border-gray-200">
            <Target className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-gray-800 text-sm mb-1">Learning Objective</h4>
              <p className="text-sm text-gray-700">{lesson.objective}</p>
            </div>
          </div>

          {/* Activities */}
          <div>
            <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-600" />
              Teaching Activities
            </h4>
            <div className="space-y-3">
              {lesson.activities.map((activity, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    completedActivities.includes(index)
                      ? 'bg-green-50 border-green-300'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h5 className="font-semibold text-gray-800 text-base flex-1">
                      {index + 1}. {activity.title}
                    </h5>
                    <Button
                      size="sm"
                      variant={completedActivities.includes(index) ? "default" : "outline"}
                      onClick={() => toggleActivity(index)}
                      className={`shrink-0 ${
                        completedActivities.includes(index)
                          ? 'bg-green-600 hover:bg-green-700'
                          : ''
                      }`}
                      data-testid={`activity-complete-${area}-${index}`}
                    >
                      {completedActivities.includes(index) ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Done
                        </>
                      ) : (
                        'Mark Complete'
                      )}
                    </Button>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">{activity.description}</p>
                  <div className="bg-blue-50 p-3 rounded border border-blue-200">
                    <p className="text-xs font-semibold text-blue-900 mb-1">Teaching Tips:</p>
                    <ul className="text-xs text-blue-800 space-y-1">
                      {activity.tips.map((tip, tipIndex) => (
                        <li key={tipIndex} className="flex items-start gap-2">
                          <span className="text-blue-600 mt-0.5">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Practice Words */}
          <div className="bg-amber-50 p-4 rounded-lg border-2 border-amber-200">
            <h4 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Practice Words/Phrases
            </h4>
            <div className="space-y-1">
              {lesson.practiceWords.map((word, index) => (
                <p key={index} className="text-sm text-amber-900 font-mono bg-white px-3 py-2 rounded border border-amber-200">
                  {word}
                </p>
              ))}
            </div>
          </div>

          {/* Reinforcement */}
          <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-4 rounded-lg border-2 border-pink-200">
            <h4 className="font-semibold text-pink-900 mb-2">💪 Reinforcement Strategy</h4>
            <p className="text-sm text-pink-900">{lesson.reinforcement}</p>
          </div>

          {/* Complete Button */}
          {allActivitiesComplete && onComplete && (
            <div className="pt-4 border-t-2">
              <Button
                onClick={onComplete}
                className={`w-full ${buttonColorClasses[lesson.color]} text-white font-bold py-3`}
                data-testid={`lesson-complete-${area}`}
              >
                <CheckCircle className="w-5 h-5 mr-2" />
                Mark Lesson as Complete
              </Button>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
};

const MiniLessonsSection = ({ results, onLessonComplete }) => {
  const needsLessons = !results.gpc_mastery || !results.blending_mastery || !results.tricky_mastery || !results.segmenting_mastery;

  if (!needsLessons) {
    return null;
  }

  return (
    <div className="mt-8" data-testid="mini-lessons-section">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">📚 Recommended Mini Lessons</h3>
        <p className="text-gray-600">
          Use these targeted activities to help the learner achieve mastery in areas needing consolidation.
        </p>
      </div>

      <div className="space-y-4">
        {!results.gpc_mastery && (
          <MiniLesson area="gpc" onComplete={() => onLessonComplete?.('gpc')} />
        )}
        {!results.blending_mastery && (
          <MiniLesson area="blending" onComplete={() => onLessonComplete?.('blending')} />
        )}
        {!results.tricky_mastery && (
          <MiniLesson area="tricky" onComplete={() => onLessonComplete?.('tricky')} />
        )}
        {!results.segmenting_mastery && (
          <MiniLesson area="segmenting" onComplete={() => onLessonComplete?.('segmenting')} />
        )}
      </div>
    </div>
  );
};

export { MiniLesson, MiniLessonsSection };
export default MiniLesson;
