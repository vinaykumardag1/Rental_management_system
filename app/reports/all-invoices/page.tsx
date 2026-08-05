"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import {
  Printer,
  ArrowLeft,
  Calendar,
  Building2,
  CheckCircle2,
  AlertCircle,
  FileText,
} from "lucide-react";
import Logo from "@/components/Logo";

function AllInvoicesContent() {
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
  const [batchData, setBatchData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBatchInvoices() {
      if (!pgId || pgId === "all") {
        setError("Please select a specific property context to generate batch invoices.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/pg/${pgId}/reports/invoices?month=${selectedMonth}&year=${selectedYear}`);
        setBatchData(res.data);
      } catch (err: any) {
        console.error("Fetch batch invoices error:", err);
        setError(err.response?.data?.error || "Failed to load batch tenant invoices.");
      } finally {
        setLoading(false);
      }
    }

    fetchBatchInvoices();
  }, [pgId, selectedMonth, selectedYear]);

  const handlePrint = () => {
    window.print();
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const m = parseInt(e.target.value, 10);
    setSelectedMonth(m);
    router.push(`/reports/all-invoices?pgId=${pgId}&month=${m}&year=${selectedYear}`);
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const y = parseInt(e.target.value, 10);
    setSelectedYear(y);
    router.push(`/reports/all-invoices?pgId=${pgId}&month=${selectedMonth}&year=${y}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-500 mb-4" />
        <p className="text-sm text-slate-400">Compiling all tenant invoices for single-file batch export...</p>
      </div>
    );
  }

  if (error || !batchData) {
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

  const { property, month, year, invoices } = batchData;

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

  const monthName = monthsList.find((m) => m.value === month)?.label || "";
  const pgVpa = property?.settings?.find((s: any) => s.key === "UPI_VPA")?.value || "payments@upi";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-8">
      {/* Screen Controls Header */}
      <div className="max-w-4xl mx-auto mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 print:hidden">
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
            Batch Print / Save All ({invoices.length})
          </button>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center my-12">
          <FileText className="h-12 w-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Invoices Found</h3>
          <p className="text-xs text-slate-400">No rent invoices have been generated for {monthName} {year} yet.</p>
        </div>
      ) : (
        <div className="space-y-12 print:space-y-0">
          {invoices.map((rent: any, idx: number) => {
            const tenant = rent.tenant;
            const isPaid = rent.status === "PAID";
            const invoiceNumber = `INV-${year}-${month.toString().padStart(2, "0")}-${rent.id.substring(0, 6).toUpperCase()}`;

            return (
              <div
                key={rent.id}
                className="max-w-4xl mx-auto bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none print:max-w-none print:w-full border border-slate-200 print:break-after-page mb-8"
              >
                {/* Header Bar */}
                <div className="bg-slate-900 text-white p-6 flex justify-between items-center border-b border-slate-800">
                  <div>
                    <h2 className="text-lg font-bold text-white">{property.name}</h2>
                    <p className="text-xs text-slate-400">{property.address} • Phone: {property.phone}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-cyan-400 block">{invoiceNumber}</span>
                    <span className="text-[11px] text-slate-300">Tenant {idx + 1} of {invoices.length}</span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6">
                  {/* Status Banner */}
                  <div className={`mb-4 p-3 rounded-lg border flex items-center justify-between ${
                    isPaid ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-amber-50 border-amber-300 text-amber-900"
                  }`}>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      {isPaid ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
                      <span>{isPaid ? "PAID & VERIFIED" : `UNPAID - DUE BALANCE: ₹${rent.remainingBalance || rent.totalAmount}`}</span>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white uppercase">{rent.status}</span>
                  </div>

                  {/* Customer Info */}
                  <div className="grid grid-cols-2 gap-4 mb-4 text-xs pb-4 border-b border-slate-200">
                    <div>
                      <p className="text-slate-500 font-bold uppercase">Resident</p>
                      <p className="text-sm font-bold text-slate-900">{tenant?.name}</p>
                      <p className="text-slate-600">{tenant?.phone} • {tenant?.email}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 font-bold uppercase">Room / Bed</p>
                      <p className="text-sm font-bold text-slate-900">Room {tenant?.bed?.room?.number || "N/A"} | Bed {tenant?.bed?.number || "N/A"}</p>
                      <p className="text-slate-600">Due Date: {new Date(rent.dueDate).toLocaleDateString("en-GB")}</p>
                    </div>
                  </div>

                  {/* Itemized Table */}
                  <table className="w-full text-left text-xs mb-4">
                    <thead>
                      <tr className="bg-slate-100 font-bold border-y text-slate-700">
                        <th className="py-2 px-3">Item</th>
                        <th className="py-2 px-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      <tr>
                        <td className="py-2 px-3 font-semibold">Rent Amount</td>
                        <td className="py-2 px-3 text-right font-mono font-medium">₹{Number(rent.rentAmount).toLocaleString()}</td>
                      </tr>
                      {Number(rent.foodAmount) > 0 && (
                        <tr>
                          <td className="py-2 px-3">Food Charges</td>
                          <td className="py-2 px-3 text-right font-mono">₹{Number(rent.foodAmount).toLocaleString()}</td>
                        </tr>
                      )}
                      {Number(rent.electricityAmount) > 0 && (
                        <tr>
                          <td className="py-2 px-3">Electricity</td>
                          <td className="py-2 px-3 text-right font-mono">₹{Number(rent.electricityAmount).toLocaleString()}</td>
                        </tr>
                      )}
                      {Number(rent.maintenanceAmount) > 0 && (
                        <tr>
                          <td className="py-2 px-3">Maintenance</td>
                          <td className="py-2 px-3 text-right font-mono">₹{Number(rent.maintenanceAmount).toLocaleString()}</td>
                        </tr>
                      )}
                      {Number(rent.lateFee) > 0 && (
                        <tr>
                          <td className="py-2 px-3 text-amber-700">Late Fee</td>
                          <td className="py-2 px-3 text-right font-mono text-amber-700">₹{Number(rent.lateFee).toLocaleString()}</td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50 font-bold text-sm border-t-2 border-slate-900">
                        <td className="py-2.5 px-3">Total Amount</td>
                        <td className="py-2.5 px-3 text-right text-cyan-700 font-mono">₹{Number(rent.totalAmount).toLocaleString()}</td>
                      </tr>
                    </tfoot>
                  </table>

                  <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-200">
                    <p>RentPGMS Consolidated Ledger Invoice • UPI: {pgVpa}</p>
                    <p>Generated for Owner Batch Records</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AllInvoicesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-sm">
        Loading Batch Invoices...
      </div>
    }>
      <AllInvoicesContent />
    </Suspense>
  );
}
