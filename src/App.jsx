import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  Briefcase,
  Target,
  FileCheck,
  Database,
  History,
  Activity,
  ArrowRight,
  Layers,
  ChevronDown,
  Info,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

import ResumeUploader from './components/ResumeUploader';
import CompatibilityGauge from './components/CompatibilityGauge';
import SkillBreakdown from './components/SkillBreakdown';
import RoadmapTimeline from './components/RoadmapTimeline';
import HistoryDrawer from './components/HistoryDrawer';

import { analyzeResume, checkHealth } from './services/api';

// High-quality sample data for instant zero-friction demonstration
const SAMPLE_RESUME = `Alex Chen
Senior Full-Stack Engineer | San Francisco, CA
alex.chen@example.com | github.com/alexchen-dev

SUMMARY:
Senior Full-Stack Engineer with 6+ years of experience designing and architecting scalable web applications, microservices, and modern user experiences. Strong proficiency in React, TypeScript, Python, Node.js, and PostgreSQL. Experienced with Docker and automated testing.

CORE SKILLS:
- Languages & Frontend: TypeScript, JavaScript, Python, React, Next.js, Redux, HTML5, CSS3, Tailwind CSS
- Backend & Frameworks: Node.js, Express, Python, Django, RESTful APIs, GraphQL
- Databases & Storage: PostgreSQL, Redis, MySQL, Database Indexing
- Cloud & DevOps: Docker, Git, CI/CD, GitHub Actions, AWS (S3, EC2, Lambda)
- Engineering Practices: Agile, System Design, Unit Testing, TDD, Code Review

PROFESSIONAL EXPERIENCE:
Senior Software Engineer | CloudScale Inc. (2021 – Present)
- Architected enterprise React/TypeScript dashboards reducing bundle size by 35% and improving Core Web Vitals.
- Implemented asynchronous background pipelines using Python and Redis for heavy data extraction.
- Designed relational schemas and indexing strategies in PostgreSQL supporting over 5M daily transactions.
- Containerized microservices using Docker and orchestrated automated CI/CD with GitHub Actions.

Full-Stack Developer | TechVanguard (2018 – 2021)
- Developed responsive web applications using React, Node.js, and Express.
- Integrated third-party payment gateways and RESTful APIs with 99.9% uptime.`;

const SAMPLE_JOB_DESCRIPTION = `Job Title: Senior AI Full-Stack & Cloud Engineer
Location: Remote (US)

About the Role:
We are seeking a Senior AI Full-Stack & Cloud Engineer to lead development of our next-generation intelligent applications. You will bridge frontend user experiences with modern serverless backends, vector search, and LLM integrations.

Required Qualifications & Core Skills:
- 5+ years of experience with React, TypeScript, and modern styling (Tailwind CSS).
- Extensive backend development experience with Python, specifically FastAPI for serverless microservices.
- Production experience with modern serverless databases, specifically Neon Serverless PostgreSQL and SQLAlchemy.
- Hands-on integration experience with LLMs and Generative AI SDKs (Google Gemini API, text-embedding models, structured output).
- Deep knowledge of Docker, Kubernetes, and Cloud Deployment platforms (Vercel, AWS).
- Experience calculating vector embeddings, cosine similarity, or semantic search workflows.
- Strong grounding in CI/CD pipelines, automated testing, and secure coding standards.`;

const SAMPLE_CAREER_GOAL = "Transition into Senior AI Full-Stack Architect building production agentic and vector-driven systems.";

