import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ClipboardList, Save, List } from 'lucide-react';
import ExamplesCarousel from '@/components/ExamplesCarousel';
import { MiniLessonsSection } from '@/components/MiniLesson';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Example data for assessments
const GPC_EXAMPLES = [
  { display: 's', description: 'Letter sound "s" as in sun' },
  { display: 'a', description: 'Letter sound "a" as in apple' },
  { display: 't', description: 'Letter sound "t" as in tap' },
  { display: 'p', description: 'Letter sound "p" as in pin' },
  { display: 'i', description: 'Letter sound "i" as in ink' },
  { display: 'n', description: 'Letter sound "n" as in net' },
  { display: 'm', description: 'Letter sound "m" as in mat' },
  { display: 'd', description: 'Letter sound "d" as in dog' },
  { display: 'g', description: 'Letter sound "g" as in got' },
  { display: 'o', description: 'Letter sound "o" as in orange' },
  { display: 'c', description: 'Letter sound "c" as in cat' },
  { display: 'k', description: 'Letter sound "k" as in kit' },
  { display: 'e', description: 'Letter sound "e" as in egg' },
  { display: 'u', description: 'Letter sound "u" as in up' },
  { display: 'r', description: 'Letter sound "r" as in rat' },
  { display: 'h', description: 'Letter sound "h" as in hat' },
  { display: 'b', description: 'Letter sound "b" as in bat' },
  { display: 'f', description: 'Letter sound "f" as in fan' },
  { display: 'l', description: 'Letter sound "l" as in lap' },
  { display: 'ss', description: 'Double s sound as in hiss' },
  { display: 'ff', description: 'Double f sound as in puff' },
  { display: 'll', description: 'Double l sound as in bell' },
  { display: 'zz', description: 'Double z sound as in buzz' },
];

const BLENDING_EXAMPLES = [
  { display: 'pat', description: 'p-a-t → pat (to touch gently)' },
  { display: 'sip', description: 's-i-p → sip (to drink slowly)' },
  { display: 'cat', description: 'c-a-t → cat (an animal)' },
  { display: 'dog', description: 'd-o-g → dog (an animal)' },
  { display: 'sun', description: 's-u-n → sun (in the sky)' },
  { display: 'mat', description: 'm-a-t → mat (to wipe feet on)' },
  { display: 'pig', description: 'p-i-g → pig (an animal)' },
  { display: 'hat', description: 'h-a-t → hat (worn on head)' },
  { display: 'bed', description: 'b-e-d → bed (for sleeping)' },
  { display: 'hop', description: 'h-o-p → hop (to jump)' },
];

const TRICKY_WORDS = [
  { display: 'the', description: 'High frequency word - "the"' },
  { display: 'to', description: 'High frequency word - "to"' },
  { display: 'I', description: 'High frequency word - "I"' },
  { display: 'no', description: 'High frequency word - "no"' },
  { display: 'go', description: 'High frequency word - "go"' },
];

const SEGMENTING_EXAMPLES = [
  { display: 's-a-t', description: 'Dictate "sat" → learner writes s-a-t' },
  { display: 'p-i-n', description: 'Dictate "pin" → learner writes p-i-n' },
  { display: 'c-a-t', description: 'Dictate "cat" → learner writes c-a-t' },
  { display: 'd-o-g', description: 'Dictate "dog" → learner writes d-o-g' },
  { display: 'r-u-n', description: 'Dictate "run" → learner writes r-u-n' },
  { display: 'h-o-t', description: 'Dictate "hot" → learner writes h-o-t' },
  { display: 'b-i-g', description: 'Dictate "big" → learner writes b-i-g' },
  { display: 'm-u-d', description: 'Dictate "mud" → learner writes m-u-d' },
  { display: 't-o-p', description: 'Dictate "top" → learner writes t-o-p' },
  { display: 'n-e-t', description: 'Dictate "net" → learner writes n-e-t' },
];

const AssessmentForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    student_name: '',
    assessment_date: new Date().toISOString().split('T')[0],
    fine_motor: {
      grip: false,
      slope: false,
      formation: false,
    },
    literacy_scores: {
      gpc_score: 0,
      gpc_total: 23,
      blending_score: 0,
      blending_total: 10,
      tricky_score: 0,
      tricky_total: 5,
      segmenting_score: 0,
      segmenting_total: 10,
    },
    assessor_notes: '',
  });

  const [results, setResults] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [completedLessons, setCompletedLessons] = useState([]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (field) => {
    setFormData((prev) => ({
      ...prev,
      fine_motor: {
        ...prev.fine_motor,
        [field]: !prev.fine_motor[field],
      },
    }));
  };

  const handleScoreChange = (field, value) => {
    const numValue = parseInt(value) || 0;
    setFormData((prev) => ({
      ...prev,
      literacy_scores: {
        ...prev.literacy_scores,
        [field]: numValue,
      },
    }));
  };

  const calculateMastery = () => {
    const threshold = 80;
    const { literacy_scores } = formData;

    const gpc_percentage = (literacy_scores.gpc_score / literacy_scores.gpc_total) * 100;
    const blending_percentage =
      literacy_scores.blending_total > 0
        ? (literacy_scores.blending_score / literacy_scores.blending_total) * 100
        : 0;
    const tricky_percentage = (literacy_scores.tricky_score / literacy_scores.tricky_total) * 100;
    const segmenting_percentage =
      literacy_scores.segmenting_total > 0
        ? (literacy_scores.segmenting_score / literacy_scores.segmenting_total) * 100
        : 0;

    const gpc_mastery = gpc_percentage >= threshold;
    const blending_mastery = blending_percentage >= threshold;
    const tricky_mastery = tricky_percentage >= threshold;
    const segmenting_mastery = segmenting_percentage >= threshold;

    const overall_mastery = gpc_mastery && blending_mastery && tricky_mastery && segmenting_mastery;

    const calculatedResults = {
      gpc_percentage: parseFloat(gpc_percentage.toFixed(1)),
      gpc_mastery,
      blending_percentage: parseFloat(blending_percentage.toFixed(1)),
      blending_mastery,
      tricky_percentage: parseFloat(tricky_percentage.toFixed(1)),
      tricky_mastery,
      segmenting_percentage: parseFloat(segmenting_percentage.toFixed(1)),
      segmenting_mastery,
      overall_mastery,
    };

    setResults(calculatedResults);
    setShowResults(true);

    // Scroll to results
    setTimeout(() => {
      document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleLessonComplete = (lessonArea) => {
    setCompletedLessons((prev) => [...prev, lessonArea]);
    toast.success(`${lessonArea.toUpperCase()} mini lesson completed!`);
  };

  const saveAssessment = async () => {
    if (!formData.student_name) {
      toast.error('Please enter the learner\'s name');
      return;
    }

    if (!results) {
      toast.error('Please calculate mastery before saving');
      return;
    }

    try {
      const payload = {
        ...formData,
        results,
      };

      await axios.post(`${API}/assessments`, payload);
      toast.success('Assessment saved successfully!');
      
      // Reset form
      setTimeout(() => {
        setFormData({
          student_name: '',
          assessment_date: new Date().toISOString().split('T')[0],
          fine_motor: { grip: false, slope: false, formation: false },
          literacy_scores: {
            gpc_score: 0,
            gpc_total: 23,
            blending_score: 0,
            blending_total: 10,
            tricky_score: 0,
            tricky_total: 5,
            segmenting_score: 0,
            segmenting_total: 10,
          },
          assessor_notes: '',
        });
        setResults(null);
        setShowResults(false);
        setCompletedLessons([]);
      }, 1500);
    } catch (error) {
      console.error('Error saving assessment:', error);
      toast.error('Failed to save assessment');
    }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <ClipboardList className="w-10 h-10 text-cyan-600" />
            <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
              Phonics Pre-Intervention Diagnostic
            </h1>
          </div>
          <p className="text-base text-gray-600 max-w-2xl mx-auto">
            Based on the Accelerated Phonics Mastery Plan. Use this form to record the learner's performance.
          </p>
          <Button
            data-testid="view-assessments-btn"
            onClick={() => navigate('/assessments')}
            variant="outline"
            className="mt-4"
          >
            <List className="w-4 h-4 mr-2" />
            View All Assessments
          </Button>
        </div>

        {/* Learner Information */}
        <Card className="mb-6 shadow-lg border-cyan-100" data-testid="learner-info-card">
          <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50">
            <CardTitle className="text-xl text-cyan-900">Learner Information</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="student_name" className="text-gray-700 font-medium">
                  Learner's Name *
                </Label>
                <Input
                  data-testid="student-name-input"
                  id="student_name"
                  name="student_name"
                  value={formData.student_name}
                  onChange={handleInputChange}
                  className="mt-1.5 border-gray-300 focus:border-cyan-500 focus:ring-cyan-500"
                  placeholder="Enter learner's name"
                />
              </div>
              <div>
                <Label htmlFor="assessment_date" className="text-gray-700 font-medium">
                  Date of Assessment
                </Label>
                <Input
                  data-testid="assessment-date-input"
                  id="assessment_date"
                  name="assessment_date"
                  type="date"
                  value={formData.assessment_date}
                  onChange={handleInputChange}
                  className="mt-1.5 border-gray-300 focus:border-cyan-500 focus:ring-cyan-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fine Motor Readiness */}
        <Card className="mb-6 shadow-lg border-blue-100" data-testid="fine-motor-card">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="text-xl text-blue-900">1. Fine Motor Readiness Check</CardTitle>
            <CardDescription className="text-sm">
              Assessor must observe the learner using the mandatory ergonomic aids.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Checkbox
                  data-testid="grip-checkbox"
                  id="grip"
                  checked={formData.fine_motor.grip}
                  onCheckedChange={() => handleCheckboxChange('grip')}
                  className="mt-0.5"
                />
                <label htmlFor="grip" className="text-gray-700 cursor-pointer leading-relaxed">
                  Learner demonstrates a sustainable pencil grip (using ergonomic aid).
                </label>
              </div>
              <div className="flex items-start space-x-3">
                <Checkbox
                  data-testid="slope-checkbox"
                  id="slope"
                  checked={formData.fine_motor.slope}
                  onCheckedChange={() => handleCheckboxChange('slope')}
                  className="mt-0.5"
                />
                <label htmlFor="slope" className="text-gray-700 cursor-pointer leading-relaxed">
                  Learner is using the Slanted Writing Slope correctly.
                </label>
              </div>
              <div className="flex items-start space-x-3">
                <Checkbox
                  data-testid="formation-checkbox"
                  id="formation"
                  checked={formData.fine_motor.formation}
                  onCheckedChange={() => handleCheckboxChange('formation')}
                  className="mt-0.5"
                />
                <label htmlFor="formation" className="text-gray-700 cursor-pointer leading-relaxed">
                  Letter formation is legible and consistent (when using aids).
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Literacy Assessment */}
        <Card className="mb-6 shadow-lg border-indigo-100" data-testid="literacy-assessment-card">
          <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50">
            <CardTitle className="text-xl text-indigo-900">
              2. Foundational Literacy Assessment (Level 2 Baseline)
            </CardTitle>
            <CardDescription>
              The target accuracy for Level 2 mastery is{' '}
              <strong className="text-indigo-700 text-base">80%</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-6">
              {/* GPC Recognition */}
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <Label className="text-base font-semibold text-gray-800">
                  Reading: GPC Recognition (Instant Recall)
                </Label>
                <p className="text-sm text-gray-600 mt-1 mb-3">
                  Assessor shows graphemes for Level 2 GPCs. Show learner each grapheme and ask for the sound.
                </p>
                <ExamplesCarousel 
                  items={GPC_EXAMPLES} 
                  title="GPC Grapheme" 
                  type="grapheme"
                />
                <div className="flex items-center gap-3 mt-3">
                  <Input
                    data-testid="gpc-score-input"
                    type="number"
                    min="0"
                    max="23"
                    value={formData.literacy_scores.gpc_score}
                    onChange={(e) => handleScoreChange('gpc_score', e.target.value)}
                    className="w-24 border-gray-300 focus:border-indigo-500"
                    placeholder="0"
                  />
                  <span className="text-gray-600 font-medium">/ 23</span>
                </div>
              </div>

              {/* Blending */}
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <Label className="text-base font-semibold text-gray-800">
                  Reading: Blending (CVC Words)
                </Label>
                <p className="text-sm text-gray-600 mt-1 mb-3">
                  Show learner written CVC words. Learner must sound out and blend to read the word.
                </p>
                <ExamplesCarousel 
                  items={BLENDING_EXAMPLES} 
                  title="CVC Word" 
                  type="word"
                />
                <div className="flex items-center gap-3 mt-3">
                  <Input
                    data-testid="blending-score-input"
                    type="number"
                    min="0"
                    value={formData.literacy_scores.blending_score}
                    onChange={(e) => handleScoreChange('blending_score', e.target.value)}
                    className="w-24 border-gray-300 focus:border-indigo-500"
                    placeholder="0"
                  />
                  <span className="text-gray-600 font-medium">/</span>
                  <Input
                    data-testid="blending-total-input"
                    type="number"
                    min="1"
                    value={formData.literacy_scores.blending_total}
                    onChange={(e) => handleScoreChange('blending_total', e.target.value)}
                    className="w-24 border-gray-300 focus:border-indigo-500"
                  />
                  <span className="text-gray-600 text-sm">(Total tested)</span>
                </div>
              </div>

              {/* Tricky Words */}
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <Label className="text-base font-semibold text-gray-800">
                  Reading: Tricky Words (Instant Recall)
                </Label>
                <p className="text-sm text-gray-600 mt-1 mb-3">
                  Show learner each tricky word. Learner must read by sight (not phonetically decodable).
                </p>
                <ExamplesCarousel 
                  items={TRICKY_WORDS} 
                  title="Tricky Word" 
                  type="tricky"
                />
                <div className="flex items-center gap-3 mt-3">
                  <Input
                    data-testid="tricky-score-input"
                    type="number"
                    min="0"
                    max="5"
                    value={formData.literacy_scores.tricky_score}
                    onChange={(e) => handleScoreChange('tricky_score', e.target.value)}
                    className="w-24 border-gray-300 focus:border-indigo-500"
                    placeholder="0"
                  />
                  <span className="text-gray-600 font-medium">/ 5</span>
                </div>
              </div>

              {/* Segmenting */}
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <Label className="text-base font-semibold text-gray-800">
                  Writing: Segmenting/Encoding (CVC Words)
                </Label>
                <p className="text-sm text-gray-600 mt-1 mb-3">
                  Dictate CVC words verbally. Learner must hear, segment, and write each sound.
                </p>
                <ExamplesCarousel 
                  items={SEGMENTING_EXAMPLES} 
                  title="Segmenting Word" 
                  type="word"
                />
                <div className="flex items-center gap-3 mt-3">
                  <Input
                    data-testid="segmenting-score-input"
                    type="number"
                    min="0"
                    value={formData.literacy_scores.segmenting_score}
                    onChange={(e) => handleScoreChange('segmenting_score', e.target.value)}
                    className="w-24 border-gray-300 focus:border-indigo-500"
                    placeholder="0"
                  />
                  <span className="text-gray-600 font-medium">/</span>
                  <Input
                    data-testid="segmenting-total-input"
                    type="number"
                    min="1"
                    value={formData.literacy_scores.segmenting_total}
                    onChange={(e) => handleScoreChange('segmenting_total', e.target.value)}
                    className="w-24 border-gray-300 focus:border-indigo-500"
                  />
                  <span className="text-gray-600 text-sm">(Total dictated)</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calculate Button */}
        <div className="text-center my-8">
          <Button
            data-testid="calculate-mastery-btn"
            onClick={calculateMastery}
            size="lg"
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold px-10 py-6 text-lg shadow-lg hover:shadow-xl transition-all"
          >
            Calculate Mastery
          </Button>
        </div>

        {/* Results Section */}
        {showResults && results && (
          <Card
            id="results-section"
            data-testid="results-card"
            className="mb-6 shadow-xl border-2 border-cyan-200 bg-gradient-to-br from-cyan-50 to-blue-50"
          >
            <CardHeader>
              <CardTitle className="text-2xl text-center text-cyan-900">
                Assessment Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <ResultItem
                  label="GPC Recognition"
                  score={formData.literacy_scores.gpc_score}
                  total={formData.literacy_scores.gpc_total}
                  percentage={results.gpc_percentage}
                  mastery={results.gpc_mastery}
                  testId="gpc-result"
                />
                <ResultItem
                  label="Blending (CVC)"
                  score={formData.literacy_scores.blending_score}
                  total={formData.literacy_scores.blending_total}
                  percentage={results.blending_percentage}
                  mastery={results.blending_mastery}
                  testId="blending-result"
                />
                <ResultItem
                  label="Tricky Words"
                  score={formData.literacy_scores.tricky_score}
                  total={formData.literacy_scores.tricky_total}
                  percentage={results.tricky_percentage}
                  mastery={results.tricky_mastery}
                  testId="tricky-result"
                />
                <ResultItem
                  label="Segmenting (CVC)"
                  score={formData.literacy_scores.segmenting_score}
                  total={formData.literacy_scores.segmenting_total}
                  percentage={results.segmenting_percentage}
                  mastery={results.segmenting_mastery}
                  testId="segmenting-result"
                />
                <div className="border-t-2 border-cyan-200 my-4"></div>
                <div
                  data-testid="overall-result"
                  className={`p-6 rounded-lg text-center font-bold text-xl ${
                    results.overall_mastery
                      ? 'bg-green-100 text-green-800 border-2 border-green-300'
                      : 'bg-red-100 text-red-800 border-2 border-red-300'
                  }`}
                >
                  {results.overall_mastery
                    ? 'Overall: Learner has met the 80% threshold and is ready to progress.'
                    : 'Overall: Mastery not yet achieved. Targeted consolidation is required.'}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Assessor Notes */}
        <Card className="mb-6 shadow-lg border-purple-100" data-testid="assessor-notes-card">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
            <CardTitle className="text-xl text-purple-900">3. Assessor's Qualitative Notes</CardTitle>
            <CardDescription>
              Record observations on HFA adaptations, e.g., struggles with auditory sequencing, response to visual schedules, use of Elkonin boxes, etc.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Textarea
              data-testid="assessor-notes-textarea"
              id="assessor_notes"
              value={formData.assessor_notes}
              onChange={(e) => setFormData((prev) => ({ ...prev, assessor_notes: e.target.value }))}
              rows={6}
              placeholder="e.g., Learner showed strong GPC recognition (visual) but struggled to segment blends orally (auditory)..."
              className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 resize-none"
            />
          </CardContent>
        </Card>

        {/* Mini Lessons Section */}
        {showResults && results && (
          <MiniLessonsSection 
            results={results} 
            onLessonComplete={handleLessonComplete}
          />
        )}

        {/* Save Button */}
        {showResults && (
          <div className="text-center my-8">
            <Button
              data-testid="save-assessment-btn"
              onClick={saveAssessment}
              size="lg"
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold px-10 py-6 text-lg shadow-lg hover:shadow-xl transition-all"
            >
              <Save className="w-5 h-5 mr-2" />
              Save Assessment
            </Button>
            {completedLessons.length > 0 && (
              <p className="text-sm text-green-700 mt-3 font-medium">
                ✓ {completedLessons.length} mini lesson{completedLessons.length > 1 ? 's' : ''} completed
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const ResultItem = ({ label, score, total, percentage, mastery, testId }) => {
  return (
    <div
      data-testid={testId}
      className={`p-4 rounded-lg border-2 ${
        mastery
          ? 'bg-green-50 border-green-200 text-green-900'
          : 'bg-red-50 border-red-200 text-red-900'
      }`}
    >
      <div className="flex justify-between items-center flex-wrap gap-2">
        <span className="font-semibold text-lg">{label}:</span>
        <div className="flex items-center gap-3">
          <span className="font-bold">
            {score}/{total} ({percentage.toFixed(0)}%)
          </span>
          <span
            className={`px-3 py-1 rounded-full text-sm font-bold ${
              mastery ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
            }`}
          >
            {mastery ? 'MASTERY' : 'NEEDS CONSOLIDATION'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AssessmentForm;