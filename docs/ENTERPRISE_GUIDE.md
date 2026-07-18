# Helpdesk Pro — Panduan Kode Enterprise (Laravel + Inertia + React/JSX)

Dokumen ini adalah **panduan membaca kode** untuk aplikasi contoh *Helpdesk Pro*:
sebuah sistem manajemen tiket dukungan (support ticket) yang dibangun dengan
**Laravel 13 + Inertia 3 + React 19 (JSX)** mengikuti pola yang biasa dipakai
tim engineering level enterprise, dengan penekanan pada **optimasi query** dan
**optimasi transfer data Inertia**.

> Tujuannya bukan sekadar "jalan", tapi menunjukkan *bagaimana* dan *kenapa*
> kode enterprise disusun seperti ini. Setiap file inti diberi komentar yang
> menjelaskan alasannya.

---

## 1. Ringkasan domain

Aplikasi mengelola **tiket dukungan**:

- **User** punya `role` (`admin`, `agent`, `customer`).
- **Ticket** dibuat oleh seorang *requester* (customer), ditangani oleh seorang
  *assignee* (agent), masuk ke sebuah **Category**, punya banyak **Tag**
  (many-to-many) dan sebuah thread **Comment** (balasan publik + catatan internal).
- **Dashboard** menampilkan KPI + beberapa agregat berat (per-kategori,
  beban per-agent, tren 14 hari, aktivitas terbaru).

Domain ini sengaja dipilih karena kaya relasi, sehingga bisa mendemonstrasikan
optimasi query (eager loading, `withCount`, index komposit) secara maksimal.

---

## 2. Tech stack

| Lapisan   | Teknologi                                                        |
| --------- | ---------------------------------------------------------------- |
| Backend   | Laravel 13, PHP 8.4, SQLite (default), Pest 4                    |
| Jembatan  | Inertia.js 3 (server-driven SPA, tanpa REST API terpisah)       |
| Frontend  | React 19 (**JSX**, bukan TSX), Tailwind CSS 4, Vite 8           |
| Tooling   | Wayfinder (typed routes), Laravel Pint, ESLint, Prettier         |

**Kenapa Inertia?** Inertia menghilangkan kebutuhan membangun REST/GraphQL API +
client state management. Controller Laravel mengirim **props** langsung ke
komponen React (seperti mengembalikan Blade view, tapi isinya komponen React).
Anda tetap menulis routing, validasi, otorisasi, dan Eloquent seperti biasa.

---

## 3. Menjalankan aplikasi

```bash
# 1. Dependensi
composer install
npm install

# 2. Environment + database (SQLite sudah diset di .env)
php artisan migrate:fresh --seed

# 3. Build asset (produksi) ATAU dev server (HMR)
npm run build        # sekali jalan
# atau
npm run dev          # Vite dev server + hot reload

# 4. Buka aplikasi (Herd/Valet: http://practice-inertia.test, atau `php artisan serve`)
```

Karena starter ini belum punya halaman login, ada **shim demo**
([`ActAsDemoUser`](../app/Http/Middleware/ActAsDemoUser.php)) yang otomatis
me-login-kan agent `agent@helpdesk.test` di setiap request (**hanya di non-produksi**).
Di aplikasi nyata, hapus shim ini dan pakai auth Laravel (Breeze/Fortify/SSO).

**Perintah kualitas:**

```bash
php artisan test          # Pest feature tests
./vendor/bin/pint         # format PHP
npm run lint              # ESLint (--fix)
npm run format            # Prettier
```

---

## 4. Alur satu request (mental model)

```
Browser
   │  GET /tickets?status=open
   ▼
routes/web.php ──► TicketController@index
   │                     │  $this->authorize('viewAny', Ticket::class)   ← Policy
   │                     │  new TicketIndexQuery($filters)               ← Query Object
   │                     │      ├─ select kolom seperlunya
   │                     │      ├─ with([...]) eager load
   │                     │      ├─ withCount('comments')
   │                     │      ├─ scope filter (status/priority/...)
   │                     │      └─ paginate()
   │                     ▼
   │              TicketListResource::collection($paginator)             ← bentuk props
   │                     ▼
   │              Inertia::render('tickets/index', [...props...])
   ▼
Inertia (JSON props) ──► resources/js/pages/tickets/index.jsx (React)
                              └─ AppLayout (persistent) + komponen UI
```

