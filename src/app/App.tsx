import { useState } from 'react';
import { ResumeUpload } from './components/ResumeUpload';
import { InterviewSession } from './components/InterviewSession';
import { InterviewResults } from './components/InterviewResults';

type Screen = 'upload' | 'interview' | 'results';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('upload');
  const [resumeData, setResumeData] = useState<any>(null);
  const [interviewResults, setInterviewResults] = useState<any>(null);

  const handleResumeUploaded = (data: any) => {
    setResumeData(data);
    setCurrentScreen('interview');
  };

  const handleInterviewComplete = (results: any) => {
    setInterviewResults(results);
    setCurrentScreen('results');
  };

  const handleRestart = () => {
    setResumeData(null);
    setInterviewResults(null);
    setCurrentScreen('upload');
  };

  return (
    <div className="size-full bg-background text-foreground overflow-auto">
      {currentScreen === 'upload' && (
        <ResumeUpload onResumeUploaded={handleResumeUploaded} />
      )}
      {currentScreen === 'interview' && resumeData && (
        <InterviewSession resumeData={resumeData} onComplete={handleInterviewComplete} />
      )}
      {currentScreen === 'results' && interviewResults && (
        <InterviewResults results={interviewResults} onRestart={handleRestart} />
      )}
    </div>
  );
}