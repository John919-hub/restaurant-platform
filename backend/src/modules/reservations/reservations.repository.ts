import { prisma } from "../../config/database";
import type { Reservation } from "./reservations.types";

interface ReservationRow {
  id: number;
  name: string;
  email: string | null;
  phone: string;
  partySize: number;
  startsAt: Date;
  endsAt: Date;
  status: string;
  table: { label: string };
}

function toReservation(row: ReservationRow): Reservation {
  return {
    id: row.id,
    tableLabel: row.table.label,
    name: row.name,
    email: row.email,
    phone: row.phone,
    partySize: row.partySize,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    status: row.status,
  };
}

interface NewReservation {
  name: string;
  email: string | null;
  phone: string;
  partySize: number;
  startsAt: Date;
  endsAt: Date;
}

// Finds the smallest free table that fits and books it, all inside one
// transaction, so two people cannot book the same table at the same time.
export async function createReservationIfFree(
  input: NewReservation,
): Promise<Reservation | null> {
  return prisma.$transaction(
    async (tx) => {
      const tables = await tx.diningTable.findMany({
        where: { seats: { gte: input.partySize } },
        orderBy: { seats: "asc" },
      });

      for (const table of tables) {
        const clash = await tx.reservation.findFirst({
          where: {
            tableId: table.id,
            status: { in: ["PENDING", "CONFIRMED", "SEATED"] },
            startsAt: { lt: input.endsAt },
            endsAt: { gt: input.startsAt },
          },
        });

        if (!clash) {
          const row = await tx.reservation.create({
            data: { ...input, tableId: table.id, status: "PENDING"},
            include: { table: true },
          });

          return toReservation(row);
        }
      }

      return null;
    },
    { isolationLevel: "Serializable" },
  );
}

export async function findUpcomingReservations(): Promise<Reservation[]> {
  const rows = await prisma.reservation.findMany({
    where: { endsAt: { gte: new Date() } },
    include: { table: true },
    orderBy: { startsAt: "asc" },
  });

  return rows.map(toReservation);
}

export async function findReservationById(id: number): Promise<Reservation | null> {
  const row = await prisma.reservation.findUnique({
    where: { id },
    include: { table: true },
  });

  return row ? toReservation(row) : null;
}

export async function updateReservationStatus(id: number, status: string): Promise<Reservation> {
  const row = await prisma.reservation.update({
    where: { id },
    data: { status },
    include: { table: true },
  });

  return toReservation(row);
}