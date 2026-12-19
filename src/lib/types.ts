export type Species = "cho" | "meo" | "khac";
export type ApptStatus = "cho_duyet" | "da_duyet" | "hoan_thanh" | "da_huy";

export interface Service { id: string; name: string; price: number; durationMin: number; description: string; icon: string; active: boolean; }
export interface Doctor {
  id: string; name: string; specialty: string; experienceYears: number; bio: string;
  color: string; active: boolean;
  /** Ảnh đại diện: URL http(s) hoặc data URL (seed mode). Rỗng = avatar minh họa theo giới tính. */
  avatar?: string;
  gender?: "nu" | "nam";
}
export interface Customer { id: string; name: string; phone: string; email?: string; address?: string; createdAt: string; }
export interface Pet { id: string; customerId: string; name: string; species: Species; breed: string; ageYears: number; weightKg: number; note?: string; }
export interface RescheduleEntry {
  at: string; fromDate: string; fromTime: string; fromDoctorId: string;
  toDate: string; toTime: string; toDoctorId: string;
}
export interface Appointment {
  id: string; code: string; customerId: string; petId: string; serviceId: string; doctorId: string;
  date: string; time: string; status: ApptStatus; symptoms: string; createdAt: string;
  /** Lịch sử đổi lịch (khách tự đổi ở /tra-cuu), giữ nguyên mã đặt lịch. */
  history?: RescheduleEntry[];
}
export type PaymentMethod = "tien_mat" | "chuyen_khoan" | "vietqr";
export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  tien_mat: "Tiền mặt", chuyen_khoan: "Chuyển khoản", vietqr: "VietQR",
};
export interface Payment {
  id: string; appointmentId: string; invoiceCode: string; amount: number;
  method: PaymentMethod; note?: string; paidAt: string; // YYYY-MM-DD
}
export interface MedicalRecord {
  id: string; appointmentId?: string; petId: string; doctorId?: string; date: string;
  diagnosis: string; prescription: string; careGuide: string; summary?: string;
}
export interface Vaccination { id: string; petId: string; vaccine: string; date: string; nextDate: string; done: boolean; }
export interface ClinicSettings {
  openTime: string; closeTime: string; lunchStart: string; lunchEnd: string; slotMinutes: number;
  geminiKey?: string; openrouterKey?: string; openrouterModel?: string;
  /** VietQR nhận thanh toán: mã BIN ngân hàng + số tài khoản + tên chủ tài khoản. */
  bankBin?: string; bankAccount?: string; bankAccountName?: string;
}
export interface Db {
  services: Service[]; doctors: Doctor[]; customers: Customer[]; pets: Pet[];
  appointments: Appointment[]; medicalRecords: MedicalRecord[]; vaccinations: Vaccination[]; payments: Payment[];
  settings: ClinicSettings;
}
export const STATUS_LABEL: Record<ApptStatus, string> = {
  cho_duyet: "Chờ duyệt", da_duyet: "Đã duyệt", hoan_thanh: "Hoàn thành", da_huy: "Đã hủy",
};
export const SPECIES_LABEL: Record<Species, string> = { cho: "Chó", meo: "Mèo", khac: "Khác" };
