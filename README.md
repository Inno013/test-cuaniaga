# Order Management API

Repository ini adalah contoh implementasi sistem **Order Management API** beserta **load testing** menggunakan **k6**.

## Fitur

- Login & Autentikasi menggunakan JWT
- CRUD Produk (hanya admin)
- Customer membuat order, stok berkurang otomatis
- Riwayat pesanan customer
- Admin dapat melihat semua order dan mengubah status

## Setup

1. **Salin template `.env`**

```bash
cp .env.example .env
```

Sesuaikan variabel yang dibutuhkan seperti:

```env
CONTAINER_NAME=be-test-cuaniaga
PORT=9000
DATABASE_URL=postgres://user:password@localhost:5432/orderdb
```

2. **Build dan jalankan container**

```bash
make setup
```

3. **Seed database (opsional)**

```bash
make seed
```

4. **Hentikan dan hapus container**

```bash
make down
```

## Makefile Commands

| Command   | Deskripsi                                        |
| --------- | ------------------------------------------------ |
| build     | Build docker compose dengan cache dibersihkan    |
| up        | Jalankan container docker (detached) tanpa build |
| down      | Stop dan remove container                        |
| exec      | Masuk ke container menggunakan shell             |
| logs      | Melihat log container                            |
| seed      | Jalankan semua seed database                     |
| undo-seed | Undo semua seed database                         |

## Load Testing dengan k6

Struktur file test:

- `main.js` → menggabungkan test auth, produk, dan order
- `auth.test.js` → test login, refresh token, dan get current user
- `products.test.js` → test CRUD produk
- `orders.test.js` → test create, cancel, get, dan update order

### Contoh menjalankan k6

```bash
k6 run tests/main.test.js
```

### Keterangan k6

- Simulasi 50-100 Virtual Users (VU)
- Melakukan login sebagai admin dan customer
- Test seluruh fitur API untuk stabilitas & performa

## Catatan

- Pastikan `.env` sudah benar, terutama `DATABASE_URL` dan `CONTAINER_NAME`
- Seed database sebaiknya dijalankan sebelum testing
- Endpoint menggunakan `http://localhost:9000/api`
