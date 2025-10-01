import * as React from 'react';
import { useDataStore } from '@/store/dataStore';
import { HeartPulse, Clock, Stethoscope } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ThemeToggle';
export default function WaitingRoomPage() {
  const queue = useDataStore((state) => state.queue);
  const fetchQueue = useDataStore((state) => state.fetchQueue);
  React.useEffect(() => {
    fetchQueue(); // Initial fetch
    const interval = setInterval(fetchQueue, 15000); // Refresh every 15 seconds
    return () => clearInterval(interval);
  }, [fetchQueue]);
  const inConsultation = queue.filter(p => p.status === 'In Consultation');
  const waiting = queue.filter(p => p.status === 'Waiting');
  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-8 flex flex-col">
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <HeartPulse className="h-10 w-10 sm:h-12 sm:w-12 text-primary" />
          <h1 className="text-3xl sm:text-4xl font-bold font-display">EternaCare Pro Waiting Room</h1>
        </div>
        <ThemeToggle className="relative" />
      </header>
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-card rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center">
            <Stethoscope className="mr-3 h-7 w-7 text-primary" />
            In Consultation
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {inConsultation.length > 0 ? (
              inConsultation.map(item => (
                <div key={item.id} className="bg-primary/10 border border-primary/20 rounded-lg p-6 text-center animate-fade-in">
                  <p className="text-lg font-semibold text-primary-foreground/80">Token Number</p>
                  <p className="text-7xl font-bold text-primary font-mono my-2">{item.tokenNumber}</p>
                  <p className="text-muted-foreground">with</p>
                  <p className="text-xl font-semibold">{item.doctorName || 'Available Doctor'}</p>
                </div>
              ))
            ) : (
              <div className="md:col-span-2 text-center py-12 text-muted-foreground">
                <p>No consultations in progress.</p>
              </div>
            )}
          </div>
        </div>
        <div className="bg-card rounded-xl shadow-lg p-6 flex flex-col">
          <h2 className="text-2xl font-bold mb-4 flex items-center">
            <Clock className="mr-3 h-7 w-7 text-muted-foreground" />
            Now Waiting
          </h2>
          <div className="flex-1 space-y-3 overflow-y-auto pr-2">
            {waiting.length > 0 ? (
              waiting.map((item, index) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center justify-between p-4 rounded-lg animate-slide-up",
                    index === 0 ? "bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700" : "bg-muted/50"
                  )}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div>
                    <p className={cn("font-semibold", index === 0 && "text-green-800 dark:text-green-200")}>
                      {index === 0 ? 'Next Patient' : 'Waiting'}
                    </p>
                    <p className="text-sm text-muted-foreground">{item.doctorName ? `for ${item.doctorName}` : 'for any doctor'}</p>
                  </div>
                  <p className={cn(
                    "text-4xl font-bold font-mono",
                    index === 0 ? "text-green-600 dark:text-green-400" : "text-foreground"
                  )}>
                    {item.tokenNumber}
                  </p>
                </div>
              ))
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <p>The queue is currently empty.</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <footer className="text-center mt-8 text-muted-foreground/80">
        <p>Built with ❤️ at Cloudflare</p>
      </footer>
    </div>
  );
}