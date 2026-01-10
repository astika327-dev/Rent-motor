# 🔗 Blockchain Audit Trail - Tamper-Evident Booking System

## Overview

Sistem ini mengimplementasikan **tamper-evident booking log** menggunakan hash chain dan blockchain anchoring untuk menyelesaikan masalah-masalah seperti:

- ❌ Dispute "saya sudah booking"
- ❌ Dispute "saya sudah bayar"
- ❌ Dispute "motor sudah diambil/return"
- ❌ Double-booking conflicts

## Arsitektur

```
┌─────────────────────────────────────────────────────────────────┐
│                        OFF-CHAIN (Database)                     │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │  BookingLog                                                │ │
│  │  - id, rentalId, action, previousHash, currentHash         │ │
│  │  - dataSnapshot, timestamp, txHash, blockNumber            │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     ON-CHAIN (Smart Contract)                   │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │  BookingAnchor.sol (Polygon)                               │ │
│  │  - anchorBooking(bookingRef, hash, action)                 │ │
│  │  - Event: BookingAnchored(...)                             │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Apa yang di-simpan ON-CHAIN:

- ✅ Hash (SHA-256)
- ✅ Booking Reference (BK-YYYYMMDD-XXXXX)
- ✅ Timestamp
- ✅ Action (CREATED, CONFIRMED, dll)

### Apa yang di-simpan OFF-CHAIN (Database):

- ✅ Data lengkap booking (nama, kontak, tanggal, dll)
- ✅ Hash chain untuk verifikasi lokal
- ✅ Reference ke transaction blockchain

## Status yang di-Track

| Action      | Deskripsi                   |
| ----------- | --------------------------- |
| `CREATED`   | Booking baru dibuat         |
| `CONFIRMED` | Pembayaran dikonfirmasi     |
| `PICKED_UP` | Motor sudah diambil penyewa |
| `RETURNED`  | Motor sudah dikembalikan    |
| `COMPLETED` | Transaksi selesai           |
| `CANCELLED` | Booking dibatalkan          |
| `MODIFIED`  | Ada perubahan data          |

## API Endpoints

### 1. Verify Booking Integrity

```
GET /api/verify-booking?bookingRef=BK-20260110-AB12C
```

Response:

```json
{
  "success": true,
  "bookingRef": "BK-20260110-AB12C",
  "verification": {
    "hashChainValid": true,
    "blockchainVerified": true,
    "logCount": 3
  },
  "audit": {
    "timeline": [...],
    "integrityStatus": {
      "lastAnchorTx": "0x...",
      "lastAnchorBlock": 12345678
    }
  }
}
```

### 2. Get Booking Logs

```
GET /api/booking-logs?bookingRef=BK-20260110-AB12C
GET /api/booking-logs?rentalId=xxx
```

### 3. Update Booking Status

```
POST /api/booking-status
Body: { "rentalId": "xxx", "action": "CONFIRMED" }
```

## Setup & Deployment

### 1. Install Dependencies

```bash
npm install ethers@6
npx prisma generate
npx prisma db push
```

### 2. Environment Variables

Tambahkan di `.env`:

```env
# Blockchain Config (Opsional - jika tidak diset, hanya hash chain lokal)
BLOCKCHAIN_RPC_URL="https://rpc-amoy.polygon.technology"
BLOCKCHAIN_CONTRACT_ADDRESS="0x..."
BLOCKCHAIN_PRIVATE_KEY="your-private-key"
BLOCKCHAIN_CHAIN_ID="80002"
```

### 3. Deploy Smart Contract

**Opsi A: Menggunakan Remix**

1. Buka [Remix IDE](https://remix.ethereum.org)
2. Copy `contracts/BookingAnchor.sol`
3. Compile dengan Solidity 0.8.20+
4. Deploy ke Polygon Amoy (testnet) atau Polygon Mainnet
5. Copy contract address ke `.env`

**Opsi B: Menggunakan Hardhat**

```bash
# Install hardhat
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox

# Deploy
npx hardhat run scripts/deploy.js --network polygon_amoy
```

### 4. Setup Wallet

1. Buat wallet baru khusus untuk aplikasi
2. Dapatkan testnet MATIC dari [Polygon Faucet](https://faucet.polygon.technology/)
3. Atau untuk mainnet, transfer sedikit MATIC (~0.5-1 MATIC)

## Mode Operasi

### Mode 1: Hash Chain Only (Tanpa Blockchain)

Jika `BLOCKCHAIN_CONTRACT_ADDRESS` tidak diset:

- Hash chain tetap berjalan di database
- Verifikasi integritas tetap bisa dilakukan
- Tidak ada bukti on-chain

**Cocok untuk:** Development, testing, atau jika belum siap setup blockchain

### Mode 2: Full Blockchain Anchoring

Jika semua env variables diset:

- Setiap status change di-anchor ke blockchain
- Bukti immutable di blockchain publik
- Bisa diverifikasi oleh siapapun

**Cocok untuk:** Production, dispute resolution

## Biaya Gas

Estimated gas costs (Polygon):

- Single anchor: ~50,000 gas (~$0.001-0.01)
- Batch anchor (50 bookings): ~500,000 gas (~$0.01-0.10)

Tips hemat gas:

- Gunakan batch anchoring untuk multiple bookings
- Anchor hanya status penting (CREATED, CONFIRMED, COMPLETED)
- Gunakan Polygon untuk gas murah

## Audit Page

Akses halaman audit di: `/audit`

Fitur:

- 🔍 Search by booking reference
- ✅ Verifikasi hash chain
- ⏱️ Timeline status changes
- 🔗 Link ke blockchain explorer

## Troubleshooting

### Error: "Blockchain not configured"

- Pastikan semua env variables sudah diset
- Restart server setelah mengubah env

### Error: "Insufficient funds"

- Wallet tidak punya MATIC untuk gas
- Top up wallet dengan faucet (testnet) atau transfer (mainnet)

### Hash Chain Invalid

- Kemungkinan data di-modify langsung di DB
- Check log yang broken di response

## Security Considerations

1. **Private Key**: Jangan commit ke git, gunakan env variables
2. **Wallet Khusus**: Gunakan wallet terpisah untuk aplikasi
3. **Data Pribadi**: JANGAN simpan PII on-chain (nama, kontak, dll)
4. **Rate Limiting**: Consider implement rate limiting untuk API

## Future Improvements

- [ ] Batch processing untuk hemat gas
- [ ] Webhook notification untuk status changes
- [ ] Multi-chain support (Arbitrum, Base, dll)
- [ ] IPFS untuk data snapshot backup
- [ ] QR Code untuk booking verification
