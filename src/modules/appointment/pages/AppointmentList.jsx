import { useState } from "react"
import { useAppointment } from "../hooks/useAppointment"
import AppointmentCalendar from "../components/AppointmentCalendar"
import { startOfWeek } from "@/modules/appointment/domain"

export default function AppointmentList() {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()))
  const { appointments, loading, updating } = useAppointment(weekStart)

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      <div>
        <h1 className="text-3xl font-black text-ink tracking-tight">Agendamentos</h1>
        <p className="text-muted font-medium">Gerencie seus compromissos e horários</p>
      </div>

      <AppointmentCalendar
        appointments={appointments}
        loading={loading || updating}
        weekStart={weekStart}
        onWeekChange={setWeekStart}
      />

      {loading && appointments.length === 0 && (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
        </div>
      )}

      {appointments.length === 0 && !loading && !updating && (
        <div className="bg-surface rounded-2xl border border-dotted border-line p-12 text-center">
          <p className="text-muted font-medium">Nenhum agendamento nesta semana.</p>
        </div>
      )}
    </div>
  )
}
