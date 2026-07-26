import { Prisma } from "@prisma/client";

/**
 * Recalculates and updates the totalPaid, remainingBalance, and status of a Rent record.
 * This runs within a database transaction.
 * 
 * Rules:
 * - If Remaining Balance == 0 -> Status = PAID
 * - If Remaining Balance > 0:
 *   - If Due Date Passed -> Status = OVERDUE
 *   - Else if Amount Paid > 0 -> Status = PARTIALLY_PAID
 *   - Else (Amount Paid == 0) -> Status = UNPAID
 */
export async function updateRentTotalsAndStatus(
  tx: Prisma.TransactionClient,
  rentId: string
) {
  // Fetch the rent and all successful/completed payments
  const rent = await tx.rent.findUnique({
    where: { id: rentId },
    include: {
      payments: {
        where: {
          status: {
            in: ["COMPLETED", "SUCCESS"] // Support both new COMPLETED and legacy SUCCESS statuses
          }
        }
      }
    }
  });

  if (!rent) {
    throw new Error(`Rent record ${rentId} not found`);
  }

  // Sum up all successful payments
  const totalPaid = rent.payments.reduce((sum, payment) => {
    return sum + Number(payment.amount);
  }, 0);

  const totalAmount = Number(rent.totalAmount);
  const remainingBalance = Math.max(0, totalAmount - totalPaid);

  let status = "UNPAID";
  if (remainingBalance === 0) {
    status = "PAID";
  } else {
    // Check if due date passed
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(rent.dueDate);
    due.setHours(0, 0, 0, 0);

    if (due < today) {
      status = "OVERDUE";
    } else if (totalPaid > 0) {
      status = "PARTIALLY_PAID";
    } else {
      status = "UNPAID";
    }
  }

  // Update Rent record status and aggregates
  const updatedRent = await tx.rent.update({
    where: { id: rentId },
    data: {
      totalPaid: new Prisma.Decimal(totalPaid),
      remainingBalance: new Prisma.Decimal(remainingBalance),
      status,
    },
    include: {
      tenant: true,
      pg: true
    }
  });

  return updatedRent;
}
