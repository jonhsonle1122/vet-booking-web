"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useAdmin } from "@/components/admin-data";
import { PAYMENT_METHOD_LABEL, type Appointment, type Payment, type PaymentMethod } from "@/lib/types";
import { fmtDate, fmtVnd, todayStr } from "@/lib/utils";

/** Ảnh VietQR đúng số tiền + nội dung mã lịch (img.vietqr.io, không cần khóa). */
function vietQrUrl(bankBin: string, account: string, accountName: string, amount: number, info: string): string {
  const q = new URLSearchParams({ amount: String(amount), addInfo: info, accountName });
  return `https://img.vietqr.io/image/${bankBin}-${account}-compact2.png?${q}`;
}

export default function AdminPaymentsPage() {
  const { data, mutate } = useAdmin();
  const [selectedId, setSelectedId] = useState("");
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>("vietqr");
  const [note, setNote] = useState("");
  const [invoice, setInvoice] = useState<Payment | null>(null);
  const [filter, setFilter] = useState<"tat_ca" | "chua_thu" | "da_thu">("tat_ca");

  const completed = useMemo(
    () => (data?.appointments ?? []).filter((a) => a.status === "hoan_thanh")
      .sort((x, y) => (y.date + y.time).localeCompare(x.date + x.time)),
    [data],
  );
  if (!data) return <p className="text-slate-400 py-10">Đang tải…</p>;

  const priceOf = (a: Appointment) => data.services.find((s) => s.id === a.serviceId)?.price ?? 0;
  const paymentOf = (apptId: string) => data.payments.find((p) => p.appointmentId === apptId);
  const collected = data.payments.reduce((sum, p) => sum + p.amount, 0);
  const estimated = completed.reduce((sum, a) => sum + priceOf(a), 0);
  const unpaid = completed.filter((a) => !paymentOf(a.id));
  const rows = completed.filter((a) =>
    filter === "tat_ca" ? true : filter === "da_thu" ? !!paymentOf(a.id) : !paymentOf(a.id));
  const selected = completed.find((a) => a.id === selectedId);
  const { bankBin, bankAccount, bankAccountName } = data.settings;
  const bankReady = !!(bankBin && bankAccount && bankAccountName);

  function pick(a: Appointment) {
    setSelectedId(a.id);
    setAmount(priceOf(a));
    setInvoice(paymentOf(a.id) ?? null);
  }

  async function recordPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const payload = {
      appointmentId: selected.id, amount, method, note: note.trim() || undefined, paidAt: todayStr(),
    };
    if (await mutate("payments", "upsert", payload)) {
      setNote("");
      // Hóa đơn hiện ngay sau khi ghi nhận (mã HD server sinh nếu chưa có).
      setInvoice({ id: "", invoiceCode: "HD-…", ...payload });
    }
  }

  const invoiceAppt = invoice ? data.appointments.find((a) => a.id === invoice.appointmentId) : undefined;
  const liveInvoice = invoice
    ? data.payments.find((p) => p.appointmentId === invoice.appointmentId) ?? invoice
    : null;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-teal-900">Thanh toán &amp; hóa đơn 🧾</h1>
      <p className="text-slate-500 text-sm mt-1">
        Ghi nhận thu tiền cho lịch đã hoàn thành. Doanh thu dashboard tính từ thanh toán thật đã ghi ở đây.
      </p>

      <div className="grid sm:grid-cols-3 gap-4 mt-5">
        <div className="card p-5">
          <div className="text-2xl">💰</div>
          <div className="font-extrabold text-2xl text-teal-800 mt-1">{fmtVnd(collected)}</div>
          <div className="font-semibold text-slate-600 text-sm">Đã thu thật</div>
          <div className="text-xs text-slate-400">{data.payments.length} hóa đơn đã ghi nhận</div>
        </div>
        <div className="card p-5">
          <div className="text-2xl">📋</div>
          <div className="font-extrabold text-2xl text-teal-800 mt-1">{fmtVnd(estimated)}</div>
          <div className="font-semibold text-slate-600 text-sm">Ước tính từ lịch hoàn thành</div>
          <div className="text-xs text-slate-400">giá gốc dịch vụ × {completed.length} lịch</div>
        </div>
        <div className="card p-5">
          <div className="text-2xl">⏳</div>
          <div className="font-extrabold text-2xl text-orange-600 mt-1">{fmtVnd(unpaid.reduce((s, a) => s + priceOf(a), 0))}</div>
          <div className="font-semibold text-slate-600 text-sm">Chưa thu</div>
          <div className="text-xs text-slate-400">{unpaid.length} lịch hoàn thành chưa ghi thanh toán</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-5">
        {([["tat_ca", "Tất cả lịch hoàn thành"], ["chua_thu", "⏳ Chưa thu"], ["da_thu", "✅ Đã thu"]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`chip py-2 px-4 text-sm transition ${filter === key ? "bg-teal-500 text-white" : "bg-white border border-teal-100 text-slate-600 hover:bg-teal-50"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_380px] gap-5 mt-4 items-start">
        <div className="card overflow-x-auto">
          <table className="w-full text-sm min-w-[620px]">
            <thead><tr className="text-left text-slate-400 border-b border-orange-100">
              <th className="p-4">Mã / Ngày</th><th className="p-4">Khách · Thú cưng · Dịch vụ</th>
              <th className="p-4">Số tiền</th><th className="p-4">Thanh toán</th>
            </tr></thead>
            <tbody className="divide-y divide-orange-50">
              {rows.map((a) => {
                const pay = paymentOf(a.id);
                return (
                  <tr key={a.id} onClick={() => pick(a)}
                    className={`cursor-pointer hover:bg-orange-50/50 ${selectedId === a.id ? "bg-teal-50/70" : ""}`}>
                    <td className="p-4"><b className="text-teal-800">{a.code}</b>
                      <span className="block text-slate-500">{fmtDate(a.date)} · {a.time}</span></td>
                    <td className="p-4"><b>{data.pets.find((p) => p.id === a.petId)?.name}</b> · {data.services.find((s) => s.id === a.serviceId)?.name}
                      <span className="block text-slate-500">{data.customers.find((c) => c.id === a.customerId)?.name} · {data.customers.find((c) => c.id === a.customerId)?.phone}</span></td>
                    <td className="p-4 font-bold">{fmtVnd(pay?.amount ?? priceOf(a))}</td>
                    <td className="p-4">
                      {pay
                        ? <span className="chip bg-emerald-100 text-emerald-700">✅ {pay.invoiceCode} · {PAYMENT_METHOD_LABEL[pay.method]}</span>
                        : <span className="chip bg-amber-100 text-amber-700">⏳ Chưa thu — bấm để ghi</span>}
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-400">Không có lịch nào ở mục này.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="space-y-5">
          {selected && !paymentOf(selected.id) && (
            <form className="card p-5 space-y-3" onSubmit={recordPayment}>
              <h2 className="font-extrabold text-teal-900">Ghi nhận thanh toán · {selected.code}</h2>
              <div><label className="label">Số tiền thu (đ)</label>
                <input type="number" min={1} step={1000} className="input font-bold" value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))} /></div>
              <div><label className="label">Phương thức</label>
                <select className="input" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
                  {Object.entries(PAYMENT_METHOD_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select></div>
              {method === "vietqr" && (
                bankReady ? (
                  <div className="text-center bg-teal-50/60 rounded-2xl p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={vietQrUrl(bankBin!, bankAccount!, bankAccountName!, amount, `PawCare ${selected.code}`)}
                      alt="Mã VietQR thanh toán" className="w-52 h-52 mx-auto rounded-xl bg-white" />
                    <p className="text-sm font-bold text-teal-900 mt-2">{fmtVnd(amount)} · nội dung: PawCare {selected.code}</p>
                    <p className="text-xs text-slate-500">{bankAccountName} · STK {bankAccount}</p>
                    <p className="text-xs text-slate-400 mt-1">Khách quét QR chuyển khoản xong, bấm ghi nhận bên dưới.</p>
                  </div>
                ) : (
                  <p className="text-sm bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-3.5 py-2.5">
                    Chưa cấu hình tài khoản VietQR — vào <Link href="/admin/cai-dat" className="font-bold underline">Cài đặt</Link> điền ngân hàng + số tài khoản để hiện mã QR.
                  </p>
                )
              )}
              <div><label className="label">Ghi chú (tùy chọn)</label>
                <input className="input" placeholder="VD: khách chuyển khoản lúc 10:15" value={note} onChange={(e) => setNote(e.target.value)} /></div>
              <button className="btn-primary w-full">💰 Ghi nhận đã thu {fmtVnd(amount)}</button>
            </form>
          )}

          {liveInvoice && invoiceAppt && (
            <div>
              <div id="pawcare-invoice" className="card p-6 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">🐾</span>
                    <div>
                      <div className="font-extrabold text-teal-900 leading-tight">PawCare</div>
                      <div className="text-xs text-orange-500 font-semibold">Phòng Khám Thú Y</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-lg">HÓA ĐƠN</div>
                    <div className="text-sm text-slate-500">{liveInvoice.invoiceCode}</div>
                  </div>
                </div>
                <div className="border-t border-dashed border-orange-200 mt-4 pt-4 text-sm space-y-1.5">
                  <p>Ngày thu: <b>{fmtDate(liveInvoice.paidAt)}</b> · Mã lịch: <b>{invoiceAppt.code}</b></p>
                  <p>Khách hàng: <b>{data.customers.find((c) => c.id === invoiceAppt.customerId)?.name}</b>
                    {" "}· {data.customers.find((c) => c.id === invoiceAppt.customerId)?.phone}</p>
                  <p>Thú cưng: <b>{data.pets.find((p) => p.id === invoiceAppt.petId)?.name}</b></p>
                  <p>Dịch vụ: <b>{data.services.find((s) => s.id === invoiceAppt.serviceId)?.name}</b>
                    {" "}· {data.doctors.find((d) => d.id === invoiceAppt.doctorId)?.name}</p>
                  <p>Ngày khám: {fmtDate(invoiceAppt.date)} {invoiceAppt.time}</p>
                  <p>Phương thức: {PAYMENT_METHOD_LABEL[liveInvoice.method]}</p>
                  {liveInvoice.note && <p>Ghi chú: {liveInvoice.note}</p>}
                </div>
                <div className="border-t border-dashed border-orange-200 mt-4 pt-4 flex items-center justify-between">
                  <span className="font-bold">TỔNG ĐÃ THU</span>
                  <span className="font-extrabold text-2xl text-teal-800">{fmtVnd(liveInvoice.amount)}</span>
                </div>
                <p className="text-center text-sm text-slate-400 mt-4">Cảm ơn bạn đã tin tưởng PawCare 🐾</p>
              </div>
              <button className="btn-peach w-full mt-3" onClick={() => window.print()}>🖨️ In hóa đơn</button>
            </div>
          )}

          {!selected && (
            <div className="card p-5 text-sm text-slate-500 leading-relaxed">
              Bấm vào một lịch hoàn thành bên trái để ghi nhận thanh toán hoặc xem/in hóa đơn.
              {!bankReady && <> VietQR chưa cấu hình — điền tài khoản nhận tiền ở <Link href="/admin/cai-dat" className="font-bold text-teal-700 underline">Cài đặt</Link>.</>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
