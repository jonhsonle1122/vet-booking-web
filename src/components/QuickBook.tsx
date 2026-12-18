"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Service } from "@/lib/types";
import { todayStr } from "@/lib/utils";

export default function QuickBook({ services }: { services: Service[] }) {
  const router = useRouter();
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [date, setDate] = useState(todayStr(1));
  return (
    <form className="card p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
      onSubmit={(e) => { e.preventDefault(); router.push(`/dat-lich?service=${serviceId}&date=${date}`); }}>
      <div className="flex-1">
        <label className="label">Dịch vụ</label>
        <select className="input" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          {services.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
        </select>
      </div>
      <div className="flex-1">
        <label className="label">Ngày khám</label>
        <input type="date" className="input" value={date} min={todayStr()} onChange={(e) => setDate(e.target.value)} />
      </div>
      <button type="submit" className="btn-peach whitespace-nowrap">Đặt lịch ngay →</button>
    </form>
  );
}
