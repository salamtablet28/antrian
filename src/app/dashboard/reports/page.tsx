
'use client';

import { useQueueStore } from '@/hooks/use-queue-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Clock, Users, BarChart3, Download } from 'lucide-react';
import { format, formatDistanceStrict } from 'date-fns';
import { id } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

export default function ReportsPage() {
  const { state } = useQueueStore();

  const allServedTickets = state?.served || [];

  const statsByCounter = allServedTickets.reduce((acc, ticket) => {
    const counter = ticket.servedByCounter || 'N/A';
    if (!acc[counter]) {
      acc[counter] = { count: 0, totalDuration: 0, durations: [] };
    }
    acc[counter].count++;
    if (ticket.serviceStartTime && ticket.serviceEndTime) {
      const duration = ticket.serviceEndTime - ticket.serviceStartTime;
      acc[counter].totalDuration += duration;
      acc[counter].durations.push(duration);
    }
    return acc;
  }, {} as Record<string | number, { count: number; totalDuration: number, durations: number[] }>);

  const formatDuration = (ms: number) => {
    if (ms < 0) return '0 detik';
    return formatDistanceStrict(0, ms, { unit: 'second', locale: id });
  };
  
  const overallTotalServed = allServedTickets.length;
  const overallTotalDuration = Object.values(statsByCounter).reduce((sum, s) => sum + s.totalDuration, 0);
  const overallAverageDuration = overallTotalServed > 0 ? overallTotalDuration / overallTotalServed : 0;

  const handlePrint = () => {
    document.body.classList.add('printing-report');
    window.print();
    document.body.classList.remove('printing-report');
  };

  return (
    <div className="space-y-6" id="report-content">
      <div className="flex items-center justify-between print-hide">
        <div>
            <h1 className="text-3xl font-bold">Laporan Antrian</h1>
            <p className="text-muted-foreground">Analisis rekapitulasi pelayanan antrian.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handlePrint} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Unduh PDF
          </Button>
          <BarChart3 className="h-8 w-8 text-muted-foreground" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Dilayani</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallTotalServed}</div>
            <p className="text-xs text-muted-foreground">Total pelanggan yang telah selesai dilayani.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rata-rata Waktu Pelayanan</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(overallAverageDuration)}</div>
            <p className="text-xs text-muted-foreground">Rata-rata durasi pelayanan secara keseluruhan.</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Rekap Per Loket</CardTitle>
          <CardDescription>Detail jumlah dan durasi pelayanan untuk setiap loket.</CardDescription>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loket</TableHead>
                <TableHead className="text-right">Jumlah Dilayani</TableHead>
                <TableHead className="text-right">Rata-rata Waktu Pelayanan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.keys(statsByCounter).length > 0 ? (
                Object.entries(statsByCounter).map(([counter, stats]) => {
                   const avgDuration = stats.count > 0 ? stats.totalDuration / stats.count : 0;
                  return (
                    <TableRow key={counter}>
                      <TableCell className="font-medium">{counter}</TableCell>
                      <TableCell className="text-right">{stats.count}</TableCell>
                      <TableCell className="text-right">{formatDuration(avgDuration)}</TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center">
                    Belum ada data pelayanan.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Pelayanan</CardTitle>
          <CardDescription>Log lengkap dari semua tiket yang telah dilayani.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nomor Tiket</TableHead>
                <TableHead>Loket</TableHead>
                <TableHead>Waktu Ambil</TableHead>
                <TableHead>Durasi Pelayanan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allServedTickets.length > 0 ? (
                allServedTickets.slice().reverse().map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-medium">{ticket.id}</TableCell>
                    <TableCell>{ticket.servedByCounter || '-'}</TableCell>
                    <TableCell>{format(new Date(ticket.timestamp), 'Pp', { locale: id })}</TableCell>
                    <TableCell>
                      {ticket.serviceStartTime && ticket.serviceEndTime
                        ? formatDuration(ticket.serviceEndTime - ticket.serviceStartTime)
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    Belum ada tiket yang dilayani.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
