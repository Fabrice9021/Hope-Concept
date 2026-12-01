import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/sonner';
import { SessionContextProvider } from '@/components/SessionContext';
import { AccessGuard } from '@/components/AccessGuard';
import PublicLayout from '@/components/PublicLayout';
import AdminLayout from '@/components/AdminLayout';
import ClientLayout from '@/components/ClientLayout';
import Index from '@/pages/Index';
import Studio from '@/pages/Studio';
import EquipmentList from '@/pages/EquipmentList';
import EquipmentDetail from '@/pages/EquipmentDetail';
import Finances from '@/pages/Finances';
import Team from '@/pages/Team';
import TeamMember from '@/pages/TeamMember';
import Login from '@/pages/Login';
import AuthCallback from '@/pages/AuthCallback';
import { ForgotPassword, ResetPassword } from '@/pages/PasswordPages';
import AdminHome from '@/pages/AdminHome';
import ClientSpace from '@/pages/ClientSpace';
import ClientLogin from '@/pages/ClientLogin';
import Clients from '@/pages/Clients';
import Bookings from '@/pages/Bookings';
import Deliveries from '@/pages/Deliveries';
import QrCodes from '@/pages/QrCodes';
import QrRedirect from '@/pages/QrRedirect';
import Settings from '@/pages/Settings';
import EventSpace, { EventLayout, EventEntry } from '@/pages/EventSpace';
import Privacy from '@/pages/Privacy';
import NotFound from '@/pages/NotFound';
import { teamRoles } from '@/lib/modules';
import Account from '@/pages/Account';
import AppearanceProvider from '@/components/preferences/AppearanceProvider';
import PwaProvider from '@/components/pwa/PwaProvider';
import PwaStatusNotice from '@/components/pwa/PwaStatusNotice';
import { PwaInstallDialog } from '@/components/pwa/PwaInstallation';

const queryClient = new QueryClient();
export default function App() {
  return <ThemeProvider attribute="class" defaultTheme="system" enableSystem><QueryClientProvider client={queryClient}><TooltipProvider><BrowserRouter><SessionContextProvider><AppearanceProvider><PwaProvider><Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<Index />} />
      <Route path="/studio" element={<Studio />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/mot-de-passe-oublie" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/client/login" element={<ClientLogin />} />
      <Route path="/q/:token" element={<QrRedirect />} />
      <Route path="/client" element={<ClientLayout />}>
        <Route index element={<ClientSpace />} />
        <Route path="albums" element={<ClientSpace section="albums" />} />
        <Route path="profil" element={<ClientSpace section="profil" />} />
        <Route path="preferences" element={<AccessGuard roles={['client']}><Account /></AccessGuard>} />
      </Route>
      <Route element={<EventLayout />}>
        <Route path="/evenement" element={<EventEntry />} />
        <Route path="/e/:code" element={<EventSpace />} />
      </Route>
      <Route path="/confidentialite" element={<Privacy />} />
      <Route path="*" element={<NotFound />} />
    </Route>
    <Route path="/admin" element={<AccessGuard roles={teamRoles}><AdminLayout /></AccessGuard>}>
      <Route index element={<AdminHome />} />
      <Route path="materiel" element={<EquipmentList />} />
      <Route path="materiel/:id" element={<EquipmentDetail />} />
      <Route path="finances" element={<AccessGuard roles={['admin','gestionnaire']}><Finances /></AccessGuard>} />
      <Route path="equipe" element={<AccessGuard roles={['admin']}><Team /></AccessGuard>} />
      <Route path="equipe/:id" element={<AccessGuard roles={['admin']}><TeamMember /></AccessGuard>} />
      <Route path="clients" element={<AccessGuard roles={['admin','gestionnaire']}><Clients /></AccessGuard>} />
      <Route path="clients/:id" element={<AccessGuard roles={['admin','gestionnaire']}><Clients /></AccessGuard>} />
      <Route path="reservations" element={<AccessGuard roles={['admin','gestionnaire']}><Bookings /></AccessGuard>} />
      <Route path="albums" element={<Deliveries />} />
      <Route path="evenements" element={<Deliveries events />} />
      <Route path="qr" element={<AccessGuard roles={['admin']}><QrCodes /></AccessGuard>} />
      <Route path="parametres" element={<AccessGuard roles={['admin']}><Settings /></AccessGuard>} />
      <Route path="profil" element={<Account />} />
    </Route>
  </Routes><PwaStatusNotice /><PwaInstallDialog /><Toaster /></PwaProvider></AppearanceProvider></SessionContextProvider></BrowserRouter></TooltipProvider></QueryClientProvider></ThemeProvider>;
}
