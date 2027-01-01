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
      <button type="button" data-ekle="${u.id}">Sepete Ekle</button>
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

// Günün özel ürünü: her gün sıradaki ürün gösterilir
const simdi = new Date();
const gunNo = Math.floor((simdi.getTime() - simdi.getTimezoneOffset() * 60000) / 86400000);
const ozel = urunler[gunNo % urunler.length];
$("gunun-kart").innerHTML = `
  <article class="kart">
    <img src="img/urun-${ozel.id}.jpg" alt="${ozel.ad}" onerror="this.remove()">
    <h4>${ozel.ad}</h4>
    <p><strong>${ozel.fiyat} TL</strong></p>
    <p class="alerjen">Alerjen: ${ozel.alerjen}</p>
    <button type="button" data-ekle="${ozel.id}">Sepete Ekle</button>
  </article>`;

// Sepet: ürün id -> adet
const sepet = {};
const toplamTutar = () => Object.entries(sepet)
  .reduce((t, [id, adet]) => t + urunler.find(u => u.id == id).fiyat * adet, 0);

function sepetiCiz() {
  const satirlar = Object.entries(sepet);
  $("sepet-liste").innerHTML = satirlar.map(([id, adet]) => {
    const u = urunler.find(x => x.id == id);
    return `<li><span>${u.ad} × ${adet} = ${u.fiyat * adet} TL</span>
      <button type="button" data-azalt="${id}" aria-label="${u.ad} azalt">−</button>
      <button type="button" data-ekle="${id}" aria-label="${u.ad} arttır">+</button></li>`;
  }).join("");
  $("sepet-adet").textContent = satirlar.reduce((t, [, adet]) => t + adet, 0);
  $("toplam").textContent = satirlar.length ? `Toplam: ${toplamTutar()} TL` : "";
  $("sepet-bos").hidden = satirlar.length > 0;
  $("siparis-formu").hidden = satirlar.length === 0;
}

document.addEventListener("click", e => {
  const dugme = e.target.closest("[data-ekle], [data-azalt]");
  if (!dugme) return;
  const { ekle, azalt } = dugme.dataset;
  if (ekle) sepet[ekle] = (sepet[ekle] || 0) + 1;
  else if (--sepet[azalt] <= 0) delete sepet[azalt];
  $("mesaj").textContent = "";
  sepetiCiz();
});

// Gel Al / Eve Sipariş: yalnızca gereken alan görünür ve zorunlu olur
const form = $("siparis-formu");
function alanlariAyarla() {
  const eve = form.elements.teslimat.value === "eve";
  $("adres-alani").hidden = !eve;
  $("gelal-alani").hidden = eve;
  $("adres").required = eve;
  $("saat").required = !eve;
  $("kart-alani").hidden = $("odeme").value !== "deneme";
}
form.addEventListener("change", alanlariAyarla);

form.addEventListener("submit", e => {
  e.preventDefault();
  const eve = form.elements.teslimat.value === "eve";
  const ad = $("ad").value.trim();
  if (!ad || (eve && !$("adres").value.trim())) {
    $("mesaj").textContent = "Lütfen ad ve adres alanlarını doldur.";
    return;
  }
  const teslim = eve ? "Adresine gönderilecek." : `Saat ${$("saat").value}'de şubeden alabilirsin.`;
  const mesaj = `Teşekkürler ${ad}! ${toplamTutar()} TL tutarındaki deneme siparişin alındı. ${teslim}`;
  Object.keys(sepet).forEach(id => delete sepet[id]);
  form.reset();
  alanlariAyarla();
  sepetiCiz();
  $("mesaj").textContent = mesaj;
});

alanlariAyarla();
sepetiCiz();
