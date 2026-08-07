import { useState } from 'react';
import { ResumeUpload } from './components/ResumeUpload';
import { InterviewSession } from './components/InterviewSession';
import { InterviewResults } from './components/InterviewResults';
import { LoginPage } from './components/LoginPage';
import { isLoggedIn, clearSession } from './lib/authUser';

type Screen = 'login' | 'upload' | 'interview' | 'results';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>(isLoggedIn() ? 'upload' : 'login');
  const [resumeData, setResumeData] = useState<any>(null);
  const [interviewResults, setInterviewResults] = useState<any>(null);

  const handleLogin = () => {
    setCurrentScreen('upload');
  };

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

  const handleSignOut = () => {
    // clear the auth token & profile — XP/level/streak stay put so progress carries over to the next sign-in
    clearSession();
    setResumeData(null);
    setInterviewResults(null);
    setCurrentScreen('login');
  };

  return (
    <div className="size-full bg-background text-foreground overflow-auto">
      {currentScreen === 'login' && (
        <LoginPage onLogin={handleLogin} />
      )}
      {currentScreen === 'upload' && (
        <ResumeUpload onResumeUploaded={handleResumeUploaded} onSignOut={handleSignOut} />
      )}
      {currentScreen === 'interview' && resumeData && (
        <InterviewSession resumeData={resumeData} onComplete={handleInterviewComplete} onSignOut={handleSignOut} />
      )}
      {currentScreen === 'results' && interviewResults && (
        <InterviewResults results={interviewResults} onRestart={handleRestart} onSignOut={handleSignOut} />
      )}
    </div>
  );
}
