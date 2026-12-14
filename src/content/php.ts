import type { Chapter } from './types'

export const babPhp: Chapter[] = [
  {
    number: 1,
    track: 'php',
    slug: 'php-dasar',
    title: 'PHP pertama di server',
    subtitle: 'Bahasa yang dijalankan server, hasilnya dikirim ke browser.',
    summary: 'PHP di dalam HTML, variabel, string, dan cara menjalankan server lokal.',
    minutes: 16,
    level: 'Pemula',
    goals: [
      'Menjalankan berkas PHP dengan server bawaan PHP.',
      'Menulis kode PHP di dalam dokumen HTML.',
      'Memakai variabel, tipe, dan interpolasi string.',
      'Membedakan `echo` dan `print`, serta kutip tunggal dan ganda.',
    ],
    blocks: [
      {
        kind: 'p',
        text: 'PHP berjalan di **server**. Browser hanya menerima hasil akhirnya berupa HTML. Itu sebabnya kamu tidak bisa membuka berkas `.php` dengan klik dua kali — harus lewat server, baik XAMPP, Laragon, maupun server bawaan PHP.',
      },
      {
        kind: 'code',
        lang: 'bash',
        title: 'Menjalankan tanpa XAMPP',
        code: `# Dari folder proyek, jalankan server bawaan PHP
php -S localhost:8000

# Lalu buka http://localhost:8000/index.php`,
      },
      {
        kind: 'code',
        lang: 'php',
        title: 'index.php',
        code: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <title>Warung Sari</title>
</head>
<body>
  <?php
    // Kode PHP di antara tag pembuka dan penutup
    $nama = "Sari";          // string
    $jumlah = 3;             // int
    $harga = 8000.0;         // float

    $total = $jumlah * $harga;

    // Kutip ganda: variabel disisipkan otomatis
    echo "<h1>Warung $nama</h1>";
    echo "<p>Total: Rp" . number_format($total, 0, ",", ".") . "</p>";
  ?>
</body>
</html>`,
      },
      {
        kind: 'table',
        head: ['Aturan', 'Detail'],
        rows: [
          ['Akhiran berkas', '`.php`'],
          ['Awal variabel', 'Selalu `$`, mis. `$nama`'],
          ['Akhir pernyataan', 'Titik koma `;` — wajib'],
          ['Komentar', '`//`, `#`, dan `/* ... */`'],
          ['Kutip ganda', '`"Halo $nama"` menyisipkan variabel'],
          ['Kutip tunggal', '`\'Halo $nama\'` menampilkan apa adanya'],
          ['Penggabungan', 'Titik: `"Rp" . $harga`'],
        ],
      },
      {
        kind: 'code',
        lang: 'php',
        title: 'Larik dan penelusuran',
        code: `<?php
// Larik asosiatif: kunci → nilai
$harga = [
    "kopi tubruk" => 8000,
    "es teh" => 5000,
    "kopi susu" => 15000,
];

// Larik biasa
$menu = ["kopi tubruk", "es teh", "kopi susu"];

foreach ($harga as $nama => $rupiah) {
    printf("<li>%s — Rp%s</li>", htmlspecialchars($nama), number_format($rupiah, 0, ",", "."));
}

echo count($harga);              // 3
echo $menu[0];                   // kopi tubruk
echo isset($harga["teh"]) ? "ada" : "tidak ada";`,
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Selalu escape saat mencetak data',
        text: '`htmlspecialchars()` mengubah `<`, `>`, dan `&` menjadi entitas sehingga isian pengguna tidak bisa menyisipkan tag HTML. Tanpa itu, satu komentar berisi `<script>` bisa mencuri cookie pembaca lain.',
      },
      {
        kind: 'exercise',
        title: 'Latihan: kartu menu',
        prompt: 'Buat `menu.php` yang mencetak daftar `<ul>` dari larik asosiatif berisi tiga menu dan harganya. Nama menu harus melewati `htmlspecialchars`.',
        lang: 'php',
        solution: `<?php
$menu = [
    "kopi tubruk" => 8000,
    "es teh" => 5000,
    "kopi susu" => 15000,
];
?>
<ul>
  <?php foreach ($menu as $nama => $harga): ?>
    <li><?= htmlspecialchars(ucfirst($nama)) ?> — Rp<?= number_format($harga, 0, ",", ".") ?></li>
  <?php endforeach; ?>
</ul>`,
      },
    ],
    quiz: [
      {
        q: 'Kenapa berkas `.php` tidak bisa dibuka langsung dari filesystem?',
        options: [
          'PHP butuh server untuk dijalankan; browser hanya menerima hasil HTML-nya',
          'Berkas PHP terenkripsi',
          'Browser tidak mendukung ekstensi .php sebagai teks',
        ],
        answer: 0,
        explain: 'PHP adalah bahasa sisi server. Tanpa server, browser hanya melihat kode mentah atau tidak bisa membukanya.',
      },
      {
        q: 'Bagaimana menyisipkan variabel ke dalam string?',
        options: [
          'Dengan kutip ganda: `"Halo $nama"`',
          'Dengan kutip tunggal: `\'Halo $nama\'`',
          'Dengan backtick: `\\`Halo $nama\\``',
        ],
        answer: 0,
        explain: 'Kutip tunggal menampilkan `$nama` apa adanya.',
      },
      {
        q: 'Apa fungsi `htmlspecialchars()`?',
        options: [
          'Mengubah karakter khusus HTML menjadi entitas aman saat dicetak',
          'Menghapus semua tag HTML dari basis data',
          'Mengubah teks menjadi huruf kecil',
        ],
        answer: 0,
        explain: 'Fungsi ini mencegah isian pengguna dieksekusi sebagai HTML atau JavaScript (XSS).',
      },
    ],
  },
  {
    number: 2,
    track: 'php',
    slug: 'php-kontrol',
    title: 'Percabangan, perulangan, dan fungsi',
    subtitle: 'Logika program di sisi server.',
    summary: '`if`/`elseif`, `match`, `for`/`foreach`, fungsi, dan `require` untuk memecah berkas.',
    minutes: 18,
    level: 'Pemula',
    goals: [
      'Menulis percabangan dengan `if` dan `match`.',
      'Memilih antara `for`, `while`, dan `foreach`.',
      'Menulis fungsi dengan tipe parameter dan nilai balik.',
      'Memecah halaman menjadi `header.php`, `footer.php`, dan isi.',
    ],
    blocks: [
      {
        kind: 'code',
        lang: 'php',
        title: 'Percabangan',
        code: `<?php
$skor = 78;

if ($skor >= 90) {
    $nilai = "A";
} elseif ($skor >= 80) {
    $nilai = "B";
} elseif ($skor >= 70) {
    $nilai = "C";
} else {
    $nilai = "D";
}

// match: lebih ringkas dan membandingkan dengan ===
$sapaan = match (true) {
    $skor >= 90 => "Luar biasa",
    $skor >= 75 => "Bagus",
    default => "Terus berlatih",
};

// Ekspresi kondisional singkat
$status = $skor >= 75 ? "lulus" : "belum lulus";`,
      },
      {
        kind: 'code',
        lang: 'php',
        title: 'Perulangan',
        code: `<?php
for ($i = 1; $i <= 3; $i++) {
    echo "Cangkir ke-$i<br>";
}

$saldo = 10000;
while ($saldo > 0) {
    $saldo -= 3000;
    echo "Sisa $saldo<br>";
}

$menu = ["kopi tubruk", "es teh", "kopi susu"];
foreach ($menu as $index => $nama) {
    echo ($index + 1) . ". $nama<br>";
}`,
      },
      {
        kind: 'code',
        lang: 'php',
        title: 'Fungsi bertipe',
        code: `<?php
declare(strict_types=1);   // tolak konversi tipe otomatis

function harga_total(int $jumlah, int $harga = 8000): int
{
    return $jumlah * $harga;
}

function rupiah(int|float $angka): string
{
    return "Rp" . number_format($angka, 0, ",", ".");
}

echo rupiah(harga_total(3));         // Rp24.000
echo rupiah(harga_total(2, 9000));   // Rp18.000

// Argumen bernama (PHP 8+)
echo rupiah(harga_total(harga: 9000, jumlah: 2));`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: '`declare(strict_types=1);` di baris pertama',
        text: 'Tanpa itu, PHP mengubah `"3"` menjadi `3` diam-diam dan bug tipe baru terlihat jauh dari sumbernya. Dengan strict types, kesalahan tipe langsung dilaporkan di tempat.',
      },
      { kind: 'h', text: 'Memecah halaman' },
      {
        kind: 'code',
        lang: 'php',
        title: 'header.php, footer.php, dan halaman',
        code: `<?php // header.php ?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <title><?= htmlspecialchars($judul ?? "Warung Sari") ?></title>
</head>
<body>
  <header><h1>Warung Sari</h1></header>
  <main>

<?php // halaman.php
$judul = "Menu hari ini";
require __DIR__ . "/header.php";
?>

<h2>Menu</h2>
<p>Kopi tubruk Rp8.000.</p>

<?php require __DIR__ . "/footer.php"; ?>

  </main>
</body>
</html>`,
      },
      {
        kind: 'exercise',
        title: 'Latihan: diskon bertingkat',
        prompt: 'Tulis fungsi `total_bayar(int $jumlah, int $harga): int` yang memberi diskon 10% bila jumlah 5 atau lebih, dan 20% bila 10 atau lebih.',
        lang: 'php',
        solution: `<?php
declare(strict_types=1);

function total_bayar(int $jumlah, int $harga = 8000): int
{
    $bruto = $jumlah * $harga;

    $diskon = match (true) {
        $jumlah >= 10 => 0.20,
        $jumlah >= 5  => 0.10,
        default       => 0.0,
    };

    return (int) round($bruto * (1 - $diskon));
}

echo total_bayar(6);    // 43200
echo total_bayar(10);   // 64000`,
      },
    ],
    quiz: [
      {
        q: 'Perulangan mana yang paling tepat untuk larik asosiatif?',
        options: ['`foreach`', '`for`', '`while`'],
        answer: 0,
        explain: '`foreach` langsung memberi kunci dan nilai tanpa mengurus indeks.',
      },
      {
        q: 'Apa beda `require` dan `include`?',
        options: [
          '`require` menghentikan skrip bila berkas gagal dimuat, `include` hanya memberi peringatan',
          '`include` selalu lebih cepat',
          'Tidak ada bedanya',
        ],
        answer: 0,
        explain: 'Untuk berkas yang wajib ada (header, konfigurasi), `require` lebih aman.',
      },
      {
        q: 'Apa efek `declare(strict_types=1);`?',
        options: [
          'Fungsi menolak argumen dengan tipe yang tidak persis sesuai, tanpa konversi diam-diam',
          'Membuat semua variabel bertipe tetap',
          'Mematikan pesan error',
        ],
        answer: 0,
        explain: 'Strict types membuat kesalahan tipe langsung terlihat di tempat pemanggilan.',
      },
    ],
  },
  {
    number: 3,
    track: 'php',
    slug: 'php-form',
    title: 'Form, validasi, dan session',
    subtitle: 'Menerima data pengguna tanpa celah keamanan dasar.',
    summary: '`$_POST`, validasi server, `htmlspecialchars`, session, dan pola POST lalu redirect.',
    minutes: 20,
    level: 'Menengah',
    goals: [
      'Membaca data form lewat `$_POST` dengan aman.',
      'Memvalidasi di server, bukan hanya di HTML.',
      'Memakai session untuk menyimpan status login.',
      'Menerapkan pola POST → redirect → GET supaya form tidak terkirim ganda.',
    ],
    blocks: [
      {
        kind: 'p',
        text: 'Validasi di HTML (`required`, `type="email"`) hanya untuk kenyamanan: siapa pun bisa mengirim request langsung dengan `curl`. **Server harus selalu memeriksa ulang** semua data yang datang.',
      },
      {
        kind: 'code',
        lang: 'php',
        title: 'form.php',
        code: `<?php
declare(strict_types=1);
session_start();

$galat = [];
$nilai = ["nama" => "", "email" => "", "jumlah" => "1"];

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $nilai["nama"]   = trim((string) ($_POST["nama"] ?? ""));
    $nilai["email"]  = trim((string) ($_POST["email"] ?? ""));
    $nilai["jumlah"] = trim((string) ($_POST["jumlah"] ?? ""));

    if (mb_strlen($nilai["nama"]) < 2) {
        $galat["nama"] = "Nama minimal 2 huruf.";
    }

    if (!filter_var($nilai["email"], FILTER_VALIDATE_EMAIL)) {
        $galat["email"] = "Alamat email tidak valid.";
    }

    $jumlah = filter_var($nilai["jumlah"], FILTER_VALIDATE_INT, [
        "options" => ["min_range" => 1, "max_range" => 10],
    ]);
    if ($jumlah === false) {
        $galat["jumlah"] = "Jumlah harus angka 1 sampai 10.";
    }

    if (!$galat) {
        $_SESSION["pesanan"] = [
            "nama" => $nilai["nama"],
            "email" => $nilai["email"],
            "jumlah" => $jumlah,
        ];

        // POST → redirect → GET
        header("Location: sukses.php", true, 303);
        exit;
    }
}
?>
<form method="post" novalidate>
  <label for="nama">Nama</label>
  <input id="nama" name="nama" value="<?= htmlspecialchars($nilai["nama"]) ?>">
  <?php if (isset($galat["nama"])): ?>
    <p class="galat"><?= htmlspecialchars($galat["nama"]) ?></p>
  <?php endif; ?>

  <label for="email">Email</label>
  <input id="email" name="email" type="email"
         value="<?= htmlspecialchars($nilai["email"]) ?>">

  <label for="jumlah">Jumlah cangkir</label>
  <input id="jumlah" name="jumlah" type="number" min="1" max="10"
         value="<?= htmlspecialchars($nilai["jumlah"]) ?>">

  <button type="submit">Pesan</button>
</form>`,
      },
      {
        kind: 'ul',
        items: [
          '`htmlspecialchars($nilai["nama"])` saat mencetak **selalu**, agar isian berbahaya tampil sebagai teks.',
          'Isian lama dikembalikan ke form supaya pengguna tidak mengetik ulang setelah ada kesalahan.',
          '`filter_var` dengan `FILTER_VALIDATE_INT` sekaligus memeriksa rentang nilai.',
          '`exit` setelah `header("Location: …")` wajib, kalau tidak skrip tetap berjalan dan mengirim HTML.',
        ],
      },
      { kind: 'h', text: 'Session' },
      {
        kind: 'code',
        lang: 'php',
        title: 'sukses.php',
        code: `<?php
declare(strict_types=1);
session_start();

if (!isset($_SESSION["pesanan"])) {
    header("Location: form.php", true, 303);
    exit;
}

$pesanan = $_SESSION["pesanan"];
// Hapus setelah dipakai agar tidak muncul lagi saat halaman dimuat ulang
unset($_SESSION["pesanan"]);
?>
<h1>Terima kasih, <?= htmlspecialchars($pesanan["nama"]) ?></h1>
<p>Kami kirim konfirmasi ke <?= htmlspecialchars($pesanan["email"]) ?>.</p>
<p>Jumlah: <?= (int) $pesanan["jumlah"] ?> cangkir.</p>`,
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Session aman dimulai dengan konfigurasi',
        text: 'Sebelum `session_start()`, atur `session.cookie_httponly = 1`, `session.cookie_secure = 1` (HTTPS), dan `session.use_strict_mode = 1`. Cookie session yang bisa dibaca JavaScript mudah dicuri lewat XSS.',
      },
      {
        kind: 'exercise',
        title: 'Latihan: validasi email dan password',
        prompt: 'Tulis potongan PHP yang memeriksa `$_POST["email"]` dengan `filter_var` dan `$_POST["sandi"]` minimal 8 karakter, mengumpulkan pesan galat ke array, lalu menampilkannya dalam satu blok.',
        lang: 'php',
        solution: `<?php
declare(strict_types=1);

$galat = [];
$email = trim((string) ($_POST["email"] ?? ""));
$sandi = (string) ($_POST["sandi"] ?? "");

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $galat[] = "Email tidak valid.";
}
if (mb_strlen($sandi) < 8) {
    $galat[] = "Kata sandi minimal 8 karakter.";
}

if ($galat) {
    echo '<ul class="galat">';
    foreach ($galat as $pesan) {
        echo "<li>" . htmlspecialchars($pesan) . "</li>";
    }
    echo "</ul>";
} else {
    echo "Data siap diproses.";
}`,
      },
    ],
    quiz: [
      {
        q: 'Mengapa validasi HTML saja tidak cukup?',
        options: [
          'Atribut HTML bisa dilewati oleh siapa pun yang mengirim request langsung ke server',
          'Atribut HTML tidak bekerja di browser modern',
          'Validasi HTML tidak bisa memeriksa panjang teks',
        ],
        answer: 0,
        explain: 'Semua data dari klien harus dianggap tidak tepercaya dan diperiksa ulang di server.',
      },
      {
        q: 'Kenapa memakai pola POST → redirect → GET?',
        options: [
          'Agar menekan refresh tidak mengirim ulang form yang sama',
          'Agar data terkirim lebih cepat',
          'Agar session tidak perlu dipakai',
        ],
        answer: 0,
        explain: 'Redirect membuat browser memuat ulang halaman lewat GET, sehingga tidak ada pengiriman ganda.',
      },
      {
        q: 'Apa fungsi `htmlspecialchars()` pada saat mencetak nilai form?',
        options: [
          'Mencegah isian berisi HTML/JavaScript dieksekusi browser',
          'Memotong teks yang terlalu panjang',
          'Mengubah data menjadi huruf kecil',
        ],
        answer: 0,
        explain: 'Fungsi ini meng-escape karakter khusus sehingga isian tampil sebagai teks biasa.',
      },
    ],
  },
  {
    number: 4,
    track: 'php',
    slug: 'php-database',
    title: 'Database dengan PDO',
    subtitle: 'Menyimpan data tanpa membuka celah SQL injection.',
    summary: 'Koneksi PDO, prepared statement, CRUD, dan penanganan error yang tidak membocorkan detail.',
    minutes: 22,
    level: 'Menengah',
    goals: [
      'Membuat koneksi PDO dengan mode error exception.',
      'Menulis query dengan parameter terikat.',
      'Melakukan insert, select, update, dan delete dengan aman.',
      'Menampilkan pesan error yang ramah tanpa menampilkan detail database.',
    ],
    blocks: [
      {
        kind: 'p',
        text: 'Celah paling umum di aplikasi PHP adalah **SQL injection**, dan penyebabnya selalu satu: menyusun query dengan menyambung teks isian pengguna. Prepared statement memisahkan struktur query dari datanya, sehingga data tidak pernah bisa dianggap perintah.',
      },
      {
        kind: 'code',
        lang: 'php',
        title: 'koneksi.php',
        code: `<?php
declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = "mysql:host=127.0.0.1;dbname=warung;charset=utf8mb4";

    $pdo = new PDO($dsn, "app", "rahasia", [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);

    return $pdo;
}`,
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Kredensial jangan di dalam kode',
        text: 'Simpan kata sandi database di variabel environment atau berkas `.env` yang tidak masuk repositori, lalu baca dengan `getenv()`. Kredensial yang tercatat di Git harus dianggap bocor dan segera diganti.',
      },
      { kind: 'h', text: 'CRUD dengan parameter terikat' },
      {
        kind: 'code',
        lang: 'php',
        title: 'menu.php',
        code: `<?php
require __DIR__ . "/koneksi.php";

// INSERT
$stmt = db()->prepare(
    "INSERT INTO menu (nama, harga) VALUES (:nama, :harga)"
);
$stmt->execute([":nama" => "kopi susu", "harga" => 15000]);
$id = (int) db()->lastInsertId();

// SELECT dengan parameter
$stmt = db()->prepare("SELECT id, nama, harga FROM menu WHERE harga <= :maks ORDER BY harga ASC");
$stmt->execute([":maks" => 10000]);

foreach ($stmt as $baris) {
    printf("<li>%s — Rp%s</li>", htmlspecialchars($baris["nama"]), number_format((int) $baris["harga"], 0, ",", "."));
}

// UPDATE
$stmt = db()->prepare("UPDATE menu SET harga = :harga WHERE id = :id");
$stmt->execute([":harga" => 16000, ":id" => $id]);

// DELETE
$stmt = db()->prepare("DELETE FROM menu WHERE id = :id");
$stmt->execute([":id" => $id]);`,
      },
      {
        kind: 'table',
        head: ['Jangan', 'Lakukan'],
        rows: [
          ['`"… WHERE id = $id"`', '`"… WHERE id = :id"` + `execute([":id" => $id])`'],
          ['`query()` untuk data pengguna', '`prepare()` lalu `execute()`'],
          ['Menampilkan `$e->getMessage()` ke pengguna', 'Catat ke log, tampilkan pesan umum'],
          ['`SELECT *`', 'Sebutkan kolom yang dipakai'],
          ['Menyimpan kata sandi apa adanya', '`password_hash($sandi, PASSWORD_DEFAULT)`'],
        ],
      },
      {
        kind: 'code',
        lang: 'php',
        title: 'Error yang tidak membocorkan detail',
        code: `<?php
try {
    $stmt = db()->prepare("SELECT id, nama FROM menu WHERE nama = :nama");
    $stmt->execute([":nama" => $_GET["q"] ?? ""]);
    $hasil = $stmt->fetchAll();
} catch (PDOException $e) {
    error_log("[menu] " . $e->getMessage());       // untuk admin
    http_response_code(500);
    echo "<p>Menu sedang tidak bisa dimuat. Coba lagi sebentar.</p>";
    exit;
}

if (!$hasil) {
    echo "<p>Tidak ada menu yang cocok. <a href='menu.php'>Lihat semua menu</a>.</p>";
}`,
      },
      {
        kind: 'exercise',
        title: 'Latihan: cari pelanggan',
        prompt: 'Tulis fungsi `cari_pelanggan(string $kata): array` yang mencari nama pelanggan dengan `LIKE`, memakai parameter terikat, dan mengembalikan array hasil.',
        lang: 'php',
        solution: `<?php
function cari_pelanggan(string $kata): array
{
    $stmt = db()->prepare(
        "SELECT id, nama, email FROM pelanggan WHERE nama LIKE :pola ORDER BY nama LIMIT 20"
    );
    // Tanda % ditempel ke nilainya, bukan ke query
    $stmt->execute([":pola" => "%" . $kata . "%"]);

    return $stmt->fetchAll();
}

foreach (cari_pelanggan("sa") as $p) {
    echo htmlspecialchars($p["nama"]) . "<br>";
}`,
      },
    ],
    quiz: [
      {
        q: 'Apa yang membuat prepared statement aman dari SQL injection?',
        options: [
          'Struktur query dikirim terpisah dari datanya, sehingga data tidak pernah dianggap perintah',
          'Query dienkripsi sebelum dikirim',
          'Data dibersihkan dengan `strip_tags`',
        ],
        answer: 0,
        explain: 'Parameter terikat dikirim sebagai nilai, bukan bagian dari teks query.',
      },
      {
        q: 'Apa fungsi `PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION`?',
        options: [
          'Membuat kesalahan database dilempar sebagai exception yang bisa ditangkap',
          'Membuat query berjalan lebih cepat',
          'Menyembunyikan semua error',
        ],
        answer: 0,
        explain: 'Dengan mode ini, kegagalan query tidak lewat diam-diam dan bisa ditangani `try`/`catch`.',
      },
      {
        q: 'Bagaimana menyimpan kata sandi pengguna?',
        options: [
          '`password_hash($sandi, PASSWORD_DEFAULT)` lalu periksa dengan `password_verify`',
          '`md5($sandi)`',
          'Disimpan apa adanya agar bisa ditampilkan kembali',
        ],
        answer: 0,
        explain: 'Hash dengan algoritma lambat dan salt otomatis jauh lebih aman daripada MD5 atau SHA1.',
      },
    ],
  },
]
