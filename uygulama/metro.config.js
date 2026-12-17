// Metro ayarı: web sitesindeki ortak hesap dosyalarını (../src/js) uygulamada da kullanabilmek için
// o klasörü izlenen klasörlere ekliyoruz. Böylece KDV, toplam ve "yazıyla" hesabı tek yerde kalır.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, '..', 'src', 'js')];

module.exports = config;
