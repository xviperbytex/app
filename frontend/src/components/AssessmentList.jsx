import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Eye, FileText } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AssessmentList = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      const response = await axios.get(`${API}/assessments`);
      setAssessments(response.data);
    } catch (error) {
      console.error('Error fetching assessments:', error);
      toast.error('Failed to load assessments');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button
            data-testid="back-to-form-btn"
            onClick={() => navigate('/')}
            variant="outline"
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            New Assessment
          </Button>
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-8 h-8 text-cyan-600" />
            <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
              Saved Assessments
            </h1>
          </div>
          <p className="text-gray-600">View and print previously saved phonics assessments</p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
            <p className="mt-4 text-gray-600">Loading assessments...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && assessments.length === 0 && (
          <Card className="shadow-lg">
            <CardContent className="py-12 text-center">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No Assessments Yet</h3>
              <p className="text-gray-600 mb-6">Start by creating your first assessment</p>
              <Button onClick={() => navigate('/')} className="bg-cyan-600 hover:bg-cyan-700">
                Create Assessment
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Assessments List */}
        {!loading && assessments.length > 0 && (
          <div className="space-y-4" data-testid="assessments-list">
            {assessments.map((assessment) => (
              <Card
                key={assessment.id}
                data-testid={`assessment-item-${assessment.id}`}
                className="shadow-md hover:shadow-xl transition-shadow border-l-4 border-l-cyan-500"
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start flex-wrap gap-4">
                    <div>
                      <CardTitle className="text-xl text-gray-900 mb-1">
                        {assessment.student_name}
                      </CardTitle>
                      <p className="text-sm text-gray-600">
                        Assessment Date: {formatDate(assessment.assessment_date)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Recorded: {formatDate(assessment.created_at)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div
                        className={`px-4 py-2 rounded-full font-bold text-sm ${
                          assessment.results.overall_mastery
                            ? 'bg-green-100 text-green-800 border border-green-300'
                            : 'bg-red-100 text-red-800 border border-red-300'
                        }`}
                      >
                        {assessment.results.overall_mastery ? 'MASTERY ACHIEVED' : 'NEEDS CONSOLIDATION'}
                      </div>
                      <Button
                        data-testid={`view-assessment-${assessment.id}`}
                        onClick={() => navigate(`/assessments/${assessment.id}`)}
                        size="sm"
                        className="bg-cyan-600 hover:bg-cyan-700"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div className="bg-gray-50 p-3 rounded border border-gray-200">
                      <div className="text-gray-600 text-xs mb-1">GPC Recognition</div>
                      <div className="font-bold text-gray-900">
                        {assessment.results.gpc_percentage.toFixed(0)}%
                      </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded border border-gray-200">
                      <div className="text-gray-600 text-xs mb-1">Blending</div>
                      <div className="font-bold text-gray-900">
                        {assessment.results.blending_percentage.toFixed(0)}%
                      </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded border border-gray-200">
                      <div className="text-gray-600 text-xs mb-1">Tricky Words</div>
                      <div className="font-bold text-gray-900">
                        {assessment.results.tricky_percentage.toFixed(0)}%
                      </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded border border-gray-200">
                      <div className="text-gray-600 text-xs mb-1">Segmenting</div>
                      <div className="font-bold text-gray-900">
                        {assessment.results.segmenting_percentage.toFixed(0)}%
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssessmentList;