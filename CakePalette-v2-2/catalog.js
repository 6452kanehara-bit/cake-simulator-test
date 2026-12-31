// 色のID：[画面に表示する名前, ボタンの色]
const colors = {
  pink: ['ピンク', '#f49bb3'],
  blue: ['ブルー', '#98cbef'],
  white: ['ホワイト', '#fff7e7']
};

// 各行は [画像のID, 項目名, 最初の色]。上の行から順に重なります。
// 項目名が空の画像は固定です。全デザインの下に共通のお皿を描きます。
const designs = [
  {name:'フリルケーキ', layers:[
    ['base','土台','pink'],
    ['frill','クリーム','white'],
    ['plate','ネームプレート','white'],
    ['topheart','小さいハート','blue']
  ]},
  {name:'ツインズハートケーキ', layers:[
    ['base','','white'],
    ['cream0','クリーム（左）','pink'],
    ['cream1','クリーム（右）','blue'],
    ['heart0','大きいハート（左）','blue'],
    ['heart1','大きいハート（右）','pink'],
    ['mini','小さいハート','pink']
  ]},
  {name:'リボンケーキ', layers:[
    ['base','土台','blue'],
    ['bow','リボン','pink'],
    ['plate','ネームプレート','white']
  ]},
  {name:'マカロンケーキ', layers:[
    ['base','土台','white'],
    ['mac0','マカロン（左）','pink'],
    ['mac1','マカロン（中央）','white'],
    ['mac2','マカロン（右）','blue'],
    ['star','星','pink'],
    ['number','数字','blue'],
    ['plate','ネームプレート','pink']
  ]},
  {name:'ローズケーキ', layers:[
    ['base','土台','white'],
    ['frill','フリル','pink'],
    ['rose','バラ','pink'],
    ['plate','ネームプレート','white']
  ]}
];
