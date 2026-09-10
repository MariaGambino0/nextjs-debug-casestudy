export type Member = {
  id: string;
  name: string;
  role: string;
  email: string;
  status: "active" | "away" | "offline";
  openTickets: number;
};

export const MEMBERS: Member[] = [
  { id: "1", name: "Ada Fournier", role: "Frontend engineer", email: "ada@example.com", status: "active", openTickets: 3 },
  { id: "2", name: "Bruno Salvi", role: "Backend engineer", email: "bruno@example.com", status: "active", openTickets: 7 },
  { id: "3", name: "Chiara Neri", role: "Product designer", email: "chiara@example.com", status: "away", openTickets: 1 },
  { id: "4", name: "Dan Whitfield", role: "QA engineer", email: "dan@example.com", status: "offline", openTickets: 0 },
  { id: "5", name: "Elena Costa", role: "Backend engineer", email: "elena@example.com", status: "active", openTickets: 5 },
  { id: "6", name: "Farid Aziz", role: "DevOps engineer", email: "farid@example.com", status: "active", openTickets: 2 },
  { id: "7", name: "Greta Lindqvist", role: "Frontend engineer", email: "greta@example.com", status: "away", openTickets: 4 },
  { id: "8", name: "Hugo Marchetti", role: "Support lead", email: "hugo@example.com", status: "active", openTickets: 11 },
  { id: "9", name: "Ines Duarte", role: "Data engineer", email: "ines@example.com", status: "offline", openTickets: 0 },
  { id: "10", name: "Jonas Kraft", role: "Engineering manager", email: "jonas@example.com", status: "active", openTickets: 6 },
];

/** Case-insensitive search over name, role and email. */
export function searchMembers(query: string): Member[] {
  const q = query.trim().toLowerCase();
  if (!q) return MEMBERS;

  return MEMBERS.filter(
    (member) =>
      member.name.toLowerCase().includes(q) ||
      member.role.toLowerCase().includes(q) ||
      member.email.toLowerCase().includes(q),
  );
}

export function teamStats() {
  return {
    total: MEMBERS.length,
    active: MEMBERS.filter((m) => m.status === "active").length,
    openTickets: MEMBERS.reduce((sum, m) => sum + m.openTickets, 0),
  };
}