Titik penting: **controller tetap tipis**. Ia hanya menerjemahkan HTTP ↔ objek
domain. Logika baca ada di *Query Object*, logika tulis ada di *Action*,
validasi+otorisasi ada di *Form Request*+*Policy*, bentuk data ada di *Resource*.

---

## 5. Urutan membaca yang disarankan

Kalau Anda baru pertama kali, baca dengan urutan ini:

1. **Enum** — `app/Enums/*` (fondasi: status, priority, role sebagai *single source of truth*)
2. **Migration** — `database/migrations/2026_07_18_*` (skema + **index** yang cocok dengan pola query)
3. **Model** — `app/Models/Ticket.php` (relasi, cast enum, event, query scopes)
4. **Query Object** — `app/Queries/TicketIndexQuery.php` (⭐ inti optimasi baca)
5. **Resource** — `app/Http/Resources/*` (kontrak data ke frontend)
6. **Controller** — `app/Http/Controllers/TicketController.php` + `DashboardController.php`
7. **Form Request & Policy** — `app/Http/Requests/*`, `app/Policies/TicketPolicy.php`
8. **Action** — `app/Actions/Tickets/*` (logika tulis)
9. **Frontend bootstrap & layout** — `resources/js/app.jsx`, `resources/js/layouts/AppLayout.jsx`
10. **Hooks** — `resources/js/hooks/*` (debounce + sinkronisasi filter/URL)
11. **Pages** — `resources/js/pages/tickets/index.jsx` (⭐ inti optimasi Inertia), lalu `show/create/edit`, `dashboard.jsx`

---

## 6. Backend — penjelasan per lapisan

### 6.1 Enums sebagai single source of truth
`app/Enums/TicketStatus.php`, `TicketPriority.php`, `UserRole.php`

Backed enum PHP 8 dipakai di **database (cast), validasi, scope, dan resource**
sekaligus. Metadata UI (`label()`, `color()`) ikut tinggal di enum, dan
di-serialize via `toArray()` menjadi `{ value, label, color }`. Artinya
**frontend tidak pernah menduplikasi aturan bisnis** — badge di React hanya
merender apa yang dikirim server.

`TicketPriority::weight()` memberi bobot numerik (10–40) yang **disimpan di
kolom `priority_weight`** — sehingga "urutkan berdasarkan prioritas" menjadi
`ORDER BY priority_weight` yang ter-index, bukan ekspresi `CASE` yang lambat.

### 6.2 Skema & index
`database/migrations/2026_07_18_000004_create_tickets_table.php`

Index **dirancang mengikuti pola akses nyata**, bukan asal ditempel:

```php
$table->index(['status', 'priority_weight', 'created_at']); // tampilan antrian
$table->index(['assignee_id', 'status']);                   // "tiket saya"
$table->index('category_id');                               // filter + agregat
$table->index('last_activity_at');                          // sort default
```

Ini adalah salah satu keputusan optimasi paling berdampak: index komposit yang
menutup kolom `WHERE` + `ORDER BY` yang sering dipakai bersamaan.

### 6.3 Model + query scopes
`app/Models/Ticket.php`

- **Cast enum** otomatis (`status`, `priority`).
- **Event `saving`** menjaga `priority_weight` sinkron dengan `priority`.
- **Event `created`** menurunkan `reference` (`TKT-00001`) dari primary key.
- **Query scopes** (`scopeSearch`, `scopeStatus`, `scopeAssignee`, ...) —
  potongan filter yang reusable dan bisa diuji, dikomposisi oleh Query Object.

### 6.4 Query Object ⭐ (inti optimasi baca)
`app/Queries/TicketIndexQuery.php`

