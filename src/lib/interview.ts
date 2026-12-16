export function formatInterviewSchedule(iso: string, requestedTimeZone = "UTC") {
  const value = new Date(iso);
  if (Number.isNaN(value.getTime())) throw new Error("Choose a valid interview date and time");

  let timeZone = requestedTimeZone || "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(value);
  } catch {
    timeZone = "UTC";
  }

  return {
    date: new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone }).format(value),
    time: new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone,
      timeZoneName: "short",
    }).format(value),
  };
}
