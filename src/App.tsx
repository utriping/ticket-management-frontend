import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TicketProvider } from './context/TicketContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { AllTickets } from './pages/AllTickets';
import { TicketDetail } from './pages/TicketDetail';
import { HumanReviewQueue } from './pages/HumanReviewQueue';
import { Analytics } from './pages/Analytics';
import { DecisionLogs } from './pages/DecisionLogs';
import { Settings } from './pages/Settings';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <TicketProvider>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
          <Header />
          <div className="flex flex-1">
            <Sidebar />
            <main className="flex-1 p-6 overflow-y-auto max-w-full">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/tickets" element={<AllTickets />} />
                <Route path="/tickets/:id" element={<TicketDetail />} />
                <Route path="/human-review" element={<HumanReviewQueue />} />
                <Route path="/auto-resolved" element={<AllTickets />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/logs" element={<DecisionLogs />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </main>
          </div>
        </div>
      </TicketProvider>
    </BrowserRouter>
  );
};

export default App;
