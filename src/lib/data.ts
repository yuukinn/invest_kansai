import { GlossaryTerm, QuizQuestion } from "./types";

export const glossaryTerms: GlossaryTerm[] = [
  // 基本用語
  { id: "t01", term: "株式", reading: "かぶしき", category: "基本用語", description: "企業が資金調達のために発行する有価証券。保有すると企業のオーナーの一人になる。", example: "トヨタ自動車の株式を100株購入する" },
  { id: "t02", term: "配当金", reading: "はいとうきん", category: "基本用語", description: "企業が利益の一部を株主に分配するお金。", example: "年間1株あたり50円の配当金を受け取る" },
  { id: "t03", term: "株主優待", reading: "かぶぬしゆうたい", category: "基本用語", description: "企業が株主に対して自社製品やサービスなどを提供する制度。", example: "航空会社の株主優待で割引航空券をもらう" },
  { id: "t04", term: "売買単位（単元株）", reading: "ばいばいたんい", category: "基本用語", description: "株式を売買する際の最低取引単位。日本では通常100株。", example: "株価2,000円の銘柄を買うには最低20万円必要（2,000円×100株）" },
  { id: "t05", term: "指値注文", reading: "さしねちゅうもん", category: "基本用語", description: "売買価格を指定して注文する方法。指定した価格にならないと約定しない。", example: "1,000円で買いの指値注文を出す" },
  { id: "t06", term: "成行注文", reading: "なりゆきちゅうもん", category: "基本用語", description: "価格を指定せず、その時の市場価格で売買する注文方法。すぐに約定しやすい。", example: "今すぐ買いたいので成行注文を出す" },
  { id: "t07", term: "約定", reading: "やくじょう", category: "基本用語", description: "売買注文が成立すること。", example: "指値1,000円の注文が約定した" },
  { id: "t08", term: "損切り", reading: "そんぎり", category: "基本用語", description: "損失が拡大する前に、損失を確定させて売却すること。", example: "10%下落したら損切りするルールを決めておく" },

  // 指標
  { id: "t09", term: "PER（株価収益率）", reading: "ぴーいーあーる", category: "指標", description: "株価が1株あたり利益の何倍かを示す指標。低いほど割安とされる。", example: "PER15倍は、投資額を利益で回収するのに15年かかる計算" },
  { id: "t10", term: "PBR（株価純資産倍率）", reading: "ぴーびーあーる", category: "指標", description: "株価が1株あたり純資産の何倍かを示す指標。1倍以下は割安の目安。", example: "PBR0.8倍は、会社を解散しても株価以上の資産がある状態" },
  { id: "t11", term: "配当利回り", reading: "はいとうりまわり", category: "指標", description: "株価に対する年間配当金の割合。高いほど投資効率が良い。", example: "株価2,000円で年間配当100円なら配当利回り5%" },
  { id: "t12", term: "EPS（1株あたり利益）", reading: "いーぴーえす", category: "指標", description: "企業の純利益を発行済株式数で割った値。企業の収益力を示す。", example: "純利益100億円、発行株数1億株ならEPS100円" },
  { id: "t13", term: "ROE（自己資本利益率）", reading: "あーるおーいー", category: "指標", description: "自己資本に対してどれだけ利益を上げたかを示す指標。高いほど効率的。", example: "ROE10%は、株主の出資100万円に対し10万円の利益を生んだ" },
  { id: "t14", term: "時価総額", reading: "じかそうがく", category: "指標", description: "株価×発行済株式数で算出される企業の市場価値。", example: "株価3,000円×発行株数10億株＝時価総額3兆円" },

  // チャート用語
  { id: "t15", term: "ローソク足", reading: "ろーそくあし", category: "チャート用語", description: "一定期間の始値・高値・安値・終値を1本の棒で表したチャート。", example: "日足チャートで1日の値動きをローソク足で確認する" },
  { id: "t16", term: "移動平均線", reading: "いどうへいきんせん", category: "チャート用語", description: "一定期間の終値の平均を線で結んだもの。トレンドの方向を把握できる。", example: "25日移動平均線が上向きなら上昇トレンド" },
  { id: "t17", term: "出来高", reading: "できだか", category: "チャート用語", description: "一定期間に売買が成立した株数。売買の活発さを示す。", example: "出来高が急増したら大きなニュースがあった可能性" },
  { id: "t18", term: "サポートライン（支持線）", reading: "さぽーとらいん", category: "チャート用語", description: "株価が下落した際に反発しやすい価格帯のこと。", example: "1,000円付近で何度も反発しているのでサポートラインと判断" },

  // 配当関連
  { id: "t19", term: "権利確定日", reading: "けんりかくていび", category: "配当関連", description: "配当や株主優待を受け取る権利が確定する日。この日に株を保有している必要がある。", example: "3月末が権利確定日の銘柄は、3月末時点で保有が必要" },
  { id: "t20", term: "配当性向", reading: "はいとうせいこう", category: "配当関連", description: "純利益のうち配当金として支払う割合。高すぎると無理な配当の可能性。", example: "配当性向30%は利益の3割を配当に回している" },
  { id: "t21", term: "増配", reading: "ぞうはい", category: "配当関連", description: "前期より配当金を増やすこと。企業の業績好調のサイン。", example: "前期50円→今期60円に増配" },
  { id: "t22", term: "減配", reading: "げんぱい", category: "配当関連", description: "前期より配当金を減らすこと。業績悪化のサインになることが多い。", example: "前期50円→今期30円に減配" },
  { id: "t23", term: "NISA", reading: "にーさ", category: "基本用語", description: "少額投資非課税制度。一定額までの投資で得た利益が非課税になる。", example: "つみたて投資枠で毎月3万円を積み立てる" },
  { id: "t24", term: "インデックス投資", reading: "いんでっくすとうし", category: "基本用語", description: "日経平均やS&P500などの指数に連動する投資信託に投資する手法。分散投資が手軽にできる。", example: "S&P500に連動するインデックスファンドを毎月購入" },
];

