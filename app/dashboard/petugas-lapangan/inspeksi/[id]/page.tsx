"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import PreviewInspeksi from "@/app/components/PreviewInspeksi";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Inspeksi {
  id: string;
  kategoriKendaraan: string;
  nomorKendaraan: string;
  lokasiInspeksi: string;
  tanggalInspeksi: string;
  namaPetugas: string;
  nipPetugas?: string;
  namaPetugas2?: string | null;
  nipPetugas2?: string | null;
  dataKhusus: any;
  status: string;
  ttdManagerTraffic?: string | null;
  ttdManagerOperasional?: string | null;
  approvedAtTraffic?: string | null;
  approvedAtOperational?: string | null;
  pdfUrl?: string | null;
  rejectionNote?: string | null;
  rejectedBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function DetailInspeksi() {
  const params = useParams();
  const router = useRouter();
  const [inspeksi, setInspeksi] = useState<Inspeksi | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewPdfUrl, setPreviewPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchInspeksi = async () => {
      try {
        console.log("Fetching inspeksi with ID:", params.id);
        const response = await fetch(`/api/inspeksi/${params.id}`);
        console.log("Response status:", response.status);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error("Error response:", errorData);
          throw new Error(errorData.error || "Gagal memuat data inspeksi");
        }
        
        const data = await response.json();
        console.log("Inspeksi data loaded:", data);
        setInspeksi(data);
      } catch (error: any) {
        console.error("Error fetching inspeksi:", error);
        alert(`Gagal memuat data inspeksi: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchInspeksi();
    }
  }, [params.id]);

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      DRAFT: { label: "💾 Draft", className: "bg-gray-100 text-gray-800 border-gray-300" },
      SUBMITTED: { label: "⏳ Menunggu Manager Traffic", className: "bg-yellow-100 text-yellow-800 border-yellow-300" },
      APPROVED_BY_TRAFFIC: { label: "🔵 Menunggu Manager Operasional", className: "bg-blue-100 text-blue-800 border-blue-300" },
      APPROVED_BY_OPERATIONAL: { label: "✅ APPROVED", className: "bg-green-100 text-green-800 border-green-300" },
      REJECTED: { label: "❌ DITOLAK", className: "bg-red-100 text-red-800 border-red-300" },
    };

    const config = statusConfig[status] || statusConfig.DRAFT;
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${config.className}`}>
        {config.label}
      </span>
    );
  };

  const generatePDFDocument = async (forPreview: boolean = false) => {
    if (!inspeksi) return null;
    
    try {
      
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const dataKhusus = inspeksi.dataKhusus || {};
      const kelengkapanSarana = dataKhusus.kelengkapanSarana || {};
      const kelengkapanKendaraan = dataKhusus.kelengkapanKendaraan || {};
      
      // Helper untuk kelengkapan list - EXACT SAME as PreviewInspeksi
      const getKelengkapanList = (kategori: string, type: 'sarana' | 'kendaraan'): string[] => {
        const lists: Record<string, { sarana: string[], kendaraan: string[] }> = {
          DEREK: {
            sarana: [
              "Towing Hook/Pengait Derek",
              "Winch/Kerekan",
              "Sling/Belt Derek",
              "Wheel Lift System",
              "Safety Chain/Rantai Pengaman",
              "Lampu Rotator Kuning",
              "Rambu Peringatan (Traffic Cone)",
              "Radio Komunikasi (HT)",
              "Alat Pemadam Api Ringan (APAR)",
              "Toolkit Derek Lengkap",
            ],
            kendaraan: [
              "STNK (Asli & Fotokopi)",
              "KIR Kendaraan",
              "Surat Izin Operasional",
              "Buku Panduan Kendaraan",
              "Ban Serep",
              "Dongkrak & Kunci Roda",
              "Segitiga Pengaman",
              "Kotak P3K",
              "Toolkit/Perkakas Dasar",
              "Dokumentasi Inspeksi Sebelumnya",
            ]
          },
          PLAZA: {
            sarana: [
              "Traffic Cone (min 10 unit)",
              "Safety Vest",
              "Rambu Lalu Lintas Portable",
              "Lampu Rotator/Warning Light",
              "Radio Komunikasi (HT)",
              "Alat Pemadam Api Ringan (APAR)",
              "Pembatas Jalan (Barier)",
              "Megaphone/TOA",
              "Alat Bantu Pernafasan (Masker)",
              "Peralatan Kebersihan",
            ],
            kendaraan: [
              "STNK (Asli & Fotokopi)",
              "KIR Kendaraan",
              "Surat Izin Operasional",
              "Buku Panduan Kendaraan",
              "Ban Serep",
              "Dongkrak & Kunci Roda",
              "Segitiga Pengaman",
              "Kotak P3K",
              "Toolkit/Perkakas Dasar",
              "Dokumentasi Inspeksi Sebelumnya",
            ]
          },
          KAMTIB: {
            sarana: [
              "Rompi keselamatan kerja",
              "Sepatu Safety",
              "Sabuk Pentungan dll",
            ],
            kendaraan: [
              "Rubber Cone",
              "Bendera Merah/Tongkat",
              "Handy Talky",
            ]
          },
          RESCUE: {
            sarana: [
              "Hydraulic Rescue Tool (Jaws of Life)",
              "Tali Kerma/Rope Rescue",
              "Harness & Karabiner",
              "Alat Pemotong (Cutter/Saw)",
              "Lampu Sorot/Searchlight",
              "Radio Komunikasi (HT)",
              "Tabung Oksigen Portable",
              "Alat Pemadam Api Ringan (APAR)",
              "Stretcher/Tandu Lipat",
              "Life Jacket/Pelampung",
            ],
            kendaraan: [
              "STNK (Asli & Fotokopi)",
              "KIR Kendaraan",
              "Surat Izin Operasional",
              "Buku Panduan Kendaraan",
              "Ban Serep",
              "Dongkrak & Kunci Roda",
              "Segitiga Pengaman",
              "Kotak P3K",
              "Toolkit/Perkakas Dasar",
              "Dokumentasi Inspeksi Sebelumnya",
            ]
          }
        };
        return lists[kategori]?.[type] || [];
      };

      const saranaList = getKelengkapanList(inspeksi.kategoriKendaraan, 'sarana');
      const kendaraanList = getKelengkapanList(inspeksi.kategoriKendaraan, 'kendaraan');

      // Add logo and header - PERSIS seperti attachment pertama
      let yPos = 20;
      
      try {
        // Add logo di kiri - ukuran proporsional dan tidak terlalu besar
        const logoImg = new Image();
        logoImg.src = '/logo/logo_jjc.png';
        await new Promise((resolve, reject) => {
          logoImg.onload = resolve;
          logoImg.onerror = reject;
          setTimeout(reject, 3000);
        }).catch(() => console.log('Logo not loaded'));
        
        if (logoImg.complete && logoImg.width > 0) {
          // Logo: 35x35mm - ukuran yang lebih proporsional
          doc.addImage(logoImg, 'PNG', 15, 12, 35, 35);
        }
      } catch (e) {
        console.log("Logo tidak tersedia, skip");
      }

      // Header text - positioned next to logo
      const textStartX = 55; // Start position after logo
      
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("PT JASAMARGA JALANLAYANG CIKAMPEK", textStartX, 24);
      
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("INSPEKSI PERIODIK KENDARAAN LAYANAN OPERASI", textStartX, 34);
      
      // Garis horizontal TEBAL di bawah header
      doc.setLineWidth(1.2);
      doc.line(10, 50, 200, 50);
      
      yPos = 57;

      // Info boxes - exact match with preview (improved layout)
      doc.setLineWidth(0.5);
      
      // Draw main border for info section
      doc.rect(10, yPos, 190, 20);
      // Vertical divider
      doc.line(105, yPos, 105, yPos + 20);
      
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      
      // Left box - Hari & Tanggal
      doc.text("HARI", 12, yPos + 6);
      doc.setFont("helvetica", "normal");
      doc.text(": " + new Date(inspeksi.tanggalInspeksi).toLocaleDateString('id-ID', { weekday: 'long' }), 30, yPos + 6);
      
      doc.setFont("helvetica", "bold");
      doc.text("TANGGAL", 12, yPos + 13);
      doc.setFont("helvetica", "normal");
      doc.text(": " + new Date(inspeksi.tanggalInspeksi).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }), 30, yPos + 13);
      
      // Right box - Unit & No Polisi
      doc.setFont("helvetica", "bold");
      doc.text("UNIT", 107, yPos + 6);
      doc.text(": " + inspeksi.kategoriKendaraan, 125, yPos + 6);
      
      doc.text("NO. POLISI", 107, yPos + 13);
      doc.setFontSize(10);
      doc.text(": " + inspeksi.nomorKendaraan, 125, yPos + 13);
      
      yPos += 22;

      // Kelengkapan Sarana Table with exact same logic as preview
      const getLabelSarana = () => {
        if (inspeksi.kategoriKendaraan === "KAMTIB") return "KELENGKAPAN PETUGAS";
        return `KELENGKAPAN SARANA ${inspeksi.kategoriKendaraan}`;
      };

      const saranaRows = saranaList.map((item, idx) => {
        const data = kelengkapanSarana[item];
        const isAda = data?.ada === true;
        const isTidak = data?.ada === false;
        const jumlah = isAda ? (data?.jumlah || '-') : '-';
        const isBaik = isAda && data?.kondisi === 'BAIK';
        const isRusakRingan = isAda && data?.kondisi === 'RUSAK_RINGAN';
        const isRusakBerat = isAda && data?.kondisi === 'RUSAK_BERAT';

        return [
          (idx + 1).toString(),
          item,
          isAda ? '✓' : '',
          isTidak ? '✓' : '',
          jumlah.toString(),
          isBaik ? '✓' : '',
          isRusakRingan ? '✓' : '',
          isRusakBerat ? '✓' : ''
        ];
      });

      autoTable(doc, {
        startY: yPos,
        head: [[
          { content: getLabelSarana(), colSpan: 8, styles: { halign: 'left', fontStyle: 'bold', fillColor: [200, 200, 200] } }
        ], [
          'NO', 'URAIAN', 
          { content: 'STATUS', colSpan: 2, styles: { halign: 'center' } },
          'JUMLAH',
          { content: 'KONDISI', colSpan: 3, styles: { halign: 'center' } }
        ], [
          '', '',
          'Ada', 'Tidak',
          '',
          'BAIK', 'RUSAK RINGAN', 'RUSAK BERAT'
        ]],
        body: saranaRows,
        theme: 'grid',
        styles: { 
          fontSize: 7, 
          cellPadding: 1.8, 
          lineColor: [0, 0, 0], 
          lineWidth: 0.3,
          textColor: [0, 0, 0]
        },
        headStyles: { 
          fillColor: [240, 240, 240], 
          textColor: [0, 0, 0], 
          fontStyle: 'bold', 
          halign: 'center', 
          fontSize: 7,
          lineWidth: 0.5
        },
        columnStyles: {
          0: { halign: 'center', cellWidth: 10 },
          1: { halign: 'left', cellWidth: 'auto' },
          2: { halign: 'center', cellWidth: 15 },
          3: { halign: 'center', cellWidth: 15 },
          4: { halign: 'center', cellWidth: 18 },
          5: { halign: 'center', cellWidth: 18 },
          6: { halign: 'center', cellWidth: 27 },
          7: { halign: 'center', cellWidth: 27 },
        },
        margin: { left: 10, right: 10 }
      });

      // Kelengkapan Kendaraan Table
      const kendaraanRows = kendaraanList.map((item, idx) => {
        const data = kelengkapanKendaraan[item];
        const isAda = data?.ada === true;
        const isTidak = data?.ada === false;
        const jumlah = isAda ? (data?.jumlah || '-') : '-';
        const isBaik = isAda && data?.kondisi === 'BAIK';
        const isRusakRingan = isAda && data?.kondisi === 'RUSAK_RINGAN';
        const isRusakBerat = isAda && data?.kondisi === 'RUSAK_BERAT';

        return [
          (idx + 1).toString(),
          item,
          isAda ? '✓' : '',
          isTidak ? '✓' : '',
          jumlah.toString(),
          isBaik ? '✓' : '',
          isRusakRingan ? '✓' : '',
          isRusakBerat ? '✓' : ''
        ];
      });

      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 1,
        head: [[
          { content: 'KELENGKAPAN KENDARAAN', colSpan: 8, styles: { halign: 'left', fontStyle: 'bold', fillColor: [200, 200, 200] } }
        ], [
          'NO', 'URAIAN',
          { content: 'STATUS', colSpan: 2, styles: { halign: 'center' } },
          'JUMLAH',
          { content: 'KONDISI', colSpan: 3, styles: { halign: 'center' } }
        ], [
          '', '',
          'Ada', 'Tidak',
          '',
          'BAIK', 'RUSAK RINGAN', 'RUSAK BERAT'
        ]],
        body: kendaraanRows,
        theme: 'grid',
        styles: { 
          fontSize: 7, 
          cellPadding: 1.8, 
          lineColor: [0, 0, 0], 
          lineWidth: 0.3,
          textColor: [0, 0, 0]
        },
        headStyles: { 
          fillColor: [240, 240, 240], 
          textColor: [0, 0, 0], 
          fontStyle: 'bold', 
          halign: 'center', 
          fontSize: 7,
          lineWidth: 0.5
        },
        columnStyles: {
          0: { halign: 'center', cellWidth: 10 },
          1: { halign: 'left', cellWidth: 'auto' },
          2: { halign: 'center', cellWidth: 15 },
          3: { halign: 'center', cellWidth: 15 },
          4: { halign: 'center', cellWidth: 18 },
          5: { halign: 'center', cellWidth: 18 },
          6: { halign: 'center', cellWidth: 27 },
          7: { halign: 'center', cellWidth: 27 },
        },
        margin: { left: 10, right: 10 }
      });

      // Masa Berlaku Dokumen Table - exact match with preview
      if (dataKhusus.masaBerlakuSTNK) {
        autoTable(doc, {
          startY: (doc as any).lastAutoTable.finalY + 1,
          head: [
            [{ content: 'MASA BERLAKU DOKUMEN', colSpan: 6, styles: { halign: 'left', fontStyle: 'bold', fillColor: [200, 200, 200], fontSize: 7 } }],
            [
              { content: 'STNK', styles: { fontStyle: 'bold', fontSize: 7 } },
              { content: 'KIR', styles: { fontStyle: 'bold', fontSize: 7 } },
              { content: 'SIM Operator 1', styles: { fontStyle: 'bold', fontSize: 7 } },
              { content: 'SIM Operator 2', styles: { fontStyle: 'bold', fontSize: 7 } },
              { content: 'Service', styles: { fontStyle: 'bold', fontSize: 7 } },
              { content: 'BBM', styles: { fontStyle: 'bold', fontSize: 7 } }
            ]
          ],
          body: [[
            dataKhusus.masaBerlakuSTNK ? new Date(dataKhusus.masaBerlakuSTNK).toLocaleDateString('id-ID', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '-',
            dataKhusus.masaBerlakuKIR ? new Date(dataKhusus.masaBerlakuKIR).toLocaleDateString('id-ID', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '-',
            dataKhusus.masaBerlakuSIMPetugas1 ? new Date(dataKhusus.masaBerlakuSIMPetugas1).toLocaleDateString('id-ID', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '-',
            dataKhusus.masaBerlakuSIMPetugas2 ? new Date(dataKhusus.masaBerlakuSIMPetugas2).toLocaleDateString('id-ID', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '-',
            (dataKhusus.tanggalService || dataKhusus.masaBerlakuService) ? new Date(dataKhusus.tanggalService || dataKhusus.masaBerlakuService).toLocaleDateString('id-ID', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '-',
            dataKhusus.jumlahBBM ? `${dataKhusus.jumlahBBM} BAR` : '-'
          ]],
          theme: 'grid',
          styles: { 
            fontSize: 7, 
            cellPadding: 2.5, 
            lineColor: [0, 0, 0], 
            lineWidth: 0.3, 
            halign: 'center',
            textColor: [0, 0, 0]
          },
          headStyles: { 
            fillColor: [240, 240, 240], 
            textColor: [0, 0, 0], 
            fontStyle: 'bold', 
            halign: 'center', 
            fontSize: 7,
            lineWidth: 0.5
          },
          margin: { left: 10, right: 10 }
        });
      }

      // NAMA PETUGAS - di halaman pertama
      yPos = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 8 : yPos + 8;
      
      // Check if we need new page for signatures
      if (yPos > 200) {
        doc.addPage();
        yPos = 20;
      }

      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.text("NAMA PETUGAS", 12, yPos);
      yPos += 8;

      if (inspeksi.kategoriKendaraan === "RESCUE") {
        // RESCUE: Only 1 petugas
        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text("Petugas Lapangan", 50, yPos, { align: 'center' });
        
        if (dataKhusus.ttdPetugas1) {
          try {
            doc.addImage(dataKhusus.ttdPetugas1, "PNG", 30, yPos + 3, 40, 20);
          } catch (e) {
            console.error("Error adding ttd petugas 1:", e);
          }
        }
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.text(dataKhusus.namaPetugas1 || inspeksi.namaPetugas, 50, yPos + 27, { align: 'center' });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6);
        doc.text(`NIP: ${dataKhusus.nipPetugas1 || '-'}`, 50, yPos + 31, { align: 'center' });
      } else {
        // DEREK, PLAZA, KAMTIB: 2 petugas side by side
        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        
        // Petugas 1
        doc.text("Petugas 1", 50, yPos, { align: 'center' });
        if (dataKhusus.ttdPetugas1) {
          try {
            doc.addImage(dataKhusus.ttdPetugas1, "PNG", 30, yPos + 3, 40, 20);
          } catch (e) {
            console.error("Error adding ttd petugas 1:", e);
          }
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.text(dataKhusus.namaPetugas1 || inspeksi.namaPetugas, 50, yPos + 27, { align: 'center' });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6);
        doc.text(`NIP: ${dataKhusus.nipPetugas1 || inspeksi.nipPetugas || '-'}`, 50, yPos + 31, { align: 'center' });

        // Petugas 2
        doc.setFontSize(7);
        doc.text("Petugas 2", 150, yPos, { align: 'center' });
        if (dataKhusus.ttdPetugas2) {
          try {
            doc.addImage(dataKhusus.ttdPetugas2, "PNG", 130, yPos + 3, 40, 20);
          } catch (e) {
            console.error("Error adding ttd petugas 2:", e);
          }
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.text(inspeksi.namaPetugas2 || dataKhusus.namaPetugas2 || '-', 150, yPos + 27, { align: 'center' });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6);
        doc.text(`NIP: ${inspeksi.nipPetugas2 || dataKhusus.nipPetugas2 || '-'}`, 150, yPos + 31, { align: 'center' });
      }

      // Manager Approval - di halaman pertama
      yPos += 40;
      doc.setLineWidth(0.3);
      doc.line(10, yPos, 200, yPos);
      yPos += 8;

      doc.setFontSize(7);
      
      // Manager Traffic
      doc.setFont("helvetica", "normal");
      doc.text("PT JMTO", 55, yPos, { align: 'center' });
      
      if (inspeksi.ttdManagerTraffic) {
        try {
          doc.addImage(inspeksi.ttdManagerTraffic, "PNG", 35, yPos + 3, 40, 18);
        } catch (e) {
          console.error("Error adding ttd manager traffic:", e);
        }
      }
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.text("Manager Traffic", 55, yPos + 25, { align: 'center' });
      if (inspeksi.approvedAtTraffic) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6);
        doc.text(new Date(inspeksi.approvedAtTraffic).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }), 55, yPos + 29, { align: 'center' });
      }

      // Manager Operational
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.text("PT JJC", 145, yPos, { align: 'center' });
      
      if (inspeksi.ttdManagerOperasional) {
        try {
          doc.addImage(inspeksi.ttdManagerOperasional, "PNG", 125, yPos + 3, 40, 18);
        } catch (e) {
          console.error("Error adding ttd manager operational:", e);
        }
      }
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.text("NIK", 145, yPos + 25, { align: 'center' });
      if (inspeksi.approvedAtOperational) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6);
        doc.text(new Date(inspeksi.approvedAtOperational).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }), 145, yPos + 29, { align: 'center' });
      }

      // Lampiran Foto Dokumen - mulai halaman kedua
      const photos = [
        { label: 'STNK', file: dataKhusus.fotoSTNK },
        { label: 'KIR', file: dataKhusus.fotoKIR },
        { label: 'SIM Petugas 1', file: dataKhusus.fotoSIMPetugas1 },
        { label: 'SIM Petugas 2', file: dataKhusus.fotoSIMPetugas2 },
        { label: 'Bukti Service', file: dataKhusus.fotoService },
        { label: 'BBM', file: dataKhusus.fotoBBM },
      ].filter(photo => photo.file);

      if (photos.length > 0) {
        // Split photos into pages of 3
        for (let i = 0; i < photos.length; i += 3) {
          doc.addPage();
          const pagePhotos = photos.slice(i, i + 3);
          const pageNum = Math.floor(i / 3) + 1;
          const totalPages = Math.ceil(photos.length / 3);
          
          yPos = 20;
          doc.setFontSize(9);
          doc.setFont("helvetica", "bold");
          doc.text("LAMPIRAN FOTO DOKUMEN", 15, yPos);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(7);
          doc.text(`Halaman ${pageNum} dari ${totalPages}`, 195, yPos, { align: 'right' });
          
          yPos = 30;
          
          for (const photo of pagePhotos) {
            try {
              doc.setFontSize(8);
              doc.setFont("helvetica", "bold");
              doc.text(`Foto ${photo.label}`, 15, yPos);
              
              // Add photo
              const img = new Image();
              img.src = photo.file;
              await new Promise((resolve) => {
                img.onload = resolve;
                img.onerror = resolve;
                setTimeout(resolve, 2000);
              });
              
              if (img.complete && img.width > 0) {
                const maxWidth = 180;
                const maxHeight = 60;
                let width = img.width;
                let height = img.height;
                
                const ratio = Math.min(maxWidth / width, maxHeight / height);
                width = width * ratio;
                height = height * ratio;
                
                const xPos = 15 + (180 - width) / 2;
                doc.addImage(img, 'JPEG', xPos, yPos + 5, width, height);
              }
              
              yPos += 70;
            } catch (e) {
              console.error(`Error adding photo ${photo.label}:`, e);
              yPos += 70;
            }
          }
        }
      }
      
      // Generate PDF as Blob (better for large files)
      const pdfBlob = doc.output("blob");
      const pdfDataUri = doc.output("datauristring");
      
      if (forPreview) {
        // For preview, just return the blob URL
        return URL.createObjectURL(pdfBlob);
      }
      
      // Save to database
      const response = await fetch(`/api/inspeksi/${inspeksi.id}/generate-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfDataUri }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Gagal menyimpan PDF");
      }
      
      const data = await response.json();
      
      // Update local state
      setInspeksi({
        ...inspeksi,
        pdfUrl: data.pdfUrl,
      });
      
      // Auto download using Blob (avoid blocked popup)
      const blobUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `Inspeksi_${inspeksi.nomorKendaraan}_${new Date(inspeksi.tanggalInspeksi).toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up blob URL
      setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
      
      alert("PDF berhasil dibuat dan didownload!");
      return null;
    } catch (error: any) {
      console.error("Error generating PDF:", error);
      if (!forPreview) {
        alert(error.message || "Gagal membuat PDF");
      }
      throw error;
    }
  };

  const handlePreviewPDF = async () => {
    try {
      setGeneratingPDF(true);
      const pdfUrl = await generatePDFDocument(true);
      if (pdfUrl) {
        setPreviewPdfUrl(pdfUrl);
        setShowPreview(true);
      }
    } catch (error) {
      console.error("Error previewing PDF:", error);
      alert("Gagal membuat preview PDF");
    } finally {
      setGeneratingPDF(false);
    }
  };

  const handleGeneratePDF = async () => {
    try {
      setGeneratingPDF(true);
      await generatePDFDocument(false);
    } catch (error) {
      // Error already handled in generatePDFDocument
    } finally {
      setGeneratingPDF(false);
    }
  };

  const handleClosePreview = () => {
    if (previewPdfUrl) {
      URL.revokeObjectURL(previewPdfUrl);
      setPreviewPdfUrl(null);
    }
    setShowPreview(false);
  };

  const handleDownloadPDF = () => {
    if (inspeksi?.pdfUrl) {
      try {
        // Convert data URI to Blob to avoid popup blocker
        const arr = inspeksi.pdfUrl.split(',');
        const mime = arr[0].match(/:(.*?);/)?.[1] || 'application/pdf';
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        
        // Create download link
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = `Inspeksi_${inspeksi.nomorKendaraan}_${new Date(inspeksi.tanggalInspeksi).toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up
        setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
      } catch (error) {
        console.error("Error downloading PDF:", error);
        alert("Gagal mendownload PDF. Silakan generate ulang.");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data inspeksi...</p>
        </div>
      </div>
    );
  }

  if (!inspeksi) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">Data inspeksi tidak ditemukan</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Detail Inspeksi</h1>
            <p className="text-gray-600">ID: {inspeksi.id}</p>
          </div>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Kembali
          </button>
        </div>

        {/* Status Badge & Actions */}
        <div className="mb-6 flex items-center justify-between bg-white rounded-lg shadow p-4">
          <div className="flex items-center gap-4">
            <span className="text-gray-600 font-medium">Status:</span>
            {getStatusBadge(inspeksi.status)}
          </div>
          
          {inspeksi.status === "APPROVED_BY_OPERATIONAL" && (
            <div className="flex gap-3">
              <button
                onClick={handlePreviewPDF}
                disabled={generatingPDF}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generatingPDF ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Membuat Preview...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                    Preview PDF
                  </>
                )}
              </button>
              
              {inspeksi.pdfUrl ? (
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  Download PDF
                </button>
              ) : (
                <button
                  onClick={handleGeneratePDF}
                  disabled={generatingPDF}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generatingPDF ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Membuat PDF...
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z" clipRule="evenodd" />
                      </svg>
                      Generate PDF
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Rejection Note */}
        {inspeksi.status === "REJECTED" && inspeksi.rejectionNote && (
          <div className="mb-6 bg-red-50 border-2 border-red-300 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-red-900 mb-2">
                  Ditolak oleh: {inspeksi.rejectedBy === "TRAFFIC" ? "Manager Traffic" : "Manager Operasional"}
                </h3>
                <p className="text-red-800 font-medium">Alasan Penolakan:</p>
                <p className="text-red-700 mt-1 bg-white p-3 rounded border border-red-200">{inspeksi.rejectionNote}</p>
              </div>
            </div>
          </div>
        )}

        {/* Preview Inspeksi */}
        <PreviewInspeksi inspeksi={inspeksi} />

        {/* Footer Info */}
        <div className="mt-6 bg-white rounded-lg shadow p-4">
          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <span className="font-medium">Dibuat:</span> {new Date(inspeksi.createdAt).toLocaleString('id-ID')}
            </div>
            <div>
              <span className="font-medium">Terakhir diupdate:</span> {new Date(inspeksi.updatedAt).toLocaleString('id-ID')}
            </div>
          </div>
        </div>
      </div>

      {/* PDF Preview Modal */}
      {showPreview && previewPdfUrl && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-purple-600 to-indigo-600">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                </svg>
                Preview PDF - Inspeksi {inspeksi.nomorKendaraan}
              </h2>
              <button
                onClick={handleClosePreview}
                className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            {/* Modal Body - PDF Viewer */}
            <div className="flex-1 overflow-hidden">
              <iframe
                src={previewPdfUrl}
                className="w-full h-full border-0"
                title="PDF Preview"
              />
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between p-4 border-t bg-gray-50">
              <p className="text-sm text-gray-600">
                💡 Pastikan layout sudah sesuai sebelum generate PDF final
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleClosePreview}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Tutup
                </button>
                <button
                  onClick={() => {
                    handleClosePreview();
                    handleGeneratePDF();
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  OK, Generate PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
