"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import {
  Printer,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Building2,
  User,
  Calendar,
  CreditCard,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import Logo from "@/components/Logo";

export default function TenantInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const rentId = params.rentId as string;

  const [loading, setLoading] = useState(true);
  const [rent, setRent] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchInvoice() {
      if (!rentId) return;
      try {
        setLoading(true);
        const res = await api.get(`/rent/${rentId}/invoice`);
        setRent(res.data);
      } catch (err: any) {
        console.error("Fetch invoice error:", err);
        setError(err.response?.data?.error || "Failed to load rent invoice document.");
      } finally {
        setLoading(false);
      }
    }

    fetchInvoice();
  }, [rentId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-500 mb-4" />
        <p className="text-sm text-slate-400">Compiling tenant invoice document...</p>
      </div>
    );
  }

  if (error || !rent) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
        <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl p-6 max-w-md text-center">
          <AlertCircle className="h-10 w-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-base font-bold mb-2">Invoice Not Found</h3>
          <p className="text-xs text-slate-300 mb-4">{error || "The requested invoice could not be located."}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const { tenant, pg, month, year, status } = rent;
  const isPaid = status === "PAID";

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const billingMonthStr = `${monthNames[month - 1]} ${year}`;
  const invoiceNumber = `INV-${year}-${month.toString().padStart(2, "0")}-${rent.id.substring(0, 6).toUpperCase()}`;

  const roomNumber = tenant?.bed?.room?.number || "N/A";
  const bedNumber = tenant?.bed?.number || "N/A";
  const floorNumber = tenant?.bed?.room?.floor?.number !== undefined ? `Floor ${tenant.bed.room.floor.number}` : "";

  // Dynamic UPI QR string
  const pgVpa = pg?.settings?.find((s: any) => s.key === "UPI_VPA")?.value || "payments@upi";
  const upiQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    `upi://pay?pa=${pgVpa}&pn=${encodeURIComponent(pg.name)}&am=${rent.totalAmount}&tn=Rent_${invoiceNumber}`
  )}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-8">
      {/* Screen Controls Header */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between print:hidden">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Printable Invoice Container */}
      <div className="max-w-4xl mx-auto bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none print:max-w-none print:w-full border border-slate-200">
        {/* Header Bar */}
        <div className="bg-slate-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Logo size="md" light />
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-semibold uppercase tracking-wider">
                Official Tax Invoice
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">{pg?.name}</h1>
            <p className="text-xs text-slate-400 mt-1">{pg?.address}</p>
            <p className="text-xs text-slate-400">Phone: {pg?.phone} | Manager: {pg?.owner?.name}</p>
          </div>

          <div className="text-left sm:text-right bg-slate-800/80 p-4 rounded-xl border border-slate-700 w-full sm:w-auto">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Invoice Number</p>
            <p className="text-sm font-mono font-bold text-cyan-400 mb-1">{invoiceNumber}</p>
            <p className="text-xs text-slate-300">Billing Period: <strong>{billingMonthStr}</strong></p>
            <p className="text-xs text-slate-300">
              Due Date: <strong>{new Date(rent.dueDate).toLocaleDateString("en-GB")}</strong>
            </p>
          </div>
        </div>

        {/* Invoice Body */}
        <div className="p-6 sm:p-8">
          {/* Status Banner */}
          <div className={`mb-6 p-4 rounded-xl border flex items-center justify-between ${
            isPaid
              ? "bg-emerald-50 border-emerald-300 text-emerald-900"
              : "bg-amber-50 border-amber-300 text-amber-900"
          }`}>
            <div className="flex items-center gap-3">
              {isPaid ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-6 w-6 text-amber-600 shrink-0" />
              )}
              <div>
                <p className="text-sm font-bold">
                  {isPaid ? "PAYMENT CONFIRMED & VERIFIED" : "PAYMENT DUE - UNPAID"}
                </p>
                <p className="text-xs opacity-80">
                  {isPaid
                    ? `Paid Total: ₹${rent.totalPaid} | Verified Digital Receipt`
                    : `Remaining Balance: ₹${rent.remainingBalance || rent.totalAmount}`}
                </p>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full font-extrabold text-xs uppercase tracking-wider ${
              isPaid ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"
            }`}>
              {status}
            </div>
          </div>

          {/* Customer & Room Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 pb-6 border-b border-slate-200">
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-cyan-600" /> Billed Resident Details
              </h3>
              <p className="text-base font-bold text-slate-900">{tenant?.name}</p>
              <p className="text-xs text-slate-600">Mobile: {tenant?.phone}</p>
              <p className="text-xs text-slate-600">Email: {tenant?.email}</p>
              {tenant?.aadhaarNum && (
                <p className="text-xs text-slate-500 mt-1">Aadhaar (Sanitized): XXXX-XXXX-{tenant.aadhaarNum.slice(-4)}</p>
              )}
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-cyan-600" /> Accommodation Info
              </h3>
              <p className="text-sm font-semibold text-slate-800">
                Room No: <strong className="text-slate-900">{roomNumber}</strong> | Bed: <strong className="text-slate-900">{bedNumber}</strong>
              </p>
              {floorNumber && <p className="text-xs text-slate-600">{floorNumber}</p>}
              <p className="text-xs text-slate-600 mt-1">Joining Date: {new Date(tenant?.joiningDate || Date.now()).toLocaleDateString("en-GB")}</p>
            </div>
          </div>

          {/* Itemized Charges Table */}
          <div className="mb-8">
            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3">Itemized Billing Breakdown</h3>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 border-y border-slate-200 text-slate-700 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Item Description</th>
                  <th className="py-3 px-4 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                <tr>
                  <td className="py-3 px-4 font-semibold">Monthly Bed Rent</td>
                  <td className="py-3 px-4 text-right font-mono font-medium">₹{Number(rent.rentAmount || 0).toLocaleString()}</td>
                </tr>
                {Number(rent.foodAmount) > 0 && (
                  <tr>
                    <td className="py-3 px-4">Food & Mess Charges</td>
                    <td className="py-3 px-4 text-right font-mono">₹{Number(rent.foodAmount).toLocaleString()}</td>
                  </tr>
                )}
                {Number(rent.electricityAmount) > 0 && (
                  <tr>
                    <td className="py-3 px-4">Electricity Utility Unit Charges</td>
                    <td className="py-3 px-4 text-right font-mono">₹{Number(rent.electricityAmount).toLocaleString()}</td>
                  </tr>
                )}
                {Number(rent.waterAmount) > 0 && (
                  <tr>
                    <td className="py-3 px-4">Water Supply Charges</td>
                    <td className="py-3 px-4 text-right font-mono">₹{Number(rent.waterAmount).toLocaleString()}</td>
                  </tr>
                )}
                {Number(rent.maintenanceAmount) > 0 && (
                  <tr>
                    <td className="py-3 px-4">Building Maintenance & Sanitation</td>
                    <td className="py-3 px-4 text-right font-mono">₹{Number(rent.maintenanceAmount).toLocaleString()}</td>
                  </tr>
                )}
                {Number(rent.lateFee) > 0 && (
                  <tr>
                    <td className="py-3 px-4 text-amber-700 font-medium">Late Payment Fee</td>
                    <td className="py-3 px-4 text-right font-mono text-amber-700">₹{Number(rent.lateFee).toLocaleString()}</td>
                  </tr>
                )}
                {Number(rent.prevBalance) > 0 && (
                  <tr>
                    <td className="py-3 px-4 text-slate-500">Carried Forward Previous Balance</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500">₹{Number(rent.prevBalance).toLocaleString()}</td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-900 bg-slate-50 font-bold text-sm">
                  <td className="py-3.5 px-4 text-slate-900">Total Invoice Amount</td>
                  <td className="py-3.5 px-4 text-right text-cyan-700 font-mono">₹{Number(rent.totalAmount).toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Payment Method & QR Code Box */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center p-5 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-2 flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-cyan-600" /> Instant UPI Payment Option
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed mb-2">
                Scan the dynamic UPI QR code with GPay, PhonePe, Paytm, or BHIM to settle your rent instantly.
              </p>
              <p className="text-xs font-mono font-semibold text-slate-800">
                UPI ID: <span className="bg-slate-200 px-2 py-0.5 rounded text-slate-900">{pgVpa}</span>
              </p>
            </div>

            <div className="flex flex-col items-center justify-center text-center border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6">
              {!isPaid ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={upiQrUrl}
                    alt="Dynamic UPI Payment QR Code"
                    className="w-32 h-32 rounded-lg border border-slate-300 p-1 bg-white shadow-sm mb-2"
                  />
                  <p className="text-[11px] text-slate-500 font-medium">Scan & Pay ₹{rent.remainingBalance || rent.totalAmount}</p>
                </>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 flex flex-col items-center">
                  <ShieldCheck className="h-10 w-10 text-emerald-600 mb-1" />
                  <p className="text-xs font-bold uppercase tracking-wider">PAID & VERIFIED</p>
                  <p className="text-[10px] text-emerald-700">Digital Receipt Generated</p>
                </div>
              )}
            </div>
          </div>

          {/* Terms Footnote */}
          <div className="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-500 gap-2">
            <p>RentPGMS Digital Invoice • Identity Secured in Vault • No Data Sale Guarantee</p>
            <p>Computer-generated invoice. No physical signature required.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
