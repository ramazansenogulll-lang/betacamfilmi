/* Beta Cam Filmi — dönüşüm takibi (GA4 G-FZESXNMDZ9 + Google Ads AW-18499632605)
   Telefon tıklama, WhatsApp tıklama ve iletişim formu gönderimi.
   Abone (bülten) formu sayılmaz. Linkin varsayılan davranışı engellenmez. */
(function () {
  'use strict';
  var AW = 'AW-18499632605';
  var ETIKET = {
    telefon: AW + '/UIYvCNjO8rcdEN37p_VE',
    whatsapp: AW + '/ZBmxCNvO8rcdEN37p_VE',
    form: AW + '/0WbvCN7O8rcdEN37p_VE'
  };

  function telefonCihazi() {
    try {
      if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') return navigator.userAgentData.mobile;
    } catch (e) {}
    var ua = navigator.userAgent || '';
    return /iPhone|iPod/.test(ua) || (/Android/.test(ua) && /Mobile/.test(ua)) || /Windows Phone|IEMobile|Opera Mini/.test(ua);
  }

  function gonder(tur, ga4Olay, ekstra) {
    if (typeof window.gtag !== 'function') return;
    var p = { transport_type: 'beacon' };
    for (var k in ekstra || {}) p[k] = ekstra[k];
    window.gtag('event', ga4Olay, p);
    window.gtag('event', 'conversion', { send_to: ETIKET[tur], transport_type: 'beacon' });
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    // AntiClick'in botlar için koyduğu gizli tuzak linkleri dönüşüm sayılmaz
    if (a.hasAttribute('data-cf-trap') || /^cf_hp_/.test(a.id || '')) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) {
      // Yalnız cep telefonundaki tıklama arama başlatır: masaüstü/tablet tıklaması
      // Ads dönüşümü sayılmaz, GA4'e ayrı (dönüşüm olmayan) olayla gider.
      if (!telefonCihazi()) {
        if (typeof window.gtag === 'function') window.gtag('event', 'arama_tiklama_masaustu', { link_url: h, transport_type: 'beacon' });
        return;
      }
      gonder('telefon', 'arama_tiklama', { link_url: h });
    } else if (/(^|\/\/)(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)/.test(h) || h.indexOf('whatsapp://') === 0) {
      gonder('whatsapp', 'whatsapp_tiklama', { link_url: h });
    }
  }, true);

  // İletişim formu (data-form-title="Form Name"): mesajı WhatsApp'a hazır metin
  // olarak açar ve form dönüşümünü gönderir. Abone (bülten) formuna dokunmaz.
  var WA_NUMARA = '905421589458';
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.matches || !f.matches('form[data-form-title="Form Name"]')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (f.reportValidity && !f.reportValidity()) return;

    function deger(ad) {
      var el = f.querySelector('[name="' + ad + '"]');
      return el ? String(el.value || '').trim() : '';
    }
    var satirlar = ['Merhaba, web sitesindeki form üzerinden yazıyorum.'];
    var alanlar = [['Ad', 'name'], ['Telefon', 'phone'], ['E-posta', 'email'], ['Konu', 'subject']];
    alanlar.forEach(function (a) {
      var v = deger(a[1]);
      if (v) satirlar.push(a[0] + ': ' + v);
    });
    var mesaj = deger('message');
    if (mesaj) satirlar.push('', mesaj);
    var url = 'https://wa.me/' + WA_NUMARA + '?text=' + encodeURIComponent(satirlar.join('\n'));

    // WebMCP: form bir yapay zeka ajanı tarafından gönderildiyse sonucu ajana döndür,
    // dönüşüm sayma (insan değil), pencere açma.
    if (e.agentInvoked && typeof e.respondWith === 'function') {
      e.respondWith(Promise.resolve(
        'Talep hazırlandı. Kullanıcının göndermesi için WhatsApp bağlantısı: ' + url +
        ' — Alternatif: +90 542 158 94 58 numarasını arayın.'));
      return;
    }

    // Gelişmiş dönüşümler: formdaki e-posta / telefon / ad gtag'e verilir,
    // Google bunları tarayıcıda SHA-256 ile karmalayıp gönderir.
    if (typeof window.gtag === 'function') {
      var ud = {};
      var ep = deger('email').toLowerCase();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ep)) ud.email = ep;
      var tel = deger('phone').replace(/\D/g, '');
      if (tel.indexOf('0090') === 0) tel = tel.slice(4);
      else if (tel.indexOf('90') === 0 && tel.length === 12) tel = tel.slice(2);
      if (tel.charAt(0) === '0') tel = tel.slice(1);
      if (tel.length === 10) ud.phone_number = '+90' + tel;
      var ad = deger('name').split(/\s+/).filter(Boolean);
      if (ad.length) {
        ud.address = { first_name: ad[0].toLocaleLowerCase('tr'), country: 'TR' };
        if (ad.length > 1) ud.address.last_name = ad[ad.length - 1].toLocaleLowerCase('tr');
      }
      if (ud.email || ud.phone_number) window.gtag('set', 'user_data', ud);
    }

    gonder('form', 'generate_lead', { form_name: 'iletisim_whatsapp' });

    var uyari = f.querySelector('[data-form-alert]');
    if (uyari) {
      uyari.textContent = 'WhatsApp açılıyor… Açılmazsa 0542 158 94 58 numarasına yazabilirsiniz.';
      uyari.removeAttribute('hidden');
    }
    var w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (x) {} } else { window.location.href = url; }
  }, true);
})();
