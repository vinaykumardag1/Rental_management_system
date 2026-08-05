"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import {
  Printer,
  ArrowLeft,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  Building2,
  PieChart,
  Calendar,
  FileText,
  FileSpreadsheet,
} from "lucide-react";
import Logo from "@/components/Logo";

function MonthlyReportContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { activePg } = useAuthStore();

  const pgId = searchParams.get("pgId") || activePg?.id;
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(
    parseInt(searchParams.get("month") || (now.getMonth() + 1).toString(), 10)
  );
  const [selectedYear, setSelectedYear] = useState(
    parseInt(searchParams.get("year") || now.getFullYear().toString(), 10)
  );

  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMonthlyReport() {
      if (!pgId || pgId === "all") {
        setError("Please select a specific property context to view this report.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/pg/${pgId}/reports/monthly?month=${selectedMonth}&year=${selectedYear}`);
        setReportData(res.data);
      } catch (err: any) {
        console.error("Fetch monthly report error:", err);
        setError(err.response?.data?.error || "Failed to compile monthly report data.");
      } finally {
        setLoading(false);
      }
    }

    fetchMonthlyReport();
  }, [pgId, selectedMonth, selectedYear]);

  const handlePrint = () => {
    window.print();
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const m = parseInt(e.target.value, 10);
    setSelectedMonth(m);
    router.push(`/reports/monthly?pgId=${pgId}&month=${m}&year=${selectedYear}`);
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const y = parseInt(e.target.value, 10);
    setSelectedYear(y);
    router.push(`/reports/monthly?pgId=${pgId}&month=${selectedMonth}&year=${y}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-500 mb-4" />
        <p className="text-sm text-slate-400">Calculating monthly financial ledger & expense metrics...</p>
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
        <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl p-6 max-w-md text-center">
          <p className="text-sm font-bold text-rose-400 mb-3">{error || "Property context missing."}</p>
          <button
            onClick={() => router.push("/dashboard")}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg transition"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { property, period, capacity, financialSummary, categoryBreakdown, expenses, rents } = reportData;

  const monthsList = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-8 selection:bg-cyan-500 selection:text-white">
      {/* Top Header & Screen Controls */}
      <div className="max-w-6xl mx-auto mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <div className="h-4 w-px bg-slate-800" />
          <Logo size="sm" light />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Month Selector */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs">
            <Calendar className="h-3.5 w-3.5 text-cyan-400" />
            <select
              value={selectedMonth}
              onChange={handleMonthChange}
              className="bg-transparent text-white focus:outline-none font-semibold"
            >
              {monthsList.map((m) => (
                <option key={m.value} value={m.value} className="bg-slate-900 text-white">
                  {m.label}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={handleYearChange}
              className="bg-transparent text-white focus:outline-none font-semibold"
            >
              {[2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y} className="bg-slate-900 text-white">
                  {y}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition"
          >
            <Printer className="h-4 w-4" />
            Print PDF Report
          </button>
        </div>
      </div>

      {/* Printable Report Container */}
      <div className="max-w-6xl mx-auto bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none print:max-w-none print:w-full border border-slate-200">
        {/* Banner Header */}
        <div className="bg-slate-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Logo size="md" light />
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-semibold uppercase tracking-wider">
                Monthly Financial Audit
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{property.name}</h1>
            <p className="text-xs text-slate-400 mt-1">{property.address}</p>
            <p className="text-xs text-slate-400">Property Owner: {property.ownerName} | Contact: {property.phone}</p>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-left sm:text-right min-w-[200px]">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Report Period</p>
            <p className="text-lg font-bold text-cyan-400 mb-1">{period.monthName} {period.year}</p>
            <div className="text-[11px] text-slate-300 space-y-0.5">
              <p>Active Tenants: <strong>{capacity.activeTenants} Residents</strong></p>
              <p>Capacity: <strong>{capacity.totalRooms} Rooms / {capacity.totalBeds} Beds</strong></p>
            </div>
          </div>
        </div>

        {/* Report Main Content */}
        <div className="p-6 sm:p-8">
          {/* Key KPI Financial Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-bold uppercase text-slate-500 mb-1">Total Rent Collected</p>
              <p className="text-xl font-extrabold text-emerald-600 font-mono">
                ₹{financialSummary.totalRentCollected.toLocaleString()}
              </p>
              <p className="text-[10px] text-slate-500 mt-1">Billed: ₹{financialSummary.totalRentBilled.toLocaleString()}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-bold uppercase text-slate-500 mb-1">Total Monthly Expenses</p>
              <p className="text-xl font-extrabold text-rose-600 font-mono">
                ₹{financialSummary.totalExpenses.toLocaleString()}
              </p>
              <p className="text-[10px] text-slate-500 mt-1">{expenses.length} expense entries recorded</p>
            </div>

            <div className="p-4 rounded-xl bg-cyan-50 border border-cyan-200">
              <p className="text-xs font-bold uppercase text-cyan-800 mb-1">Avg Expense / Tenant</p>
              <p className="text-xl font-extrabold text-cyan-700 font-mono">
                ₹{financialSummary.avgExpensePerTenant.toLocaleString()}
              </p>
              <p className="text-[10px] text-cyan-700 mt-1">Based on {capacity.activeTenants} active residents</p>
            </div>

            <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200">
              <p className="text-xs font-bold uppercase text-indigo-800 mb-1">Avg Expense / Room</p>
              <p className="text-xl font-extrabold text-indigo-700 font-mono">
                ₹{financialSummary.avgExpensePerRoom.toLocaleString()}
              </p>
              <p className="text-[10px] text-indigo-700 mt-1">Based on {capacity.totalRooms} property rooms</p>
            </div>
          </div>

          {/* Net Profit Summary Bar */}
          <div className={`mb-8 p-5 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
            financialSummary.netProfit >= 0
              ? "bg-emerald-50 border-emerald-300 text-emerald-950"
              : "bg-rose-50 border-rose-300 text-rose-950"
          }`}>
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
                Net Operating Income (Cashflow Result)
              </h3>
              <p className="text-xs opacity-80">Total Rent Collected minus Total Operating Expenses</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black font-mono">
                ₹{financialSummary.netProfit.toLocaleString()}
              </span>
              <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded bg-white/80 border">
                {financialSummary.profitMargin}% Margin
              </span>
            </div>
          </div>

          {/* Categorized Expense Breakdown Section */}
          <div className="mb-8">
            <h3 className="text-sm font-bold uppercase text-slate-800 tracking-wider mb-4 flex items-center gap-2">
              <PieChart className="h-4 w-4 text-cyan-600" /> Categorized Expense Allocation
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.keys(categoryBreakdown).length === 0 ? (
                <p className="text-xs text-slate-500 italic col-span-2">No expenses logged for this billing period.</p>
              ) : (
                Object.entries(categoryBreakdown).map(([category, amount]: [string, any]) => {
                  const percentage = Math.round((amount / (financialSummary.totalExpenses || 1)) * 100);
                  return (
                    <div key={category} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-800">{category}</p>
                        <p className="text-[11px] text-slate-500">{percentage}% of total operating expenses</p>
                      </div>
                      <p className="text-sm font-bold font-mono text-slate-900">₹{amount.toLocaleString()}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Detailed Itemized Expense Ledger Table */}
          <div className="mb-8">
            <h3 className="text-sm font-bold uppercase text-slate-800 tracking-wider mb-3">Itemized Expense Records</h3>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 border-y border-slate-200 text-slate-700 font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Title / Details</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-slate-500 italic">No expense entries recorded for this month.</td>
                  </tr>
                ) : (
                  expenses.map((exp: any) => (
                    <tr key={exp.id}>
                      <td className="py-2.5 px-3">{new Date(exp.date).toLocaleDateString("en-GB")}</td>
                      <td className="py-2.5 px-3 font-medium">{exp.title}</td>
                      <td className="py-2.5 px-3 text-slate-600">{exp.category}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-600">₹{Number(exp.amount).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 border-t-2 border-slate-900 font-bold">
                  <td colSpan={3} className="py-3 px-3 uppercase">Total Expenses Logged</td>
                  <td className="py-3 px-3 text-right font-mono text-rose-700 text-sm">₹{financialSummary.totalExpenses.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Footer Notice */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-500 gap-2">
            <p>RentPGMS Owner Audit System • Verified Monthly Financial Report</p>
            <p>Generated on {new Date().toLocaleDateString("en-GB")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MonthlyReportPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-sm">
        Loading Monthly Report...
      </div>
    }>
      <MonthlyReportContent />
    </Suspense>
  );
}
