/*
  Warnings:

  - A unique constraint covering the columns `[qrToken]` on the table `DiningTable` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "DiningTable" ADD COLUMN     "qrToken" TEXT;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "tableId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "DiningTable_qrToken_key" ON "DiningTable"("qrToken");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "DiningTable"("id") ON DELETE SET NULL ON UPDATE CASCADE;
