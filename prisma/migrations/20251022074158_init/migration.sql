-- CreateEnum
CREATE TYPE "Role" AS ENUM ('MANAGER_TRAFFIC', 'MANAGER_OPERATIONAL', 'PETUGAS_LAPANGAN');

-- CreateEnum
CREATE TYPE "KategoriKendaraan" AS ENUM ('PLAZA', 'DEREK', 'KAMTIB', 'RESCUE');

-- CreateEnum
CREATE TYPE "StatusInspeksi" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED_BY_TRAFFIC', 'APPROVED_BY_OPERATIONAL', 'REJECTED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inspeksi" (
    "id" TEXT NOT NULL,
    "kategoriKendaraan" "KategoriKendaraan" NOT NULL,
    "nomorKendaraan" TEXT NOT NULL,
    "lokasiInspeksi" TEXT NOT NULL,
    "tanggalInspeksi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "namaPetugas" TEXT NOT NULL,
    "nipPetugas" TEXT NOT NULL,
    "namaPetugas2" TEXT,
    "nipPetugas2" TEXT,
    "nomorSTNK" TEXT,
    "masaBerlakuSTNK" TIMESTAMP(3),
    "fotoSTNK" TEXT,
    "nomorKIR" TEXT,
    "masaBerlakuKIR" TIMESTAMP(3),
    "fotoKIR" TEXT,
    "masaBerlakuSIMPetugas1" TIMESTAMP(3),
    "fotoSIMPetugas1" TEXT,
    "masaBerlakuSIMPetugas2" TIMESTAMP(3),
    "fotoSIMPetugas2" TEXT,
    "tanggalService" TIMESTAMP(3),
    "fotoService" TEXT,
    "jumlahBBM" TEXT,
    "fotoBBM" TEXT,
    "dataKhusus" JSONB,
    "kelengkapanKendaraan" JSONB,
    "catatan" TEXT,
    "status" "StatusInspeksi" NOT NULL DEFAULT 'DRAFT',
    "needsApproval" BOOLEAN NOT NULL DEFAULT true,
    "approvedByTraffic" TEXT,
    "approvedAtTraffic" TIMESTAMP(3),
    "ttdManagerTraffic" TEXT,
    "approvedByOperational" TEXT,
    "approvedAtOperational" TIMESTAMP(3),
    "ttdManagerOperasional" TEXT,
    "rejectionNote" TEXT,
    "rejectedBy" TEXT,
    "rejectedAt" TIMESTAMP(3),
    "pdfUrl" TEXT,
    "pdfGeneratedAt" TIMESTAMP(3),
    "petugasId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inspeksi_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "inspeksi_status_idx" ON "inspeksi"("status");

-- CreateIndex
CREATE INDEX "inspeksi_petugasId_idx" ON "inspeksi"("petugasId");

-- CreateIndex
CREATE INDEX "inspeksi_createdAt_idx" ON "inspeksi"("createdAt");

-- CreateIndex
CREATE INDEX "inspeksi_kategoriKendaraan_idx" ON "inspeksi"("kategoriKendaraan");

-- CreateIndex
CREATE INDEX "inspeksi_tanggalInspeksi_idx" ON "inspeksi"("tanggalInspeksi");

-- CreateIndex
CREATE INDEX "inspeksi_petugasId_status_idx" ON "inspeksi"("petugasId", "status");

-- CreateIndex
CREATE INDEX "inspeksi_status_createdAt_idx" ON "inspeksi"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "inspeksi" ADD CONSTRAINT "inspeksi_petugasId_fkey" FOREIGN KEY ("petugasId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
