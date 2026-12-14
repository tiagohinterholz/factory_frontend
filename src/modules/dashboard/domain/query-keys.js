// Query key do Dashboard — uma query só (GET /dashboard/).
export const dashboardKeys = {
  all: ["dashboard"],
  financialMonth: (entryType, status, dateFrom, dateTo) => [
    ...dashboardKeys.all,
    "financial-month-entries",
    entryType,
    status,
    dateFrom,
    dateTo,
  ],
}
