import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useDataStore } from '@/store/dataStore';
import { Users, Package, DollarSign, Stethoscope, Download, Pill } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { exportToCsv } from '@/lib/csvExporter';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
export default function ReportsPage() {
  const patients = useDataStore((state) => state.patients);
  const inventory = useDataStore((state) => state.inventory);
  const bills = useDataStore((state) => state.bills);
  const doctors = useDataStore((state) => state.doctors);
  const consultations = useDataStore((state) => state.consultations);
  const totalPatients = patients.length;
  const totalRevenue = bills.reduce((acc, bill) => acc + bill.totalAmount, 0);
  const lowStockItems = inventory.filter(item => item.quantity <= item.lowStockThreshold).length;
  const revenueByDoctor = useMemo(() => {
    const doctorRevenueMap = new Map<string, { name: string; revenue: number; count: number }>();
    doctors.forEach(doc => doctorRevenueMap.set(doc.id, { name: doc.name, revenue: 0, count: 0 }));
    bills.forEach(bill => {
      // This is an approximation. A robust solution would link bills to consultations/doctors.
      // For now, we distribute revenue for a patient among doctors they had appointments with.
      const patientAppointments = useDataStore.getState().appointments.filter(a => a.patientId === bill.patientId && a.doctorId);
      if (patientAppointments.length > 0) {
        const doctorId = patientAppointments[0].doctorId!; // Simplistic attribution
        if (doctorRevenueMap.has(doctorId)) {
          const current = doctorRevenueMap.get(doctorId)!;
          current.revenue += bill.totalAmount;
          current.count += 1;
        }
      }
    });
    return Array.from(doctorRevenueMap.values());
  }, [bills, doctors]);
  const mostPrescribedMeds = useMemo(() => {
    const medCount = new Map<string, number>();
    consultations.forEach(c => {
      c.prescriptionItems.forEach(item => {
        medCount.set(item.name, (medCount.get(item.name) || 0) + item.quantity);
      });
    });
    return Array.from(medCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));
  }, [consultations]);
  const handleExport = () => {
    const dataToExport = bills.map(bill => ({
      billId: bill.id,
      date: format(parseISO(bill.date), 'yyyy-MM-dd'),
      patientName: bill.patientName,
      patientMrn: bill.patientMrn,
      totalAmount: bill.totalAmount,
      discount: bill.discountPercentage || 0,
      status: bill.status,
    }));
    exportToCsv(dataToExport, 'billing-report');
  };
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Reporting & Analytics</h1>
          <p className="text-muted-foreground">Advanced insights into your clinic's performance.</p>
        </div>
        <Button onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export to CSV
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">from {bills.length} invoices</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPatients}</div>
            <p className="text-xs text-muted-foreground">registered in the system</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">out of {inventory.length} total items</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Consultations</CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{consultations.length}</div>
            <p className="text-xs text-muted-foreground">recorded in the system</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue by Doctor</CardTitle>
            <CardDescription>Performance based on associated patient invoices.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueByDoctor} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} />
                <Legend />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Most Prescribed Medications</CardTitle>
            <CardDescription>Top 5 medications by quantity prescribed.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Medication</TableHead>
                  <TableHead className="text-right">Total Quantity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mostPrescribedMeds.map((med) => (
                  <TableRow key={med.name}>
                    <TableCell className="font-medium flex items-center">
                      <Pill className="h-4 w-4 mr-2 text-primary" />
                      {med.name}
                    </TableCell>
                    <TableCell className="text-right">{med.count}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}