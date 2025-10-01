import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Toaster } from '@/components/ui/sonner';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { useDataStore } from './store/dataStore';
export default function AppLayout() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const fetchInitialData = useDataStore((state) => state.fetchInitialData);
  const isInitialDataLoaded = useDataStore((state) => state.isInitialDataLoaded);
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (!isInitialDataLoaded) {
      fetchInitialData();
    }
  }, [isAuthenticated, isInitialDataLoaded, fetchInitialData, navigate]);
  return (
    <div className="flex h-screen bg-muted/50">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <Header />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <Toaster richColors closeButton />
    </div>
  );
}