Semua urusan baca antrian tiket dienkapsulasi di sini: pemilihan kolom, eager
loading, filter, sort, pagination. Keuntungannya:

- Controller tetap tipis.
- Query yang sama bisa dipakai ulang (export, API, test).
- Keputusan **"kolom & relasi apa yang benar-benar dibutuhkan"** tinggal di satu
  tempat — dan di sinilah masalah N+1 dicegah.

Teknik optimasi di dalamnya:

| Teknik                     | Kode                                             | Manfaat                                        |
| -------------------------- | ------------------------------------------------ | ---------------------------------------------- |
| Select kolom spesifik      | `->select([...])` (tanpa `body`)                 | tidak menarik kolom TEXT besar per baris       |
| Eager loading + trim kolom | `->with(['category:id,name,color,slug', ...])`   | anti N+1, payload minimal                      |
| Agregat, bukan relasi      | `->withCount('comments')`                        | hitung jumlah tanpa memuat seluruh thread      |
| Sort ter-index             | `orderByDesc('priority_weight')`                 | tanpa `CASE`                                   |
| Pagination + query string  | `->paginate()->withQueryString()`                | link paginasi membawa filter aktif             |

### 6.5 API Resources (kontrak data)
`app/Http/Resources/*`

Resource membentuk props secara **eksplisit** — bukan mengirim seluruh model.
`TicketListResource` (ramping, untuk baris tabel) sengaja **tidak** menyertakan
`body`/thread; `TicketResource` (lengkap, untuk halaman detail) menyertakannya.
`whenLoaded()` memastikan resource tidak memicu lazy-load diam-diam.

Di `TicketResource`, izin per-record dihitung sekali di server:

```php
'can' => [
    'update' => $request->user()?->can('update', $this->resource) ?? false,
    ...
],
```

sehingga UI tinggal menyembunyikan/menampilkan kontrol tanpa menebak aturan.

> **Catatan wrapping:** `JsonResource::withoutWrapping()` dipanggil di
> [`AppServiceProvider`](../app/Providers/AppServiceProvider.php) agar resource
> tunggal menjadi objek datar (`props.ticket`, bukan `props.ticket.data`),
> sementara koleksi ter-paginasi tetap `{ data, meta, links }`.

### 6.6 Controller (tipis)
`app/Http/Controllers/TicketController.php`

CRUD resourceful + endpoint fokus. Perhatikan pola prop-nya di `index()`:

```php
'filterOptions' => fn () => $this->filterOptions(),
```

Ini **closure prop biasa**: dievaluasi saat *full page load* (agar dropdown
filter terisi), tapi **dilewati saat partial reload** yang dipicu oleh
filtering/paging (`only: ['tickets','filters']`). Jadi query opsi filter
**tidak pernah jalan lagi** selama user memfilter → hemat query.

### 6.7 Dashboard + Deferred Props
`app/Http/Controllers/DashboardController.php`

Dashboard dibagi dua tingkat:

1. **KPI** — murah, satu query `GROUP BY status`, dikirim *inline* → halaman
   langsung tampil.
2. **Agregat berat** (per-kategori, beban agent, tren 14 hari, aktivitas) —
   dibungkus `Inertia::defer(fn () => ..., 'insights')`. Ini **di-stream pada
   request kedua setelah paint pertama**, dan karena semua ada di grup
   `'insights'` yang sama, mereka dimuat **paralel dalam satu request**.

### 6.8 Form Request, Policy, Action
- **Form Request** (`StoreTicketRequest`, `UpdateTicketRequest`,
  `StoreCommentRequest`) memisahkan **validasi + otorisasi** dari controller.
  Contoh aturan bisnis: `StoreCommentRequest::prepareForValidation()` memaksa
  balasan customer selalu publik (bukan catatan internal).
- **Policy** (`TicketPolicy`) menyatakan aturan otorisasi seperti aturan bisnis:
  `before()` memberi admin akses penuh; hanya staff yang boleh update; hanya
  admin yang boleh delete.
