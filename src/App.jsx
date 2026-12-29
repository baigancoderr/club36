import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import DashboardLayout from './components/layout/DashboardLayout';
import Dashboard from './pages/Dashboard';
import MyReferrals from './pages/MyReferrals';
import Team from './pages/Team';
import Commissions from './pages/Commissions';
import SingleLegMatrix from './pages/SingleLegMatrix';
import RankAchiever from './pages/RankAchiever';
import GlobalClub from './pages/GlobalClub';
import ReEntry from './pages/ReEntry';
import Transactions from './pages/Transactions';
import Wallet from './pages/Wallet';
import DigitalProduct from './pages/DigitalProduct';
import Settings from './pages/Settings';
import HelpSupport from './pages/HelpSupport';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/referrals" element={<MyReferrals />} />
            <Route path="/team" element={<Team />} />
            <Route path="/commissions" element={<Commissions />} />
            <Route path="/matrix" element={<SingleLegMatrix />} />
            <Route path="/ranks" element={<RankAchiever />} />
            <Route path="/global-club" element={<GlobalClub />} />
            <Route path="/re-entry" element={<ReEntry />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/products" element={<DigitalProduct />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/support" element={<HelpSupport />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