export const quizQuestions: QuizQuestion[] = [
  { id: "q01", question: "PERとは何の略ですか？", choices: ["株価収益率", "株価純資産倍率", "自己資本利益率", "1株あたり利益"], correctIndex: 0, termId: "t09" },
  { id: "q02", question: "PBRが1倍以下の場合、一般的にどう判断されますか？", choices: ["割高", "割安", "適正価格", "判断できない"], correctIndex: 1, termId: "t10" },
  { id: "q03", question: "配当利回りの計算式は？", choices: ["配当金÷株価×100", "株価÷配当金×100", "配当金÷利益×100", "利益÷株価×100"], correctIndex: 0, termId: "t11" },
  { id: "q04", question: "成行注文の特徴は？", choices: ["価格を指定する", "すぐに約定しやすい", "必ず希望価格で買える", "手数料が安い"], correctIndex: 1, termId: "t06" },
  { id: "q05", question: "日本の株式の売買単位（単元株）は通常何株？", choices: ["1株", "10株", "100株", "1000株"], correctIndex: 2, termId: "t04" },
  { id: "q06", question: "損切りとは？", choices: ["利益を確定すること", "損失を確定させて売却すること", "株を追加購入すること", "配当を受け取ること"], correctIndex: 1, termId: "t08" },
  { id: "q07", question: "ROEが高い企業はどのような特徴がありますか？", choices: ["株価が安い", "自己資本を効率的に使って利益を出している", "配当金が多い", "借金が少ない"], correctIndex: 1, termId: "t13" },
  { id: "q08", question: "ローソク足で表される4つの価格は？", choices: ["始値・高値・安値・終値", "前日比・高値・安値・出来高", "始値・終値・配当・利益", "買値・売値・高値・安値"], correctIndex: 0, termId: "t15" },
  { id: "q09", question: "権利確定日とは？", choices: ["株を売却できる日", "配当や優待の権利が確定する日", "決算発表の日", "株主総会の日"], correctIndex: 1, termId: "t19" },
  { id: "q10", question: "配当性向が高すぎる場合のリスクは？", choices: ["株価が上がりすぎる", "無理な配当で将来減配の可能性", "税金が増える", "株主優待がなくなる"], correctIndex: 1, termId: "t20" },
  { id: "q11", question: "時価総額の計算式は？", choices: ["株価×発行済株式数", "利益×PER", "純資産×PBR", "配当金×株数"], correctIndex: 0, termId: "t14" },
  { id: "q12", question: "移動平均線が上向きの場合、一般的にどう判断しますか？", choices: ["下降トレンド", "上昇トレンド", "横ばい", "判断不能"], correctIndex: 1, termId: "t16" },
  { id: "q13", question: "NISAの最大のメリットは？", choices: ["手数料が無料", "投資利益が非課税", "元本保証", "配当が2倍になる"], correctIndex: 1, termId: "t23" },
  { id: "q14", question: "インデックス投資の特徴は？", choices: ["個別株に集中投資", "指数に連動し分散投資が手軽", "短期売買向き", "配当金が高い"], correctIndex: 1, termId: "t24" },
  { id: "q15", question: "EPSとは何ですか？", choices: ["1株あたり利益", "1株あたり配当", "1株あたり純資産", "1株あたり売上"], correctIndex: 0, termId: "t12" },
  { id: "q16", question: "出来高が急増した場合、何が考えられますか？", choices: ["市場が閉まっている", "大きなニュースがあった可能性", "配当が増えた", "株価が変わらない"], correctIndex: 1, termId: "t17" },
  { id: "q17", question: "増配とは？", choices: ["配当を減らすこと", "配当を増やすこと", "配当をなくすこと", "配当を据え置くこと"], correctIndex: 1, termId: "t21" },
  { id: "q18", question: "指値注文で価格を1,000円に設定した場合、どうなりますか？", choices: ["必ず1,000円で買える", "1,000円以下になったら買える", "1,000円以上で買える", "すぐに約定する"], correctIndex: 1, termId: "t05" },
  { id: "q19", question: "サポートライン（支持線）とは？", choices: ["株価が上昇しにくい価格帯", "株価が下落した際に反発しやすい価格帯", "移動平均線のこと", "出来高が多い価格帯"], correctIndex: 1, termId: "t18" },
  { id: "q20", question: "株主優待とは？", choices: ["株を安く買える制度", "企業が株主に製品やサービスを提供する制度", "配当金の別名", "株主総会に参加する権利"], correctIndex: 1, termId: "t03" },
];