- **Action** (`CreateTicket`, `UpdateTicket`, `AddComment`, `AssignTicket`,
  `ChangeTicketStatus`) mengenkapsulasi logika tulis multi-langkah (transaksi,
  sync pivot, efek samping SLA seperti `resolved_at`/`first_responded_at`) di
  satu tempat yang testable, di luar controller.

---

## 7. Frontend — penjelasan per lapisan (JSX)

### 7.1 Bootstrap & persistent layout
`resources/js/app.jsx`, `resources/js/layouts/AppLayout.jsx`

Setiap page menetapkan **persistent layout**:

```jsx
TicketsIndex.layout = (page) => <AppLayout>{page}</AppLayout>;
```

`AppLayout` (sidebar + topbar + toaster flash) **tetap ter-mount** saat pindah
halaman — tidak re-render/re-mount, jadi navigasi terasa cepat dan state layout
(mis. drawer mobile) terjaga.

### 7.2 Design system
`resources/js/components/ui/*`

Komponen primitif reusable: `Button`, `Badge`, `Card`, `Avatar`, `Field`
(Input/Textarea/Select), `Pagination`, `StatCard`, `EmptyState`, `Spinner`,
`PageHeader`, plus set ikon SVG inline (`icons.jsx`) tanpa dependency.

`lib/tone.js` memetakan *token warna* dari enum backend (mis. `"amber"`) ke
kelas Tailwind **lengkap** (bukan interpolasi `bg-${x}-50` yang akan ter-purge).

### 7.3 Hooks
`resources/js/hooks/useDebouncedCallback.js`, `useFilterParams.js`

`useFilterParams` adalah jantung UX antrian. Setiap perubahan filter memanggil
`router.get` dengan:

```js
router.get(url, params, {
    preserveState: true,   // React tree tetap → input tidak kehilangan fokus
    preserveScroll: true,  // tidak loncat ke atas
    replace: true,         // tidak membanjiri history
    only: ['tickets', 'filters'], // ⭐ PARTIAL RELOAD
});
```

Input teks di-*debounce* (300ms) agar tidak menembak request per ketikan.

### 7.4 Pages
- `pages/tickets/index.jsx` ⭐ — antrian: filter, sort, paginasi, semuanya via
  partial reload; sinkron ke URL (bisa di-*share* & di-*bookmark*).
- `pages/tickets/show.jsx` — detail: thread komentar, form balasan (toggle
  catatan internal untuk staff), panel properti interaktif (ubah status/assignee
  langsung).
- `pages/tickets/create.jsx` & `edit.jsx` — berbagi `TicketForm` (validasi via
  `useForm().errors`, multiselect tag).
- `pages/dashboard.jsx` — `<Deferred>` membungkus agregat berat dengan skeleton
  fallback; `VolumeChart` (area chart SVG) + `BarList`.

---

## 8. Katalog optimasi (yang diminta: "query & kode maksimal")

### Optimasi database / query

| # | Teknik | Lokasi |
| - | ------ | ------ |
| 1 | Index komposit cocok pola `WHERE`+`ORDER BY` | `...create_tickets_table.php` |
| 2 | `priority_weight` ter-denormalisasi → sort tanpa `CASE` | `Ticket::booted()`, enum `weight()` |
| 3 | `select` kolom spesifik (buang `body` di list) | `TicketIndexQuery::baseQuery()` |
| 4 | Eager loading + trim kolom relasi (anti N+1) | `TicketIndexQuery`, `TicketController::show()` |
| 5 | `withCount('comments')` alih-alih memuat thread | `TicketIndexQuery` |
| 6 | Satu query `GROUP BY` untuk semua KPI status | `DashboardController::kpis()` |
| 7 | Agregat via `withCount` untuk breakdown & workload | `DashboardController` |
| 8 | Tren 14 hari: satu `GROUP BY date`, gap diisi di PHP | `DashboardController::volumeTrend()` |
| 9 | `sync()` untuk diff pivot tag dalam sepasang query | `UpdateTicket` |

