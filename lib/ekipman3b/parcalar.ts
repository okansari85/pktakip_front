// 3B modeli olan ekipman türleri (type.slug) ve parçaları: anahtar → ekranda görünen ad.
// Backend açık bulguların parts alanında bu anahtarları gönderir; listede olmayan anahtar 3B'de işaretlenmez.
// three içermez: sayfa bu dosyayı doğrudan alır, sahne kodu (forklift.js) yalnız 3B gösterilecekse yüklenir.
export const MODEL_PARCALARI: Record<string, Record<string, string>> = {
  forklift: {
    zincir: 'Kaldırma zinciri',
    hidrolik: 'Kaldırma silindiri / hidrolik',
    direk_rulman: 'Direk rulmanları',
    arka_teker: 'Arka tekerlekler',
    on_sol_teker: 'Sol ön teker',
    on_sag_teker: 'Sağ ön teker',
    on_far_sol: 'Sol ön far',
    on_far_sag: 'Sağ ön far',
    on_sinyal_sol: 'Sol ön sinyal',
    arka_sinyal_sol: 'Sol arka sinyal',
    arka_sinyal_sag: 'Sağ arka sinyal',
    geri_vites: 'Geri vites lambası',
    mavi_lamba: 'Ön mavi lamba',
    tavan_cami: 'Tavan camı',
    on_cam: 'Ön cam / silecek',
    koltuk: 'Koltuk / emniyet sensörü',
    direksiyon: 'Direksiyon ve kumanda kolları',
    ayna: 'Dikiz aynası',
    yuk_diyagrami: 'Yük diyagramı',
    pk_etiketi: 'Periyodik kontrol etiketi'
  }
}
