# Helpdesk Pro

Aplikasi contoh **support-ticket** tingkat enterprise dengan
**Laravel 13 + Inertia 3 + React 19 (JSX)**, Tailwind CSS 4, dan Vite 8 —
dibangun untuk mendemonstrasikan pola kode enterprise serta **optimasi query &
transfer data** yang maksimal.

> 📖 Dokumentasi & panduan membaca kode lengkap ada di
> **[`docs/ENTERPRISE_GUIDE.md`](docs/ENTERPRISE_GUIDE.md)**.

## Fitur

- **Dashboard** — KPI real-time (inline) + insights berat yang di-*defer*
  (breakdown per-kategori, beban per-agent, tren 14 hari, aktivitas terbaru).
- **Antrian tiket** — pencarian (debounced), filter status/priority/category/
  assignee, sorting, dan paginasi — semuanya via **partial reload** Inertia dan
  tersinkron ke URL (bisa di-share/bookmark).
- **Detail tiket** — thread percakapan, balasan publik & catatan internal
  (staff), ubah status/assignee langsung, timeline SLA.
- **Create/Edit** — form dengan validasi server, multiselect tag.
- **Otorisasi** berbasis role (admin/agent/customer) lewat Policy.

## Quickstart

```bash
composer install
npm install
php artisan migrate:fresh --seed
npm run build          # atau: npm run dev (HMR)
# buka http://practice-inertia.test  (atau `php artisan serve`)
```

Starter ini belum punya halaman login, jadi middleware demo
[`ActAsDemoUser`](app/Http/Middleware/ActAsDemoUser.php) otomatis me-login-kan
agent `agent@helpdesk.test` **hanya di non-produksi**. Ganti dengan auth Laravel
sungguhan (Breeze/Fortify/SSO) untuk produksi.

Akun hasil seed: `admin@helpdesk.test`, `agent@helpdesk.test` (password default
factory: `password`).

## Perintah

```bash
php artisan test       # Pest feature tests
./vendor/bin/pint      # format PHP
npm run lint           # ESLint
npm run format         # Prettier
```

## Struktur ringkas

| Lapisan            | Lokasi                                                 |
| ------------------ | ------------------------------------------------------ |
| Enum (source of truth) | `app/Enums/`                                       |
| Query optimasi     | `app/Queries/TicketIndexQuery.php`                     |
| Actions (tulis)    | `app/Actions/Tickets/`                                 |
| Resources (props)  | `app/Http/Resources/`                                  |
| Policy (otorisasi) | `app/Policies/TicketPolicy.php`                        |
| Pages (JSX)        | `resources/js/pages/`                                  |
| Design system      | `resources/js/components/ui/`                          |
| Hooks (Inertia)    | `resources/js/hooks/`                                  |

Detail arsitektur, katalog optimasi, dan urutan membaca kode →
[`docs/ENTERPRISE_GUIDE.md`](docs/ENTERPRISE_GUIDE.md).
