const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("Memulai proses seeding data...");

  // Hapus data lama jika ada
  await prisma.saleItem.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.inventoryMovement.deleteMany();
  await prisma.productionBatch.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();

  // 1. Buat Data Produk (Bibit & Benih Jagung)
  const p1 = await prisma.product.create({
    data: {
      name: "Benih Jagung Manis Bisi 2",
      category: "Benih",
      sku: "BISI-2-001",
      unit: "Kg",
      stock: 150,
      costPrice: 45000,
      price: 65000,
      description: "Benih jagung manis unggul tahan penyakit",
    },
  });

  const p2 = await prisma.product.create({
    data: {
      name: "Benih Jagung Hibrida Pioneer 35",
      category: "Benih",
      sku: "P35-001",
      unit: "Kg",
      stock: 300,
      costPrice: 50000,
      price: 75000,
      description: "Benih jagung hibrida produksi tinggi",
    },
  });

  const p3 = await prisma.product.create({
    data: {
      name: "Bibit Jagung NK 212",
      category: "Bibit",
      sku: "NK212-001",
      unit: "Pack",
      stock: 5,
      costPrice: 80000,
      price: 110000,
      description: "Bibit siap tanam kemasan 5Kg",
    },
  });
  console.log("Produk berhasil dibuat.");

  // 2. Buat Pelanggan
  const c1 = await prisma.customer.create({
    data: { name: "Bapak Budi (Petani)", phone: "08123456789", address: "Desa Sukamakmur" }
  });
  const c2 = await prisma.customer.create({
    data: { name: "KUD Tani Jaya", phone: "08198765432", address: "Kecamatan Sumberrejo" }
  });

  // 3. Buat Penjualan (Sales)
  const s1 = await prisma.sale.create({
    data: {
      customerId: c1.id,
      subtotal: 65000 * 2,
      ppnRate: 0,
      ppnAmount: 0,
      pphRate: 0,
      pphAmount: 0,
      totalAmount: 65000 * 2,
      status: "COMPLETED",
      items: {
        create: [
          { productId: p1.id, quantity: 2, price: 65000 }
        ]
      }
    }
  });

  const s2 = await prisma.sale.create({
    data: {
      customerId: c2.id,
      subtotal: (75000 * 10) + (110000 * 2),
      ppnRate: 0,
      ppnAmount: 0,
      pphRate: 0,
      pphAmount: 0,
      totalAmount: (75000 * 10) + (110000 * 2),
      status: "PENDING",
      items: {
        create: [
          { productId: p2.id, quantity: 10, price: 75000 },
          { productId: p3.id, quantity: 2, price: 110000 }
        ]
      }
    }
  });
  console.log("Data Penjualan berhasil dibuat.");

  // 4. Buat Batch Produksi
  await prisma.productionBatch.create({
    data: {
      batchNumber: "PRD-2026-001",
      variety: "Bisi 2",
      status: "PLANTED",
      farmerName: "Pak Joko",
      landLocation: "Dusun Maju Jaya, Kediri",
      landArea: 1.5,
      irrigationSystem: "Tetes (Drip Irrigation)",
      plantedDate: new Date("2026-06-15"),
      seedQuantity: 25,
      notes: "Kondisi tanah bagus, irigasi lancar"
    }
  });

  await prisma.productionBatch.create({
    data: {
      batchNumber: "PRD-2026-002",
      variety: "Pioneer 35",
      status: "COMPLETED",
      farmerName: "Bu Sumiyati",
      landLocation: "Kecamatan Ngasem, Kediri",
      landArea: 3.0,
      irrigationSystem: "Pompa Air Sumur",
      plantedDate: new Date("2026-03-10"),
      seedQuantity: 50,
      treatments: {
        create: [
          {
            treatmentDate: new Date("2026-04-15"),
            cropCondition: "Sangat Subur",
            rouging: "Selesai",
            fertilizers: {
              create: [
                { name: "NPK Phonska", volume: 150, unit: "Kg" },
                { name: "Pupuk Organik Cair", volume: 10, unit: "Liter" }
              ]
            }
          }
        ]
      },
      certificationDate: new Date("2026-05-20"),
      certCropCondition: "Bebas penyakit",
      detaselingPercentage: 92.5,
      certificationPassed: true,
      harvestedDate: new Date("2026-06-25"),
      harvestAge: 107,
      grossYield: 1200,
      sortingYield: 150,
      actualYield: 1050,
      factoryReceiptDate: new Date("2026-06-26"),
      factoryGrossWeight: 1050,
      factorySortingWeight: 30,
      binEntryWeight: 1020,
      factoryMoistureContent: 28.5,
      binEntryDate: new Date("2026-06-26T08:00:00"),
      binExitDate: new Date("2026-06-28T16:00:00"),
      binDurationHours: 56.0,
      binMoistureContent: 12.5,
      shellingStartDate: new Date("2026-06-29T09:00:00"),
      shellingEndDate: new Date("2026-06-29T17:00:00"),
      shellingWeight: 816,
      seedLargeWeight: 600,
      seedSmallWeight: 216,
      shellingRecovery: 80.0,
      shellingPurity: 99.2,
      notes: "Panen sukses, hasil sortir sangat sedikit karena kualitas baik. Shelling menghasilkan benih berkualitas tinggi."
    }
  });
  console.log("Data Produksi berhasil dibuat.");

  // 5. Buat Riwayat Pergerakan Gudang
  await prisma.inventoryMovement.create({
    data: {
      productId: p1.id,
      type: "IN",
      quantity: 152,
      reason: "Produksi Awal",
    }
  });
  await prisma.inventoryMovement.create({
    data: {
      productId: p1.id,
      type: "OUT",
      quantity: 2,
      reason: "Penjualan " + s1.id,
    }
  });

  console.log("Seeding data selesai!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
