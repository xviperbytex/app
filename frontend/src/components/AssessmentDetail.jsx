import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, Printer, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AssessmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssessment();
  }, [id]);

  const fetchAssessment = async () => {
    try {
      const response = await axios.get(`${API}/assessments/${id}`);
      setAssessment(response.data);
    } catch (error) {
      console.error('Error fetching assessment:', error);
      toast.error('Failed to load assessment');
      navigate('/assessments');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
          <p className="mt-4 text-gray-600">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return null;
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto print-container" data-testid="assessment-detail">
        {/* Header - Hidden on Print */}
        <div className="no-print mb-8 flex justify-between items-center flex-wrap gap-4">
          <Button
            data-testid="back-to-list-btn"
            onClick={() => navigate('/assessments')}
            variant="outline"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to List
          </Button>
          <Button
            data-testid="print-btn"
            onClick={handlePrint}
            className="bg-cyan-600 hover:bg-cyan-700"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print Assessment
          </Button>
        </div>

        {/* Print Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-cyan-900 mb-2">
            Phonics Pre-Intervention Diagnostic
          </h1>
          <p className="text-gray-600">Assessment Report</p>
        </div>

        {/* Learner Information */}
        <Card className="mb-6 shadow-lg border-cyan-100 section-card">
          <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50">
            <CardTitle className="text-xl text-cyan-900">Learner Information</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Learner's Name</p>
                <p className="text-lg font-semibold text-gray-900" data-testid="detail-student-name">
                  {assessment.student_name}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Assessment Date</p>
                <p className="text-lg font-semibold text-gray-900" data-testid="detail-assessment-date">
                  {formatDate(assessment.assessment_date)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fine Motor Readiness */}
        <Card className="mb-6 shadow-lg border-blue-100 section-card">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="text-xl text-blue-900">Fine Motor Readiness Check</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <CheckItem
                checked={assessment.fine_motor.grip}
                label="Learner demonstrates a sustainable pencil grip (using ergonomic aid)."
              />
              <CheckItem
                checked={assessment.fine_motor.slope}
                label="Learner is using the Slanted Writing Slope correctly."
              />
              <CheckItem
                checked={assessment.fine_motor.formation}
                label="Letter formation is legible and consistent (when using aids)."
              />
            </div>
          </CardContent>
        </Card>

        {/* Assessment Results */}
        <Card className="mb-6 shadow-lg border-cyan-200 section-card results-section" data-testid="detail-results">
          <CardHeader className="bg-gradient-to-br from-cyan-50 to-blue-50">
            <CardTitle className="text-2xl text-cyan-900">Assessment Results</CardTitle>
            <CardDescription>Target accuracy for Level 2 mastery: 80%</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <ScoreCard
                label="GPC Recognition (Instant Recall)"
                score={assessment.literacy_scores.gpc_score}
                total={assessment.literacy_scores.gpc_total}
                percentage={assessment.results.gpc_percentage}
                mastery={assessment.results.gpc_mastery}
              />
              <ScoreCard
                label="Blending (CVC Words)"
                score={assessment.literacy_scores.blending_score}
                total={assessment.literacy_scores.blending_total}
                percentage={assessment.results.blending_percentage}
                mastery={assessment.results.blending_mastery}
              />
              <ScoreCard
                label="Tricky Words (Instant Recall)"
                score={assessment.literacy_scores.tricky_score}
                total={assessment.literacy_scores.tricky_total}
                percentage={assessment.results.tricky_percentage}
                mastery={assessment.results.tricky_mastery}
              />
              <ScoreCard
                label="Segmenting/Encoding (CVC Words)"
                score={assessment.literacy_scores.segmenting_score}
                total={assessment.literacy_scores.segmenting_total}
                percentage={assessment.results.segmenting_percentage}
                mastery={assessment.results.segmenting_mastery}
              />
              <div className="border-t-2 border-cyan-200 my-4"></div>
              <div
                className={`p-6 rounded-lg text-center font-bold text-xl ${
                  assessment.results.overall_mastery
                    ? 'bg-green-100 text-green-800 border-2 border-green-300'
                    : 'bg-red-100 text-red-800 border-2 border-red-300'
                }`}
              >
                {assessment.results.overall_mastery
                  ? 'Overall: Learner has met the 80% threshold and is ready to progress.'
                  : 'Overall: Mastery not yet achieved. Targeted consolidation is required.'}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Assessor Notes */}
        {assessment.assessor_notes && (
          <Card className="mb-6 shadow-lg border-purple-100 section-card">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
              <CardTitle className="text-xl text-purple-900">Assessor's Qualitative Notes</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-gray-700 whitespace-pre-wrap" data-testid="detail-notes">
                {assessment.assessor_notes}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Footer - Print only */}
        <div className="hidden print:block mt-8 pt-4 border-t border-gray-300 text-center text-sm text-gray-600">
          <p>Assessment recorded on {formatDate(assessment.created_at)}</p>
        </div>
      </div>
    </div>
  );
};

const CheckItem = ({ checked, label }) => {
  return (
    <div className="flex items-start gap-3">
      {checked ? (
        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
      ) : (
        <XCircle className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
      )}
      <span className="text-gray-700">{label}</span>
    </div>
  );
};

const ScoreCard = ({ label, score, total, percentage, mastery }) => {
  return (
    <div
      className={`p-4 rounded-lg border-2 ${
        mastery
          ? 'bg-green-50 border-green-200'
          : 'bg-red-50 border-red-200'
      }`}
    >
      <div className="flex justify-between items-start flex-wrap gap-2">
        <div>
          <p className="font-semibold text-base text-gray-800 mb-1">{label}</p>
          <p className="text-sm text-gray-600">
            Score: <span className="font-bold">{score}/{total}</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-gray-900 mb-1">{percentage.toFixed(0)}%</p>
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
              mastery
                ? 'bg-green-200 text-green-800'
                : 'bg-red-200 text-red-800'
            }`}
          >
            {mastery ? 'MASTERY' : 'NEEDS CONSOLIDATION'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AssessmentDetail;