### Optimasi Inertia / transfer data

| # | Teknik | Lokasi |
| - | ------ | ------ |
| A | **Partial reload** (`only`) saat filter/paging | `useFilterParams`, `Pagination` |
| B | **Closure prop** untuk opsi filter (skip saat partial) | `TicketController::index()` |
| C | **Deferred props** untuk agregat dashboard (stream paralel) | `DashboardController`, `dashboard.jsx` |
| D | **Persistent layout** (shell tidak re-mount) | semua page `.layout` |
| E | **Prefetch on hover** untuk navigasi instan | `TicketTable`, sidebar `<Link prefetch>` |
| F | **Debounce** pencarian | `useDebouncedCallback` |
| G | **`preserveState`/`preserveScroll`** menjaga UX | `useFilterParams` |

---

## 9. Menambah fitur baru (mengikuti pola)

Misal menambah entitas **"Attachment"** pada tiket:

1. **Migration** `attachments` + index FK `ticket_id`.
2. **Model** `Attachment` (relasi `belongsTo(Ticket)`), tambah `hasMany` di `Ticket`.
3. **Resource** `AttachmentResource` (bentuk data), tambahkan ke `TicketResource`
   via `whenLoaded('attachments')`.
4. **Form Request** `StoreAttachmentRequest` (validasi + `authorize`).
5. **Action** `AddAttachment` (logika simpan file + row, dalam transaksi).
6. **Controller** single-action `AttachmentController` + route fokus.
7. **Eager load** `attachments` di `TicketController::show()`.
8. **Frontend**: komponen UI + panggil endpoint via `useForm`/`router`.
9. **Test** Pest untuk alur upload + otorisasi.

Perhatikan: setiap lapisan punya tanggung jawab tunggal, jadi perubahan
terlokalisir dan mudah diuji.

---

## 10. Testing
`tests/Feature/TicketTest.php`, `DashboardTest.php`

Feature test memakai SQLite in-memory (`:memory:`) + `RefreshDatabase`,
mencakup: rendering antrian (assert Inertia), filter, create+validasi,
transisi status (`resolved_at`), assignment, pencatatan first-response,
aturan catatan-internal, dan otorisasi (customer dilarang update, hanya admin
boleh delete). `DashboardTest` membuktikan KPI dikirim inline sementara insights
**deferred** (absen di load awal, muncul saat partial reload).

```bash
php artisan test
```

---

## 11. Peta file singkat

```
app/
  Enums/            TicketStatus, TicketPriority, UserRole   ← single source of truth
  Models/           Ticket, User, Category, Tag, Comment     ← relasi + scopes + cast
  Queries/          TicketIndexQuery                         ← ⭐ optimasi baca
  Http/
    Controllers/    Ticket, Dashboard, Comment, TicketStatus, TicketAssignment
    Requests/       Store/Update Ticket, StoreComment        ← validasi + authorize
    Resources/      Ticket(List)Resource, User, Category, Tag, Comment
    Middleware/     HandleInertiaRequests, ActAsDemoUser
  Actions/Tickets/  Create/Update/Assign/ChangeStatus/AddComment ← logika tulis
  Policies/         TicketPolicy                             ← otorisasi
database/
  migrations/       skema + index
  factories/ seeders/ data demo realistis
resources/js/
  app.jsx           bootstrap Inertia
  layouts/          AppLayout (persistent shell)
  components/ui/    design system reusable
  components/tickets/ TicketTable, TicketFilters, TicketForm, badges
  components/dashboard/ VolumeChart, BarList
  hooks/            useDebouncedCallback, useFilterParams     ← ⭐ optimasi Inertia
  pages/            dashboard, tickets/{index,show,create,edit}
  lib/              utils(cn), format, tone
routes/web.php      definisi route (dipakai Wayfinder → typed route JS)
```

Selamat membaca — mulai dari `app/Enums`, lalu ikuti urutan di bagian 5. 🚀