export default function App() {
  // Input states
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [careerGoal, setCareerGoal] = useState('');

  // Execution & result states
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);

  // History drawer & cloud health states
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [healthStatus, setHealthStatus] = useState(null);

  // Poll system health once on load
  useEffect(() => {
    checkHealth().then((data) => {
      if (data) setHealthStatus(data);
    });
  }, []);

  // Pre-load demo data
  const handleLoadSample = () => {
    setResumeFile(null);
    setResumeText(SAMPLE_RESUME);
    setJobDescription(SAMPLE_JOB_DESCRIPTION);
    setCareerGoal(SAMPLE_CAREER_GOAL);
    setError(null);
  };

  // Run full analysis workflow
  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!resumeFile && !resumeText.trim()) {
      setError('Please upload a resume file or paste your resume text.');
      return;
    }
    if (!jobDescription.trim()) {
      setError('Please provide the target job description.');
      return;
    }

    setLoading(true);
    setError(null);
    setLoadingStep(1);

    // Multi-phase progress ticker for smooth feedback
    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => (prev < 4 ? prev + 1 : prev));
    }, 900);

    try {
      const data = await analyzeResume({
        file: resumeFile,
        text: resumeText,
        jobDescription,
        careerGoal,
      });
      clearInterval(stepInterval);
      setAnalysisResult(data);
      // Scroll smoothly to results
      setTimeout(() => {
        document.getElementById('analysis-results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      clearInterval(stepInterval);
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setLoading(false);
      setLoadingStep(0);
    }
  };

  const getLoadingMessage = () => {
    switch (loadingStep) {
      case 1:
        return 'Extracting document text strictly in-memory (zero-disk persistence)...';
      case 2:
        return 'Calculating Gemini vector embeddings & exact Cosine Similarity...';
      case 3:
        return 'Synthesizing matched competencies & prioritized critical gaps...';
      case 4:
        return 'Generating 4-week structured upskilling roadmap & persisting to Neon DB...';
      default:
        return 'Analyzing technical compatibility with Gemini AI...';
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 glass-panel border-b border-slate-800/80 px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-teal-400 p-0.5 shadow-lg shadow-brand-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-brand-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-base font-extrabold tracking-tight text-white">
                  SkillSync <span className="text-brand-400">AI</span>
                </h1>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-brand-950 text-brand-300 border border-brand-800/80 font-bold uppercase">
                  Vercel Serverless
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Intelligent Job & Skill Gap Analyzer • FastAPI & Neon PostgreSQL
              </p>
            </div>
          </div>

          {/* Right Status Badges & Controls */}
          <div className="flex items-center space-x-3">
            {/* Database Status Indicator */}
            <div
              className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300"
              title={
                healthStatus?.database_connected
                  ? `Connected to ${healthStatus.database_type}`
                  : 'Neon PostgreSQL with in-memory resilient fallback'
              }
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  healthStatus?.database_connected ? 'bg-emerald-400 animate-pulse' : 'bg-teal-400'
                }`}
              />
              <span className="font-mono text-slate-400">DB:</span>
              <span className="font-semibold text-slate-200">
                {healthStatus?.database_type?.includes('Neon') ? 'Neon Postgres' : 'PostgreSQL Engine'}
              </span>
            </div>

            {/* AI Status Indicator */}
            <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300">
              <Zap className="w-3 h-3 text-brand-400" />
              <span className="font-mono text-slate-400">AI:</span>
              <span className="font-semibold text-slate-200">Gemini 2.5 Flash</span>
            </div>

            {/* Quick Sample Button */}
            <button
              type="button"
              onClick={handleLoadSample}
              disabled={loading}
              className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-750 border border-slate-700/80 transition-all cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-brand-400" />
              <span>Demo Fill</span>
            </button>

            {/* History Drawer Toggle Button */}
            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-300 bg-brand-950/70 hover:bg-brand-900/80 border border-brand-800/80 transition-all cursor-pointer shadow-sm"
              title="Open saved evaluations from Neon PostgreSQL"
            >
              <History className="w-3.5 h-3.5 text-brand-400" />
              <span>Saved History</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8 space-y-8">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-950/60 border border-brand-800/60 text-xs font-medium text-brand-300 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span>AI-Driven Career Alignment & Targeted Upskilling</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Bridge the Gap Between Your Experience and Your{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-teal-200">
              Target Tech Role
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Upload your resume and paste a job description. SkillSync AI leverages Google Gemini
            vector embeddings to calculate mathematical cosine compatibility, isolate missing skills, and build
            a tailored 4-week roadmap persisted to Neon PostgreSQL.
          </p>
        </div>

        {/* Input Form Section */}
        <form onSubmit={handleAnalyze} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Card: Resume Upload (PDF / DOCX / TXT) */}
            <div className="glass-panel rounded-2xl p-6 border border-slate-700/60 shadow-xl flex flex-col">
              <ResumeUploader
                file={resumeFile}
                setFile={setResumeFile}
                text={resumeText}
                setText={setResumeText}
                onLoadSample={handleLoadSample}
                disabled={loading}
              />
            </div>

            {/* Right Card: Job Description & Career Goal */}
            <div className="glass-panel rounded-2xl p-6 border border-slate-700/60 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">Step 2</span>
                    <h3 className="text-base font-bold text-white">Target Job Specifications</h3>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">Role Requirements</span>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Job Description <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the target job description, responsibilities, and required technical qualifications..."
                      disabled={loading}
                      rows={6}
                      className="w-full p-3.5 bg-slate-900/50 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 resize-none font-mono leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                      <span>Target Career Goal / Focus (Optional)</span>
                      <span className="text-[10px] text-slate-500">e.g. Lead AI Architect</span>
                    </label>
                    <input
                      type="text"
                      value={careerGoal}
                      onChange={(e) => setCareerGoal(e.target.value)}
                      placeholder="e.g. Transition from Full-Stack to AI Platform Engineer"
                      disabled={loading}
                      className="w-full px-3.5 py-2.5 bg-slate-900/50 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500"
                    />
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 flex items-start space-x-2 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <div className="mt-5 pt-3 border-t border-slate-800/80">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-brand-600 via-teal-600 to-brand-500 hover:from-brand-500 hover:to-teal-500 shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed group"
                >
                  {loading ? (
                    <>
                      <Activity className="w-4 h-4 animate-spin" />
                      <span>{getLoadingMessage()}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-brand-200 group-hover:rotate-12 transition-transform" />
                      <span>Run SkillSync Analysis</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Loading Progress State */}
        {loading && (
          <div className="glass-panel rounded-2xl p-8 border border-brand-500/30 text-center animate-pulse">
            <div className="w-12 h-12 rounded-2xl bg-brand-950 border border-brand-500/40 flex items-center justify-center mx-auto mb-4 text-brand-400">
              <Activity className="w-6 h-6 animate-spin" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">
              Synthesizing Compatibility & Generating Roadmap
            </h3>
            <p className="text-xs text-brand-300 font-mono max-w-md mx-auto">
              {getLoadingMessage()}
            </p>
            <div className="w-full max-w-xs bg-slate-800 h-1.5 rounded-full mx-auto mt-4 overflow-hidden">
              <div
                className="bg-brand-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${loadingStep * 25}%` }}
              />
            </div>
          </div>
        )}

        {/* Results Presentation Section */}
        {analysisResult && !loading && (
          <div id="analysis-results" className="space-y-6 animate-fadeIn">
            {/* Result Header Banner */}
            <div className="glass-panel rounded-2xl p-5 border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-brand-950/80 border border-brand-700/60 flex items-center justify-center text-brand-400">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    Analysis for {analysisResult.candidate_name || 'Candidate'}
                    {analysisResult.db_persisted && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1 font-semibold">
                        <Database className="w-3 h-3" /> Neon Saved
                      </span>
                    )}
                    {analysisResult.is_demo_mode && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-800 flex items-center gap-1 font-semibold">
                        Demo VSM Mode
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Source: {analysisResult.file_name} • Target Role: {analysisResult.target_role}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setIsHistoryOpen(true)}
                  className="text-xs text-brand-400 hover:text-brand-300 transition-colors font-medium flex items-center space-x-1"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>View in History Drawer</span>
                </button>
              </div>
            </div>

            {/* Row 1: Gauge & Executive Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Compatibility Gauge */}
              <div className="lg:col-span-1">
                <CompatibilityGauge
                  score={analysisResult.compatibility_score}
                  targetRole={analysisResult.target_role}
                  isDemoMode={analysisResult.is_demo_mode}
                />
              </div>

              {/* Executive Summary & AI Insights */}
              <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-slate-700/60 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="p-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-brand-400">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
                      AI Executive Evaluation
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">
                    Professional Alignment Summary
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {analysisResult.executive_summary}
                  </p>
                </div>

                {/* Key Insights Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 pt-4 border-t border-slate-800/80">
                  <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5 mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Core Strengths
                    </span>
                    <p className="text-xs text-slate-400">
                      Strong overlap in {analysisResult.matched_skills?.slice(0, 3).join(', ') || 'fundamental technologies'}.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1.5 mb-1">
                      <AlertCircle className="w-3.5 h-3.5" /> High-Priority Focus
                    </span>
                    <p className="text-xs text-slate-400">
                      Bridge {analysisResult.missing_skills?.[0]?.skill || 'specialized gaps'} to maximize interview qualification.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2: Skill Breakdown (Matched vs Missing Pills) */}
            <SkillBreakdown
              matchedSkills={analysisResult.matched_skills || []}
              missingSkills={analysisResult.missing_skills || []}
            />

            {/* Row 3: 4-Week Interactive Roadmap & Markdown Export */}
            <RoadmapTimeline
              roadmap={analysisResult.roadmap || []}
              candidateName={analysisResult.candidate_name}
              targetRole={analysisResult.target_role}
              compatibilityScore={analysisResult.compatibility_score}
              matchedSkills={analysisResult.matched_skills || []}
              missingSkills={analysisResult.missing_skills || []}
            />
          </div>
        )}
      </main>

      {/* Slide-out History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelectRecord={(record) => {
          setAnalysisResult(record);
          setTimeout(() => {
            document.getElementById('analysis-results')?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }}
        currentRecordId={analysisResult?.id}
      />

      {/* Minimal Footer */}
      <footer className="mt-auto border-t border-slate-800/80 py-6 px-4 text-center text-xs text-slate-500">
        <p>
          SkillSync AI • Single-Project Vercel Deployment Architecture • React (Vite + Tailwind CSS) & Python (FastAPI + Neon PostgreSQL)
        </p>
      </footer>
    </div>
  );
}
