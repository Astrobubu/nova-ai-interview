"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";

interface Assessment {
  candidateName: string;
  overallScore: number;
  recommendation: string;
  summary: string;
  scores: {
    technicalSkills: number;
    communication: number;
    problemSolving: number;
    cultureFit: number;
    experience: number;
    enthusiasm: number;
  };
  strengths: string[];
  concerns: string[];
  verifiedSkills: string[];
  nextSteps: string;
}

interface Props {
  assessment: Assessment;
}

function ScoreBar({ label, score }: { label: string; score: number }) {
  const getColor = (s: number) => {
    if (s >= 80) return "bg-accent";
    if (s >= 60) return "bg-space-400";
    return "bg-red-500";
  };

  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-space-200">{label}</span>
        <span className="text-white font-medium">{score}%</span>
      </div>
      <div className="h-2 bg-space-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${getColor(score)} rounded-full transition-all duration-500`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

function RecommendationBadge({ recommendation }: { recommendation: string }) {
  const getStyle = (rec: string) => {
    switch (rec) {
      case "STRONG HIRE":
        return "bg-accent text-space-900";
      case "RECOMMEND":
        return "bg-green-600 text-white";
      case "FURTHER EVALUATION":
        return "bg-yellow-500 text-space-900";
      case "DO NOT RECOMMEND":
        return "bg-red-600 text-white";
      default:
        return "bg-space-600 text-white";
    }
  };

  return (
    <span className={`px-4 py-2 rounded-full font-semibold text-sm ${getStyle(recommendation)}`}>
      {recommendation}
    </span>
  );
}

export default function AssessmentDashboard({ assessment }: Props) {
  const radarData = [
    { subject: "Technical", value: assessment.scores.technicalSkills },
    { subject: "Communication", value: assessment.scores.communication },
    { subject: "Problem Solving", value: assessment.scores.problemSolving },
    { subject: "Culture Fit", value: assessment.scores.cultureFit },
    { subject: "Experience", value: assessment.scores.experience },
    { subject: "Enthusiasm", value: assessment.scores.enthusiasm },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-accent";
    if (score >= 60) return "text-space-300";
    return "text-red-400";
  };

  return (
    <div className="space-y-6">
      {/* Header with overall score */}
      <div className="bg-space-800 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">
              {assessment.candidateName}
            </h2>
            <p className="text-space-300">Space42 Candidate Assessment</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className={`text-4xl font-bold ${getScoreColor(assessment.overallScore)}`}>
                {assessment.overallScore}
              </div>
              <div className="text-xs text-space-400 uppercase tracking-wide">Overall Score</div>
            </div>
            <RecommendationBadge recommendation={assessment.recommendation} />
          </div>
        </div>
        <p className="mt-4 text-space-200 border-t border-space-700 pt-4">
          {assessment.summary}
        </p>
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="bg-space-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Competency Profile</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1e3f69" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: "#9ebfe1", fontSize: 12 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: "#77a5d4", fontSize: 10 }}
                />
                <Radar
                  name="Score"
                  dataKey="value"
                  stroke="#00d4aa"
                  fill="#00d4aa"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Score Bars */}
        <div className="bg-space-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Detailed Scores</h3>
          <ScoreBar label="Technical Skills" score={assessment.scores.technicalSkills} />
          <ScoreBar label="Communication" score={assessment.scores.communication} />
          <ScoreBar label="Problem Solving" score={assessment.scores.problemSolving} />
          <ScoreBar label="Culture Fit" score={assessment.scores.cultureFit} />
          <ScoreBar label="Experience" score={assessment.scores.experience} />
          <ScoreBar label="Enthusiasm" score={assessment.scores.enthusiasm} />
        </div>
      </div>

      {/* Strengths and Concerns */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-space-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-accent rounded-full"></span>
            Key Strengths
          </h3>
          <ul className="space-y-3">
            {assessment.strengths.map((strength, i) => (
              <li key={i} className="flex items-start gap-3 text-space-200">
                <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                {strength}
              </li>
            ))}
          </ul>
        </div>

        {/* Concerns */}
        <div className="bg-space-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
            Areas of Concern
          </h3>
          <ul className="space-y-3">
            {assessment.concerns.length > 0 ? (
              assessment.concerns.map((concern, i) => (
                <li key={i} className="flex items-start gap-3 text-space-200">
                  <svg className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {concern}
                </li>
              ))
            ) : (
              <li className="text-space-400 italic">No significant concerns identified</li>
            )}
          </ul>
        </div>
      </div>

      {/* Verified Skills */}
      <div className="bg-space-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Verified Skills</h3>
        <div className="flex flex-wrap gap-2">
          {assessment.verifiedSkills.map((skill, i) => (
            <span
              key={i}
              className="px-3 py-1 bg-space-700 text-space-200 rounded-full text-sm border border-space-600"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-space-800 rounded-xl p-6 border-l-4 border-accent">
        <h3 className="text-lg font-semibold text-white mb-2">Recommended Next Steps</h3>
        <p className="text-space-200">{assessment.nextSteps}</p>
      </div>

      {/* Footer */}
      <div className="text-center text-space-500 text-sm pt-4 border-t border-space-700">
        Assessment generated by Nova, Space42 AI Interviewer
      </div>
    </div>
  );
}
