// Six-parcel chain: pickup NPC -> sail/walk -> deliver NPC.
const NPCS=[
 {name:'Nek Sari',   isl:0, dx:-120,dy:-40, color:'#e63946', hat:'#ffd166'},
 {name:'Pak Layar',  isl:1, dx:60,  dy:90,  color:'#2a9d8f', hat:'#f4a259'},
 {name:'Ibu Bara',   isl:2, dx:-160,dy:120, color:'#9b5de5', hat:'#fee440'},
 {name:'Dewi Sawah', isl:3, dx:-80, dy:-60, color:'#00bbf9', hat:'#f15bb5'},
 {name:'Bang Pasar', isl:4, dx:-40, dy:-90, color:'#f15bb5', hat:'#00f5d4'},
 {name:'Kapten Arus',isl:0, dx:150, dy:60,  color:'#4361ee', hat:'#ffffff'},
];
NPCS.forEach(n=>{const s=ISLANDS[n.isl];n.x=s.x+n.dx;n.y=s.y+n.dy;});
const QUESTS=[
 {from:0,to:1,item:'📦 Kotak rempah',  ask:'Remah pala untuk Pak Layar di Hutan Bakau. Hati-hati, bakau suka menyembunyikan dermaga!',
  thanks:'Pala asli Pelabuhan! Baunya sampai ke akar bakau. Terima kasih, Kurir!'},
 {from:1,to:2,item:'🧺 Keranjang kepiting',ask:'Kepiting bakau untuk Ibu Bara. Jangan sampai capitnya membuka tutupnya di tengah laut!',
  thanks:'Masih hidup dan galak — sempurna untuk sup gunung malam ini.'},
 {from:2,to:3,item:'🌋 Batu bara hangat',ask:'Batu dari Gunung Bara untuk pengering gabah Dewi Sawah. Masih hangat, pegang hati-hati.',
  thanks:'Hangatnya pas! Gabah kami kering sebelum hujan datang.'},
 {from:3,to:4,item:'🍚 Beras terasering',ask:'Beras terbaik Sawah Teras untuk dapur Pasar Malam. Bang Pasar menunggu sebelum lampu menyala.',
  thanks:'Tepat waktu! Nasi liwet malam ini pakai berasmu, Kurir.'},
 {from:4,to:0,item:'🏮 Lampion pasar', ask:'Lampion untuk Kapten Arus di Pelabuhan. Dia bilang cahaya pasar harus pulang ke laut.',
  thanks:'Lampion ini akan memandu perahu pulang. Kerja bagus, Kurir Kepulauan!'},
 {from:5,to:4,item:'⚓ Peta arus kuno', ask:'Terakhir: peta arus kuno untuk arsip Pasar Malam. Seluruh kepulauan berutang padamu.',
  thanks:'Peta legendaris! Namamu akan ditulis di gerbang pasar, Arusara.'},
];
