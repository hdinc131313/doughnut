const $ = (id) => document.getElementById(id);

// Seçilen kategorinin ürünlerini gösterir, kategori kartlarını gizler
const adlar = { donut: "Donutlar", sicak: "Sıcak İçecekler", soguk: "Soğuk İçecekler" };
function kategoriyiAc(kategori) {
  $("urunler").innerHTML = urunler.filter(u => u.kategori === kategori).map(u => `
    <article class="kart">
      <img src="img/urun-${u.id}.jpg" alt="${u.ad}" onerror="this.remove()">
      <h4>${u.ad}</h4>
      <p><strong>${u.fiyat} TL</strong></p>
      <p class="alerjen">Alerjen: ${u.alerjen}</p>
    </article>`).join("");
  $("kategori-adi").textContent = adlar[kategori];
  $("kategoriler").hidden = true;
  $("urun-alani").hidden = false;
}
$("geri").addEventListener("click", () => {
  $("urun-alani").hidden = true;
  $("kategoriler").hidden = false;
});

// Kategori karesine basılınca ürünleri aç
document.querySelectorAll("[data-kategori]").forEach(kare =>
  kare.addEventListener("click", () => kategoriyiAc(kare.dataset.kategori)));
