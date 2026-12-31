/* Single source of truth for sisters, palettes, expressions, modes, and JA/EN/VI dialogues. */
(function (root) {
  const EXPRESSIONS = [
    { id: 'neutral', label: 'Bình thường', jp: '通常' },
    { id: 'happy', label: 'Vui vẻ', jp: '嬉しい' },
    { id: 'laugh', label: 'Cười tươi', jp: '笑顔' },
    { id: 'smug', label: 'Tự đắc', jp: 'ドヤ顔' },
    { id: 'tease', label: 'Trêu chọc', jp: 'からかい' },
    { id: 'blush', label: 'Ngượng ngùng', jp: '照れ' },
    { id: 'surprised', label: 'Ngạc nhiên', jp: '驚き' },
    { id: 'thinking', label: 'Suy nghĩ', jp: '思案' },
    { id: 'pout', label: 'Dỗi', jp: 'むすっ' },
    { id: 'sad', label: 'Buồn nhẹ', jp: 'しょぼん' }
  ];

  const MODES = [
    { id: '3x3', size: 3, winLength: 3, label: '3 ô', sub: 'Bàn 3×3' },
    { id: '5x5', size: 5, winLength: 4, label: '4 ô', sub: 'Bàn 5×5' },
    { id: '20x20', size: 20, winLength: 5, label: '5 ô', sub: 'Bàn 20×20' },
    { id: '25x25', size: 25, winLength: 6, label: '6 ô', sub: 'Bàn 25×25' }
  ];

  const VOICE_LANGS = [
    { id: 'ja', label: 'JP', name: 'Tiếng Nhật' },
    { id: 'en', label: 'EN', name: 'Tiếng Anh' },
    { id: 'vi', label: 'VI', name: 'Tiếng Việt' }
  ];

  const PLAYER_VOICE_PROFILES = {
    ja: { voice: 'ja-JP-KeitaNeural', pitch: '+0Hz', rate: '+5%' },
    en: { voice: 'en-US-AndrewNeural', pitch: '+0Hz', rate: '+4%' },
    vi: { voice: 'vi-VN-NamMinhNeural', pitch: '+0Hz', rate: '+4%' }
  };

  const SISTERS = [
    {
      id: 'yotsuba',
      name: 'Nakano Yotsuba',
      jpName: '中野 四葉',
      difficulty: 'Dễ',
      difficultyOrder: 1,
      tagline: 'Năng động, thân thiện, hay cổ vũ và đôi lúc bỏ lỡ nước mạnh.',
      aiStyle: 'easy',
      voiceProfile: { voice: 'ja-JP-NanamiNeural', pitch: '+16Hz', rate: '+10%' },
      voiceProfiles: {
        ja: { voice: 'ja-JP-NanamiNeural', pitch: '+16Hz', rate: '+10%' },
        en: { voice: 'en-US-AnaNeural', pitch: '+4Hz', rate: '+8%' },
        vi: { voice: 'vi-VN-HoaiMyNeural', pitch: '+8Hz', rate: '+10%' }
      },
      colors: {
        accent: '#6B9B7A',
        accentSoft: '#E4EFE7',
        accentDark: '#4B7258',
        stone: '#5E8E6E',
        ribbon: '#D98E6C'
      },
      lines: {
        greet: {
          jp: 'こんにちはー！今日も元気いっぱいで勝負しようね！',
          en: 'Hey there! Let us play with full energy today!',
          vi: 'Xin chào~! Hôm nay cùng đấu thật sung sức nhé!',
          expr: 'happy'
        },
        touch_1: {
          jp: 'えへへ、くすぐったいよー！もう一回戦っちゃう？',
          en: 'Ehehe, that tickles! Want to go for another match?',
          vi: 'Ehehe, nhột quá đi~! Đấu thêm ván nữa không?',
          expr: 'laugh'
        },
        touch_2: {
          jp: 'あっ！リボンの位置、変じゃないかな？',
          en: 'Oh! Is my ribbon crooked or anything?',
          vi: 'Á! Dải ruy-băng của tớ có bị lệch không vậy?',
          expr: 'surprised'
        },
        touch_3: {
          jp: 'わぁ、なでなでありがとう！やる気百倍だよ！',
          en: 'Whoa, thanks for the headpat! My motivation is at one hundred percent!',
          vi: 'Woa, cảm ơn đã xoa đầu nhé! Động lực tăng gấp trăm lần luôn!',
          expr: 'blush'
        },
        start: {
          jp: 'よーし、いくよー！手加減なし…たぶん！',
          en: 'Alright, here I go! No holding back... probably!',
          vi: 'Được rồi, lên nào! Không nương tay đâu… chắc vậy!',
          expr: 'laugh'
        },
        win: {
          jp: 'やったー！私の勝ちだー！えへへ、すごいでしょ！',
          en: 'Yay! I won! Ehehe, pretty awesome, right?',
          vi: 'Yeahh! Tớ thắng rồi! Ehehe, giỏi không nào!',
          expr: 'smug'
        },
        lose: {
          jp: 'うわーん、負けちゃった！でもすごく楽しかったよ！',
          en: 'Aww, I lost! Still, that was super fun!',
          vi: 'Oa, thua mất rồi! Nhưng mà vui cực kỳ luôn!',
          expr: 'sad'
        },
        draw: {
          jp: '引き分けだね！どっちも頑張ったってことだー！',
          en: 'It is a draw! That means we both tried our very best!',
          vi: 'Hòa rồi nè! Vậy là cả hai đều cố gắng hết sức rồi!',
          expr: 'happy'
        },
        sleepy: {
          jp: 'ふぁあ〜…眠いよぉ〜〜〜！まだぁ？',
          en: 'Yaaawn... I am so sleepy~~~! Are you ready yet?',
          vi: 'Ngáp~… buồn ngủ quá~~~! Cậu đi chưa vậy?',
          expr: 'sad'
        },
        distract_1: {
          jp: 'ねえねえ！そっちの端っこ、見てるー？',
          en: 'Hey hey! Are you even watching that corner?',
          vi: 'Này này! Cậu có để ý góc bên kia không đó?',
          expr: 'tease'
        },
        distract_2: {
          jp: 'えへへ、みんなで相談してるから負けないよー！',
          en: 'Ehehe, we are teaming up so we will not lose!',
          vi: 'Ehehe, cả nhà hợp sức nên không thua đâu!',
          expr: 'laugh'
        }
      },
      banters: [
        {
          id: 'b1',
          kind: 'Cổ vũ',
          jp: 'おっ、いい感じだよ！そのまま頑張ってー！',
          en: 'Ooh, looking great! Keep it up!',
          vi: 'Ồ, đánh hay lắm đấy! Cứ thế cố lên nhé!',
          expr: 'happy',
          choices: [
            {
              label: 'Cảm ơn, tớ sẽ thắng nghiêm túc!',
              jp: 'ありがとう、本気で勝ちにいくよ！',
              en: 'Thanks! I am going to win this seriously!',
              delta: 3,
              mood: 'cheer',
              reply: {
                id: 'b1_r1',
                jp: 'うんうん！その意気だよ！私も負けないからね！',
                en: 'Yeah! That is the spirit! I will not lose either!',
                vi: 'Ừm ừm! Tinh thần phải thế chứ! Tớ cũng không chịu thua đâu!',
                expr: 'laugh'
              }
            },
            {
              label: 'Cậu đang cổ vũ nhầm phe kìa.',
              jp: '四葉、相手を応援してないか？',
              en: 'Hey, are you cheering for the wrong side?',
              delta: 2,
              mood: 'shy',
              reply: {
                id: 'b1_r2',
                jp: 'あっ、そうだった！えへへ、つい応援しちゃった！',
                en: 'Oops, you are right! Ehehe, I cheered by habit!',
                vi: 'Á, đúng rồi nhỉ! Ehehe, tớ quen miệng cổ vũ mất!',
                expr: 'blush'
              }
            },
            {
              label: 'Tập trung nhìn bàn cờ đi Yotsuba.',
              jp: 'ちゃんと盤面を見て集中しろよ、四葉。',
              en: 'Stay focused on the board, Yotsuba.',
              delta: -1,
              mood: 'focus',
              reply: {
                id: 'b1_r3',
                jp: 'むー、ちゃんと見てるもん！ほら、次いくよ！',
                en: 'Hey, I am watching closely! Here comes my next move!',
                vi: 'Ưm, tớ đang nhìn kỹ lắm đó! Nè, đi tiếp đây!',
                expr: 'pout'
              }
            }
          ]
        },
        {
          id: 'b2',
          kind: 'Trêu nghẹo',
          jp: 'ふふん、今の手、ちょっと自信あるんだよねー！',
          en: 'Hehe, I am actually pretty confident about that move!',
          vi: 'Hừm hừm, nước vừa rồi tớ hơi bị tự tin luôn đó!',
          expr: 'smug',
          choices: [
            {
              label: 'Ồ, đáng gờm thật đấy.',
              jp: 'おお、なかなかやるな。',
              en: 'Oh, that really is impressive.',
              delta: 3,
              mood: 'cheer',
              reply: {
                id: 'b2_r1',
                jp: 'でしょでしょ？もっと褒めてくれてもいいんだよ！',
                en: 'Right? You can praise me even more, you know!',
                vi: 'Đúng không đúng không? Khen thêm nữa cũng được đó!',
                expr: 'laugh'
              }
            },
            {
              label: 'Để tớ kiểm tra xem có sơ hở không.',
              jp: 'どこかに隙がないか、確かめてみるよ。',
              en: 'Let me check if you left any openings.',
              delta: 1,
              mood: 'focus',
              reply: {
                id: 'b2_r2',
                jp: 'えっ、そんなジロジロ見ないでよー！',
                en: 'Wait, do not stare at it so closely!',
                vi: 'Ơ, đừng nhìn chằm chằm vậy mà!',
                expr: 'surprised'
              }
            },
            {
              label: 'Chắc cậu sắp để lộ góc trống rồi.',
              jp: 'そろそろ角が空いてるぞ。',
              en: 'Looks like you left a corner wide open.',
              delta: -1,
              mood: 'shy',
              reply: {
                id: 'b2_r3',
                jp: 'あっ…ほんとだ、やっちゃったかも…！',
                en: 'Oh... you are right, I might have messed up!',
                vi: 'Á… đúng thật, chắc tớ lỡ tay mất rồi…!',
                expr: 'sad'
              }
            }
          ]
        },
        {
          id: 'b3',
          kind: 'Khích tướng',
          jp: 'ねえねえ、もう考え終わっちゃった？私が勝っちゃうよ？',
          en: 'Hey hey, done thinking yet? I might win right now!',
          vi: 'Này này, nghĩ xong chưa? Tớ sắp thắng tới nơi rồi đó!',
          expr: 'tease',
          choices: [
            {
              label: 'Không dễ thế đâu, coi đây!',
              jp: 'そう簡単にはいかないぞ、見てろよ！',
              en: 'Not that easily! Watch this move!',
              delta: 2,
              mood: 'cheer',
              reply: {
                id: 'b3_r1',
                jp: 'きゃっ、かっこいい！じゃあ私も本気出すね！',
                en: 'Whoa, so cool! Then I will go all out too!',
                vi: 'Kyaa, ngầu quá! Vậy tớ cũng đánh hết sức luôn!',
                expr: 'happy'
              }
            },
            {
              label: 'Cho tớ thêm vài giây suy nghĩ nhé.',
              jp: 'あと少しだけ考える時間をくれ。',
              en: 'Give me just a few more seconds to think.',
              delta: 2,
              mood: 'cheer',
              reply: {
                id: 'b3_r2',
                jp: 'いいよいいよ、ゆっくりで大丈夫だからね！',
                en: 'Sure sure, take all the time you need!',
                vi: 'Được mà được mà, cứ từ từ thôi không sao đâu!',
                expr: 'neutral'
              }
            },
            {
              label: 'Ván này thắng tớ đãi trà sữa.',
              jp: '勝ったらタピオカでもおごってやるよ。',
              en: 'If you win this round, milk tea is on me.',
              delta: 4,
              mood: 'cheer',
              reply: {
                id: 'b3_r3',
                jp: 'ほんとに！？絶対に勝つぞー！おー！',
                en: 'Really?! Then I am definitely going to win! Yay!',
                vi: 'Thật hả?! Vậy nhất định phải thắng mới được! Cố lên!',
                expr: 'laugh'
              }
            }
          ]
        }
      ]
    },
    {
      id: 'nino',
      name: 'Nakano Nino',
      jpName: '中野 二乃',
      difficulty: 'Trung bình',
      difficultyOrder: 2,
      tagline: 'Tự tin, thiên công, chặn nhanh nhưng đôi khi nóng vội.',
      aiStyle: 'medium',
      voiceProfile: { voice: 'ja-JP-NanamiNeural', pitch: '+9Hz', rate: '+18%' },
      voiceProfiles: {
        ja: { voice: 'ja-JP-NanamiNeural', pitch: '+9Hz', rate: '+18%' },
        en: { voice: 'en-US-AriaNeural', pitch: '+3Hz', rate: '+16%' },
        vi: { voice: 'vi-VN-HoaiMyNeural', pitch: '+4Hz', rate: '+18%' }
      },
      colors: {
        accent: '#C97A8F',
        accentSoft: '#F5E6EA',
        accentDark: '#9A5467',
        stone: '#B8667D',
        ribbon: '#6D4B63'
      },
      lines: {
        greet: {
          jp: 'ふん、私と勝負したいなんて、いい度胸してるじゃない。',
          en: 'Hmph, challenging me? You have got some nerve.',
          vi: 'Hứ, dám rủ tôi đấu cờ cơ à, cũng có gan đấy.',
          expr: 'smug'
        },
        touch_1: {
          jp: 'ちょっ、いきなり触らないでよ！勘違いするでしょ！',
          en: 'Hey! Do not just tap me out of nowhere! I might get the wrong idea!',
          vi: 'Này, đừng chạm bất ngờ thế chứ! Hiểu lầm bây giờ!',
          expr: 'blush'
        },
        touch_2: {
          jp: 'なによ、用があるならはっきり言いなさいよね。',
          en: 'What is it? If you need something, just say it plainly.',
          vi: 'Gì thế, có chuyện gì thì nói thẳng ra xem nào.',
          expr: 'pout'
        },
        touch_3: {
          jp: 'まあ…あんたが相手なら、付き合ってあげてもいいけど。',
          en: 'Well... since it is you, I guess I do not mind playing along.',
          vi: 'Thôi thì… nếu đối thủ là cậu, tôi chơi cùng cũng chẳng sao.',
          expr: 'happy'
        },
        start: {
          jp: '手加減はしないから、覚悟しておきなさいよ！',
          en: 'I am not going easy on you, so get ready!',
          vi: 'Tôi không nương tay đâu, chuẩn bị tinh thần đi!',
          expr: 'smug'
        },
        win: {
          jp: 'ほら見なさい、当然の結果よ！もう少し練習してきなさいね。',
          en: 'See? Totally expected! Go practice a bit more!',
          vi: 'Thấy chưa, kết quả hiển nhiên thôi! Về luyện thêm đi nhé.',
          expr: 'laugh'
        },
        lose: {
          jp: 'うそ…私が負けるなんて！次こそ絶対に勝ってやるんだから！',
          en: 'No way... I actually lost?! Next time I am definitely beating you!',
          vi: 'Không đời nào… tôi lại thua à! Ván sau nhất định phải thắng lại!',
          expr: 'pout'
        },
        draw: {
          jp: 'ちっ、引き分け？まあ…今回は認めてあげるわ。',
          en: 'Tch, a tie? Fine... I will acknowledge you this time.',
          vi: 'Chậc, hòa à? Thôi được… lần này tôi tạm công nhận cậu đấy.',
          expr: 'thinking'
        },
        sleepy: {
          jp: 'ふぁ…もう、眠いよぉ〜〜〜。早く打ちなさいよね。',
          en: 'Yawn... seriously, I am so sleepy~~~. Hurry up and move.',
          vi: 'Ngáp… trời ơi, buồn ngủ quá~~~. Đánh nhanh lên đi chứ.',
          expr: 'pout'
        },
        distract_1: {
          jp: 'ほらほら、ぼーっとしてるとすぐ終わるわよ！',
          en: 'Come on, space out like that and it is over!',
          vi: 'Nè nè, ngẩn người ra là thua ngay bây giờ đấy!',
          expr: 'smug'
        },
        distract_2: {
          jp: 'あんた一人じゃ、五人には勝てないってば！',
          en: 'You cannot beat all five of us alone!',
          vi: 'Một mình cậu sao thắng nổi cả năm tụi tôi chứ!',
          expr: 'tease'
        }
      },
      banters: [
        {
          id: 'b1',
          kind: 'Khích tướng',
          jp: 'あら、手が止まってるわよ？もうギブアップかしら？',
          en: 'Oh, your hand stopped moving? Ready to give up already?',
          vi: 'Ồ, tay khựng lại rồi kìa? Hay định bỏ cuộc sớm thế?',
          expr: 'tease',
          choices: [
            {
              label: 'Đang tính đường thắng gọn thôi.',
              jp: 'きれいに決める手順を考えてただけだ。',
              en: 'I am just calculating the cleanest way to win.',
              delta: 2,
              mood: 'focus',
              reply: {
                id: 'b1_r1',
                jp: 'ふうん、言うじゃない。じゃあ見せてもらいましょうか！',
                en: 'Oh, big talk! Let me see you prove it then!',
                vi: 'Ồ, nói hay lắm. Vậy cho tôi xem thử đi nào!',
                expr: 'smug'
              }
            },
            {
              label: 'Thật ra tại Nino dễ thương nên phân tâm.',
              jp: '正直、二乃が可愛くて少し気が散った。',
              en: 'Honestly, you were just too cute and distracted me.',
              delta: 4,
              mood: 'shy',
              reply: {
                id: 'b1_r2',
                jp: 'は、はぁ！？急に何言い出すのよ、ばかっ！',
                en: 'W-What?! Do not suddenly say stuff like that, dummy!',
                vi: 'C-Cái gì cơ?! Tự dưng nói linh tinh gì thế, đồ ngốc!',
                expr: 'blush'
              }
            },
            {
              label: 'Đợi đấy, tôi không thua dễ vậy đâu.',
              jp: '待ってろ、そう簡単には負けないぞ。',
              en: 'Just watch, I am not going down that easily.',
              delta: 1,
              mood: 'focus',
              reply: {
                id: 'b1_r3',
                jp: 'その意気よ。中途半端なのは嫌いだからね。',
                en: 'Now you are talking. I hate half-hearted matches.',
                vi: 'Phải thế chứ. Tôi ghét kiểu đánh nửa vời lắm.',
                expr: 'neutral'
              }
            }
          ]
        },
        {
          id: 'b2',
          kind: 'Trêu nghẹo',
          jp: 'さっきの一手、丸見えだったわよ。もっとひねりなさいよね。',
          en: 'Your last move was totally obvious. Put more twist into it!',
          vi: 'Nước vừa rồi lộ rõ mồn một luôn. Nghĩ sâu hơn chút đi chứ.',
          expr: 'smug',
          choices: [
            {
              label: 'Vậy Nino đỡ thử nước tiếp theo xem!',
              jp: 'なら次の手を受けてみろよ！',
              en: 'Then try blocking my very next move!',
              delta: 2,
              mood: 'focus',
              reply: {
                id: 'b2_r1',
                jp: '受けて立つわ！後悔しないでよ！',
                en: 'Bring it on! Just do not regret it!',
                vi: 'Nhận lời ngay! Đừng có hối hận đấy!',
                expr: 'happy'
              }
            },
            {
              label: 'Chỉ là bẫy nhỏ thôi, ai ngờ cậu cắn thật.',
              jp: 'ちょっとした罠だったんだが、引っかかったな。',
              en: 'It was just a small bait, and you bit right in.',
              delta: 1,
              mood: 'shy',
              reply: {
                id: 'b2_r2',
                jp: 'なっ…！嘘でしょ、今の引っかかったの！？',
                en: 'What?! No way, I actually fell for that?!',
                vi: 'Cái…! Đùa à, nước vừa nãy tôi bị lừa thật sao?!',
                expr: 'surprised'
              }
            },
            {
              label: 'Cậu nói hơi gắt nhưng đúng thật.',
              jp: '言い方は厳しいけど、確かにその通りだ。',
              en: 'Harsh phrasing, but you are actually right.',
              delta: 3,
              mood: 'cheer',
              reply: {
                id: 'b2_r3',
                jp: 'べ、別に意地悪で言ったんじゃないから…気をつけなさいよ。',
                en: 'I-It is not like I said it to be mean... just be careful next time.',
                vi: 'T-Tôi đâu có cố ý nói khó nghe đâu… lần sau để ý hơn chút.',
                expr: 'blush'
              }
            }
          ]
        },
        {
          id: 'b3',
          kind: 'Cổ vũ',
          jp: 'ま、まあ…意外とやるじゃない。少しは見直したわよ。',
          en: 'W-Well... you are surprisingly decent. I respect you a little more.',
          vi: 'Th-Thôi thì… cậu đánh cũng khá ra phết. Tôi hơi nể rồi đấy.',
          expr: 'blush',
          choices: [
            {
              label: 'Nghe Nino khen thích thật đấy.',
              jp: '二乃に褒められると、結構嬉しいな。',
              en: 'Getting praised by you actually feels really nice.',
              delta: 4,
              mood: 'shy',
              reply: {
                id: 'b3_r1',
                jp: 'ほ、褒めてないわよ！ただ事実を言っただけ！',
                en: 'I-I was not praising you! Just stating a fact!',
                vi: 'T-Tôi có khen đâu! Chỉ nói sự thật thôi mà!',
                expr: 'blush'
              }
            },
            {
              label: 'Vậy cố gắng đấu hết mình nhé.',
              jp: 'よし、このまま全力でいこう。',
              en: 'Alright, let us both give it our best.',
              delta: 2,
              mood: 'cheer',
              reply: {
                id: 'b3_r2',
                jp: 'ええ、約束よ。勝ったら紅茶でも淹れてあげなくもないわ。',
                en: 'Deal. If you win, I might even brew you some tea.',
                vi: 'Ừ, hứa đấy. Nếu cậu thắng tôi pha trà cho uống cũng được.',
                expr: 'happy'
              }
            },
            {
              label: 'Chưa thấy hết sức của tôi đâu.',
              jp: 'まだ本気は出してないぞ。',
              en: 'You have not even seen my real strength yet.',
              delta: -1,
              mood: 'focus',
              reply: {
                id: 'b3_r3',
                jp: 'むかつくー！その自信、今からへし折ってあげるわ！',
                en: 'So annoying! I am going to crush that confidence right now!',
                vi: 'Ức thật đấy! Sự tự tin đó tôi sẽ bẻ gãy ngay bây giờ!',
                expr: 'pout'
              }
            }
          ]
        }
      ]
    },
    {
      id: 'miku',
      name: 'Nakano Miku',
      jpName: '中野 三玖',
      difficulty: 'Khó',
      difficultyOrder: 3,
      tagline: 'Điềm tĩnh, phòng thủ chặt và phản công chuẩn xác bằng chiến thuật.',
      aiStyle: 'hard',
      voiceProfile: { voice: 'ja-JP-NanamiNeural', pitch: '-6Hz', rate: '+8%' },
      voiceProfiles: {
        ja: { voice: 'ja-JP-NanamiNeural', pitch: '-6Hz', rate: '+8%' },
        en: { voice: 'en-US-JennyNeural', pitch: '-4Hz', rate: '+8%' },
        vi: { voice: 'vi-VN-HoaiMyNeural', pitch: '-3Hz', rate: '+8%' }
      },
      colors: {
        accent: '#5F7D95',
        accentSoft: '#E5ECF1',
        accentDark: '#41596B',
        stone: '#527088',
        ribbon: '#3E5568'
      },
      lines: {
        greet: {
          jp: '…よろしく。こういう頭を使うゲーム、結構好きだよ。',
          en: '...Nice to play with you. I really like strategy games like this.',
          vi: '…Rất vui được đấu cùng cậu. Tớ khá thích mấy trò dùng chiến thuật thế này.',
          expr: 'neutral'
        },
        touch_1: {
          jp: '…っ。急に触られたら、びっくりする…。',
          en: '...Oh. You startled me tapping so suddenly...',
          vi: '…Ư. Chạm bất ngờ thế làm tớ giật mình đấy…',
          expr: 'surprised'
        },
        touch_2: {
          jp: 'ヘッドホン、気になる？…少しだけなら、貸してあげてもいいよ。',
          en: 'Curious about my headphones? ...I can let you borrow them for a bit.',
          vi: 'Cậu để ý tai nghe à? …Cho mượn một chút cũng được.',
          expr: 'blush'
        },
        touch_3: {
          jp: 'ん…ちゃんと集中してるから、大丈夫。',
          en: 'Mm... I am staying focused, so do not worry.',
          vi: 'Ừm… tớ vẫn đang tập trung lắm, không sao đâu.',
          expr: 'happy'
        },
        start: {
          jp: '静かに考えよう。…私の陣形、崩せるかな？',
          en: 'Let us think calmly. ...Can you break through my formation?',
          vi: 'Cùng bình tĩnh suy nghĩ nhé. …Liệu cậu phá được thế trận của tớ không?',
          expr: 'thinking'
        },
        win: {
          jp: '…勝てた。戦略通り、かな。えへへ。',
          en: '...I won. Just like the strategy predicted. Ehehe.',
          vi: '…Thắng rồi. Đúng như kế hoạch nhỉ. Ehehe.',
          expr: 'happy'
        },
        lose: {
          jp: '…負けちゃった。今の読み、すごく見事だったよ。',
          en: '...I lost. That read of yours was really impressive.',
          vi: '…Tớ thua mất rồi. Nước tính vừa rồi của cậu hay thật đấy.',
          expr: 'sad'
        },
        draw: {
          jp: '引き分け…。いい勝負だったね。また指したいな。',
          en: 'A draw... That was a great match. I want to play again.',
          vi: 'Hòa rồi… Một ván cờ hay lắm. Tớ muốn đấu tiếp nữa.',
          expr: 'neutral'
        },
        sleepy: {
          jp: '…ふわぁ。眠いよぉ〜〜〜。…寝ちゃいそう。',
          en: '...Yawn. I am so sleepy~~~. ...Might fall asleep.',
          vi: '…Ngáp. Buồn ngủ quá~~~. …Sắp ngủ gật mất rồi.',
          expr: 'sad'
        },
        distract_1: {
          jp: '…罠がいくつあるか、当ててみる？',
          en: '...Want to guess how many traps we set?',
          vi: '…Đoán thử xem tụi tớ giăng bao nhiêu bẫy nào?',
          expr: 'thinking'
        },
        distract_2: {
          jp: 'みんなと一緒なら、負ける気がしないよ。',
          en: 'With all my sisters here, I do not feel like we can lose.',
          vi: 'Có đủ các chị em ở đây, tớ thấy chẳng thể thua được.',
          expr: 'happy'
        }
      },
      banters: [
        {
          id: 'b1',
          kind: 'Khích tướng',
          jp: '…そっちを守ると、こっちが空くよ。気づいてる？',
          en: '...If you defend over there, this side opens up. Did you notice?',
          vi: '…Chặn bên kia thì bên này sẽ hở đấy. Cậu nhận ra chưa?',
          expr: 'thinking',
          choices: [
            {
              label: 'Cảm ơn gợi ý nhé, Miku chu đáo quá.',
              jp: 'ヒントありがとう、三玖は優しいな。',
              en: 'Thanks for the hint, Miku. That is really thoughtful.',
              delta: 4,
              mood: 'shy',
              reply: {
                id: 'b1_r1',
                jp: 'あ…ヒントのつもりじゃなかったんだけど…。まあ、いいや。',
                en: 'Oh... I did not mean to give a hint... Well, it is fine.',
                vi: 'A… tớ đâu có định gợi ý đâu… Mà thôi kệ vậy.',
                expr: 'blush'
              }
            },
            {
              label: 'Tớ nhìn thấy rồi, đang cố tình đấy.',
              jp: 'わかってるよ、わざと誘ってるんだ。',
              en: 'I saw it. I am actually leaving it open on purpose.',
              delta: 2,
              mood: 'focus',
              reply: {
                id: 'b1_r2',
                jp: '…そっか。なら、私ももっと警戒しないと。',
                en: '...I see. Then I need to be even more cautious.',
                vi: '…Ra vậy. Thế thì tớ cũng phải cảnh giác hơn nữa.',
                expr: 'thinking'
              }
            },
            {
              label: 'Đừng đánh giá thấp gia sư chứ.',
              jp: '家庭教師を見くびるなよ。',
              en: 'Do not underestimate your tutor.',
              delta: 1,
              mood: 'cheer',
              reply: {
                id: 'b1_r3',
                jp: '…頼もしいね。ちょっとだけ、見直したかも。',
                en: '...How dependable. Maybe I see you in a slightly better light.',
                vi: '…Đáng tin thật đấy. Có khi tớ nhìn cậu khác đi một chút rồi.',
                expr: 'happy'
              }
            }
          ]
        },
        {
          id: 'b2',
          kind: 'Trêu nghẹo',
          jp: '武将の戦法みたいに、じっくり包囲してみようかな…。',
          en: 'Maybe I will surround you slowly, like an old samurai tactic...',
          vi: 'Thử bao vây chậm rãi giống chiến thuật tướng lĩnh xưa xem sao…',
          expr: 'smug',
          choices: [
            {
              label: 'Tớ sẽ dùng kế phá vây!',
              jp: 'なら包囲を突破する策でいくぞ！',
              en: 'Then I will break right out of the siege!',
              delta: 3,
              mood: 'cheer',
              reply: {
                id: 'b2_r1',
                jp: 'ふふ、面白いね。受けて立つよ。',
                en: 'Fufu, interesting. I accept the challenge.',
                vi: 'Fufu, thú vị thật đấy. Tớ xin tiếp chiêu.',
                expr: 'laugh'
              }
            },
            {
              label: 'Miku say mê lịch sử lúc nào cũng đáng yêu.',
              jp: '歴史を語る時の三玖、いつも可愛いな。',
              en: 'You always look cute when you talk about history.',
              delta: 4,
              mood: 'shy',
              reply: {
                id: 'b2_r2',
                jp: '…っ。そういうこと、急に言わないで…。頭が真っ白になる…。',
                en: '...Please do not say things like that so suddenly... My mind went blank...',
                vi: '…Ư. Đừng bất ngờ nói thế chứ… đầu tớ trống rỗng luôn rồi…',
                expr: 'blush'
              }
            },
            {
              label: 'Trò này không cần dài dòng thế đâu.',
              jp: 'このゲームはそこまで複雑じゃないぞ。',
              en: 'This game does not need to be that complicated.',
              delta: -2,
              mood: 'focus',
              reply: {
                id: 'b2_r3',
                jp: '…むぅ。ロマン、わかってくれないんだ。',
                en: '...Hmph. You really do not get the romance of strategy.',
                vi: '…Hừm. Cậu chẳng hiểu nét thú vị của chiến thuật gì cả.',
                expr: 'pout'
              }
            }
          ]
        },
        {
          id: 'b3',
          kind: 'Cổ vũ',
          jp: 'いい一手だったよ。…あなたと勝負するの、落ち着いていて好き。',
          en: 'That was a good move. ...I like how peaceful it feels playing with you.',
          vi: 'Nước đi hay lắm. …Tớ thích cảm giác bình yên khi đấu cùng cậu.',
          expr: 'happy',
          choices: [
            {
              label: 'Tớ cũng thích chơi cờ với Miku nhất.',
              jp: '俺も、三玖と指すのが一番好きだよ。',
              en: 'I like playing with you the most too, Miku.',
              delta: 4,
              mood: 'shy',
              reply: {
                id: 'b3_r1',
                jp: '…そ、そう？じゃあ、次もまた付き合ってね。',
                en: '...R-Really? Then please play with me again next time.',
                vi: '…V-Vậy à? Thế lần sau cũng chơi với tớ tiếp nhé.',
                expr: 'blush'
              }
            },
            {
              label: 'Vậy tiếp tục tập trung nhé!',
              jp: 'じゃあ、このまま集中していこう。',
              en: 'Then let us keep our focus till the end!',
              delta: 2,
              mood: 'focus',
              reply: {
                id: 'b3_r2',
                jp: 'うん。最後まで、いい対局にしよう。',
                en: 'Yeah. Let us make this a great match all the way through.',
                vi: 'Ừm. Cùng làm nên một ván cờ thật đẹp đến cuối nhé.',
                expr: 'neutral'
              }
            },
            {
              label: 'Đừng chủ quan kẻo thua ngược đấy.',
              jp: '油断すると逆転されるぞ。',
              en: 'Do not get careless or I will turn this around.',
              delta: 1,
              mood: 'focus',
              reply: {
                id: 'b3_r3',
                jp: 'ふふ、油断はしてないよ。ちゃんと見てるから。',
                en: 'Fufu, I am not careless. I am watching closely.',
                vi: 'Fufu, tớ không chủ quan đâu. Tớ nhìn kỹ lắm đấy.',
                expr: 'tease'
              }
            }
          ]
        }
      ]
    },
    {
      id: 'itsuki',
      name: 'Nakano Itsuki',
      jpName: '中野 五月',
      difficulty: 'Cực khó',
      difficultyOrder: 4,
      tagline: 'Nghiêm túc, tính toán sâu và hiếm khi mắc sai sót.',
      aiStyle: 'hardest',
      voiceProfile: { voice: 'ja-JP-NanamiNeural', pitch: '-1Hz', rate: '+2%' },
      voiceProfiles: {
        ja: { voice: 'ja-JP-NanamiNeural', pitch: '-1Hz', rate: '+2%' },
        en: { voice: 'en-US-AvaNeural', pitch: '+0Hz', rate: '+2%' },
        vi: { voice: 'vi-VN-HoaiMyNeural', pitch: '+0Hz', rate: '+2%' }
      },
      colors: {
        accent: '#B85A52',
        accentSoft: '#F3E5E3',
        accentDark: '#873C36',
        stone: '#A94F48',
        ribbon: '#C59B43'
      },
      lines: {
        greet: {
          jp: 'よろしくお願いいたします。何事も、全力で取り組む主義ですので。',
          en: 'Let us have a fair match. I believe in giving everything my full effort.',
          vi: 'Rất mong được chỉ giáo. Nguyên tắc của tôi là việc gì cũng phải dốc hết sức.',
          expr: 'neutral'
        },
        touch_1: {
          jp: 'ちょっ、何をするんですか！礼儀というものを…！',
          en: 'Hey! What do you think you are doing? Have some manners!',
          vi: 'N-Này, cậu làm gì thế! Phép lịch sự tối thiểu đâu rồi…!',
          expr: 'surprised'
        },
        touch_2: {
          jp: '対局前の準備は万全です。さあ、始めましょうか。',
          en: 'My preparation is complete. Shall we begin?',
          vi: 'Tôi đã chuẩn bị kỹ càng rồi. Nào, bắt đầu thôi nhé.',
          expr: 'thinking'
        },
        touch_3: {
          jp: 'あっ、肉まんの食べかす…ついていませんよね？',
          en: 'Oh! There are no meat bun crumbs on my cheek... right?',
          vi: 'Á, vụn bánh bao… chắc không dính trên má tôi đâu nhỉ?',
          expr: 'blush'
        },
        start: {
          jp: '一手の油断も許しません。正々堂々、参りましょう！',
          en: 'I will not allow a single careless move. Let us compete fairly!',
          vi: 'Một nước lơ là cũng không tha thứ đâu. Đường đường chính chính so tài nào!',
          expr: 'smug'
        },
        win: {
          jp: '私の勝利ですね。復習をしておいて正解でした。',
          en: 'Victory is mine. Reviewing my notes beforehand really paid off.',
          vi: 'Chiến thắng thuộc về tôi rồi. Quả nhiên ôn bài kỹ trước khi chơi là đúng đắn.',
          expr: 'happy'
        },
        lose: {
          jp: 'くっ…お見事です。ですが、次は必ず攻略してみせます！',
          en: 'Ugh... well played. Still, I will surely crack your strategy next time!',
          vi: 'Khục… cậu đánh tuyệt lắm. Nhưng lần sau nhất định tôi sẽ phá giải!',
          expr: 'pout'
        },
        draw: {
          jp: '引き分けですか…。互角の勝負、とても勉強になりました。',
          en: 'A draw... What an evenly matched game. I learned a lot from this.',
          vi: 'Hòa nhau sao… Một trận cân tài cân sức, tôi học hỏi được nhiều lắm.',
          expr: 'neutral'
        },
        sleepy: {
          jp: 'ふぁ…失礼しました。でも…眠いよぉ〜〜〜。',
          en: 'Yawn... excuse me. Still... I am so sleepy~~~.',
          vi: 'Ngáp… xin lỗi nhé. Nhưng mà… buồn ngủ quá~~~.',
          expr: 'sad'
        },
        distract_1: {
          jp: '五人分の知恵を甘く見ないでください！',
          en: 'Do not underestimate the wisdom of five sisters!',
          vi: 'Đừng coi thường trí tuệ của cả năm chị em nhé!',
          expr: 'smug'
        },
        distract_2: {
          jp: '次の一手、私たちはもう見切っていますよ。',
          en: 'We have already seen right through your next move.',
          vi: 'Nước tiếp theo của cậu, tụi tôi đoán trước hết rồi.',
          expr: 'thinking'
        }
      },
      banters: [
        {
          id: 'b1',
          kind: 'Khích tướng',
          jp: '少し読みが浅いのではありませんか？もう少し広く盤面を見てください。',
          en: 'Is your reading not a bit shallow? Try looking across the whole board.',
          vi: 'Hình như cậu tính hơi nông rồi đấy? Nhìn rộng toàn bàn cờ hơn chút đi.',
          expr: 'thinking',
          choices: [
            {
              label: 'Đúng kiểu học sinh gương mẫu, cảm ơn nhé.',
              jp: 'さすが優等生だな、助言ありがとう。',
              en: 'Spoken like an honor student. Thanks for the advice.',
              delta: 3,
              mood: 'cheer',
              reply: {
                id: 'b1_r1',
                jp: 'そ、そう言われると少し照れますね…。でも、手は緩めませんよ。',
                en: 'Hearing that makes me a little embarrassed... Still, I will not hold back.',
                vi: 'Đ-Được nói vậy hơi ngại đấy… Nhưng tôi không nương tay đâu.',
                expr: 'blush'
              }
            },
            {
              label: 'Nói hay lắm, để tôi chứng minh ngược lại.',
              jp: 'よく言ったな。なら結果で証明してみせる。',
              en: 'Bold words. Let me prove you wrong with the next move.',
              delta: 2,
              mood: 'focus',
              reply: {
                id: 'b1_r2',
                jp: '結構です。その手、きちんと見届けさせていただきます。',
                en: 'Very well. I will observe that move carefully.',
                vi: 'Tốt lắm. Nước đi đó tôi xin quan sát thật kỹ.',
                expr: 'neutral'
              }
            },
            {
              label: 'Itsuki nghiêm khắc quá đấy.',
              jp: '五月、ちょっと厳しすぎないか？',
              en: 'Aren’t you being a bit too strict, Itsuki?',
              delta: -1,
              mood: 'shy',
              reply: {
                id: 'b1_r3',
                jp: 'む…厳しいのは、あなたの実力を認めているからです！',
                en: 'Hmph... I am only strict because I acknowledge your skill!',
                vi: 'Ưm… tôi nghiêm khắc là vì công nhận thực lực của cậu đấy!',
                expr: 'pout'
              }
            }
          ]
        },
        {
          id: 'b2',
          kind: 'Trêu nghẹo',
          jp: 'ここで勝ち筋が見えました。…ちなみに、勝負の後はおやつにしませんか？',
          en: 'I can see the winning line now. ...By the way, shall we grab snacks after?',
          vi: 'Tôi nhìn thấy đường thắng rồi đấy. …À mà xong ván này ăn nhẹ chút nhé?',
          expr: 'smug',
          choices: [
            {
              label: 'Đồng ý! Thắng hay thua cũng ăn bánh bao.',
              jp: 'いいな！勝っても負けても肉まんを食べよう。',
              en: 'Deal! Win or lose, steamed buns are on the menu.',
              delta: 4,
              mood: 'cheer',
              reply: {
                id: 'b2_r1',
                jp: '本当ですか！？いえ、コホン…とても良い提案ですね！',
                en: 'Really?! I mean, ahem... that is a very sensible proposal!',
                vi: 'Thật sao?! À, khụ… đó quả là đề xuất rất hợp lý đấy!',
                expr: 'laugh'
              }
            },
            {
              label: 'Chưa chắc đâu, đừng vội nghĩ tới đồ ăn!',
              jp: 'まだ決まってないぞ、食べることに気を取られるな。',
              en: 'It is not over yet, do not get distracted by snacks!',
              delta: 1,
              mood: 'focus',
              reply: {
                id: 'b2_r2',
                jp: 'なっ…食べ物のことばかり考えているわけではありませんっ！',
                en: 'Wh-I am not only thinking about food!',
                vi: 'G-Gì chứ… tôi đâu có suốt ngày nghĩ tới đồ ăn đâu!',
                expr: 'blush'
              }
            },
            {
              label: 'Thế thì tôi phải thắng nhanh thôi.',
              jp: 'なら俺も急いで勝たないとな。',
              en: 'Then I had better win quickly too.',
              delta: 2,
              mood: 'focus',
              reply: {
                id: 'b2_r3',
                jp: '望むところです。私をそう簡単に崩せると思わないでください。',
                en: 'Gladly. Do not think you can break through me that easily.',
                vi: 'Rất sẵn lòng. Đừng tưởng dễ dàng đánh bại được tôi.',
                expr: 'tease'
              }
            }
          ]
        },
        {
          id: 'b3',
          kind: 'Cổ vũ',
          jp: '素晴らしい粘り強さです。私とここまで渡り合えるとは…。',
          en: 'Remarkable persistence. I did not expect you to hold out this far...',
          vi: 'Sự kiên trì đáng nể lắm. Không ngờ cậu có thể giằng co tới mức này…',
          expr: 'surprised',
          choices: [
            {
              label: 'Cũng nhờ đối thủ là Itsuki nên mới hào hứng.',
              jp: '相手が五月だからこそ、本気になれるんだ。',
              en: 'It is only this exciting because you are my opponent.',
              delta: 4,
              mood: 'shy',
              reply: {
                id: 'b3_r1',
                jp: 'あ…ありがとうございます。そう言ってもらえると、光栄です。',
                en: 'Th-Thank you. Hearing you say that is an honor.',
                vi: 'C-Cảm ơn cậu. Nghe cậu nói vậy tôi thấy rất vinh dự.',
                expr: 'blush'
              }
            },
            {
              label: 'Vẫn còn chưa hết đâu, tiếp tục nào!',
              jp: 'まだまだこれからだ、続けよう！',
              en: 'We are not done yet, let us keep going!',
              delta: 2,
              mood: 'focus',
              reply: {
                id: 'b3_r2',
                jp: 'はい！悔いのない一局にしましょう！',
                en: 'Yes! Let us make this a match with no regrets!',
                vi: 'Vâng! Hãy làm nên một ván cờ không có gì tiếc nuối nhé!',
                expr: 'happy'
              }
            },
            {
              label: 'Cậu cũng đừng kiệt sức đấy.',
              jp: '五月も疲れすぎないようにな。',
              en: 'Make sure you do not tire yourself out either.',
              delta: 1,
              mood: 'cheer',
              reply: {
                id: 'b3_r3',
                jp: 'ご心配なく。頭を使ってもまだまだ余力はありますよ。',
                en: 'Do not worry. Even after thinking hard, I still have plenty of energy.',
                vi: 'Đừng lo. Dù dùng nhiều chất xám nhưng tôi vẫn còn dư sức lắm.',
                expr: 'neutral'
              }
            }
          ]
        }
      ]
    },
    {
      id: 'ichika',
      name: 'Nakano Ichika',
      jpName: '中野 一花',
      difficulty: 'Tinh ranh',
      difficultyOrder: 5,
      tagline: 'Chị cả lắt léo: ưu tiên giăng bẫy nước đôi, đánh lạc hướng và khích tướng tinh nghịch.',
      aiStyle: 'cunning',
      voiceProfile: { voice: 'ja-JP-NanamiNeural', pitch: '-10Hz', rate: '+15%' },
      voiceProfiles: {
        ja: { voice: 'ja-JP-NanamiNeural', pitch: '-10Hz', rate: '+15%' },
        en: { voice: 'en-US-JennyNeural', pitch: '-8Hz', rate: '+14%' },
        vi: { voice: 'vi-VN-HoaiMyNeural', pitch: '-5Hz', rate: '+14%' }
      },
      colors: {
        accent: '#C59B43',
        accentSoft: '#F6EED9',
        accentDark: '#8F6C23',
        stone: '#B28833',
        ribbon: '#7E5E24'
      },
      lines: {
        greet: {
          jp: 'やっほー。お姉さんとちょっと、スリルのある勝負してみない？',
          en: 'Hey there. Want a thrilling little match with your older sister?',
          vi: 'Yahho~. Có muốn thử một ván cờ đầy bất ngờ cùng chị không nào?',
          expr: 'tease'
        },
        touch_1: {
          jp: 'あらら、積極的だねー？お姉さん、困っちゃうな。',
          en: 'Oh my, feeling bold today? You are making me blush.',
          vi: 'Ôi chao, chủ động thế cơ à? Chị bối rối lắm đấy nhé.',
          expr: 'laugh'
        },
        touch_2: {
          jp: 'ふふ、私の目ばっかり見てると、大事なとこ見逃すよ？',
          en: 'Fufu, if you keep staring at my eyes, you will miss the key move.',
          vi: 'Fufu, cứ mải nhìn mắt chị thế thì bỏ lỡ chỗ quan trọng đấy?',
          expr: 'smug'
        },
        touch_3: {
          jp: 'んー？甘えたい気分？…仕方ないなぁ。',
          en: 'Hmm? Feeling clingy? ...I suppose I cannot say no.',
          vi: 'Ừm~? Muốn làm nũng à? …Thật tình, chịu cậu luôn.',
          expr: 'blush'
        },
        start: {
          jp: 'じゃあ始めよっか。私、結構ずる賢いから気をつけてね？',
          en: 'Shall we start? I play pretty sly, so stay sharp.',
          vi: 'Bắt đầu nhé. Chị hơi bị tinh quái đấy, cẩn thận nha?',
          expr: 'tease'
        },
        win: {
          jp: 'あはは、やっぱり引っかかったね！ごめんね、お姉さんの勝ちー。',
          en: 'Ahaha, knew you would fall for it! Sorry, I win this round.',
          vi: 'Ahaha, quả nhiên dính bẫy rồi nè! Xin lỗi nhé, chị thắng rồi~.',
          expr: 'smug'
        },
        lose: {
          jp: 'おっ、私の仕掛け、全部見破られちゃった。完敗だなぁ。',
          en: 'Whoa, you saw right through every trap. Total defeat for me.',
          vi: 'Ồ, mấy cái bẫy của chị bị nhìn thấu hết sạch rồi. Thua tâm phục luôn.',
          expr: 'surprised'
        },
        draw: {
          jp: '引き分けかぁ。次はもっとすごい罠、用意しておくね？',
          en: 'A draw, huh? Next time I will prepare an even trickier trap.',
          vi: 'Hòa à. Lần sau chị sẽ chuẩn bị cái bẫy xịn hơn nữa nha?',
          expr: 'happy'
        },
        sleepy: {
          jp: 'ふぁ〜…お姉さん、眠いよぉ〜〜〜。ちょっと肩借りていい？',
          en: 'Yaaawn... I am so sleepy~~~. Mind if I borrow your shoulder?',
          vi: 'Ngáp~… chị buồn ngủ quá~~~. Cho mượn vai chút được không?',
          expr: 'sad'
        },
        distract_1: {
          jp: 'ふふっ、誰の案で打ったか分かるかな〜？',
          en: 'Fufu, can you guess whose idea that move was?',
          vi: 'Fufu, đố cậu đoán được nước vừa rồi là ý của ai đó~?',
          expr: 'tease'
        },
        distract_2: {
          jp: 'さぁて、五人で一気に決めちゃおっか！',
          en: 'Now then, shall all five of us finish this in one rush?',
          vi: 'Nào, cả năm chị em kết thúc nhanh gọn luôn nhé!',
          expr: 'laugh'
        }
      },
      banters: [
        {
          id: 'b1',
          kind: 'Trêu nghẹo',
          jp: 'ねえ、さっきの私の一手、本当にそこが本命だと思う？',
          en: 'Hey, do you really think my last move was my actual target?',
          vi: 'Này, nước vừa rồi của chị, cậu chắc đó là mũi tấn công thật chứ?',
          expr: 'tease',
          choices: [
            {
              label: 'Chị lại định đánh lạc hướng tôi chứ gì.',
              jp: 'どうせまた俺の目をそらすつもりだろ。',
              en: 'You are just trying to distract me again, right?',
              delta: 3,
              mood: 'focus',
              reply: {
                id: 'b1_r1',
                jp: 'おっ、勘が鋭いなぁ。ますます本気にしたくなっちゃう。',
                en: 'Ooh, sharp instincts! Now I really want to play seriously.',
                vi: 'Ồ, trực giác nhạy bén ghê. Càng khiến chị muốn đánh thật lòng đấy.',
                expr: 'laugh'
              }
            },
            {
              label: 'Tôi cứ bình tĩnh chặn chỗ nguy hiểm nhất.',
              jp: '冷静に一番危ない場所を塞ぐだけだ。',
              en: 'I will calmly block the most dangerous spot first.',
              delta: 2,
              mood: 'focus',
              reply: {
                id: 'b1_r2',
                jp: 'ふふ、真面目だねー。そういうとこ、嫌いじゃないよ。',
                en: 'Fufu, so diligent. I actually like that side of you.',
                vi: 'Fufu, nghiêm túc thật đấy. Chị lại thích nét đó của cậu.',
                expr: 'happy'
              }
            },
            {
              label: 'Bị Ichika nhìn chằm chằm khó nghĩ quá.',
              jp: '一花にじっと見られると考えにくいな。',
              en: 'It is hard to think with you staring right at me, Ichika.',
              delta: 4,
              mood: 'shy',
              reply: {
                id: 'b1_r3',
                jp: 'えへへ、作戦成功かな？…あ、本当は冗談だよ。',
                en: 'Ehehe, mission accomplished? ...Just kidding.',
                vi: 'Ehehe, chiến thuật thành công rồi nhỉ? …À, chị đùa thôi đó.',
                expr: 'blush'
              }
            }
          ]
        },
        {
          id: 'b2',
          kind: 'Khích tướng',
          jp: 'もしここで間違えたら、一気に二方向から攻めちゃうよ？',
          en: 'If you slip up here, I will strike from two directions at once.',
          vi: 'Nếu nước này cậu đi sai, chị đánh úp cả hai hướng cùng lúc đấy nhé?',
          expr: 'smug',
          choices: [
            {
              label: 'Tôi thấy cái bẫy nước đôi đó rồi!',
              jp: 'その両面待ちの罠はもう見えてるぞ！',
              en: 'I already spotted that double-threat trap!',
              delta: 3,
              mood: 'focus',
              reply: {
                id: 'b2_r1',
                jp: 'あらら、バレちゃった？さすがだねー。',
                en: 'Oops, busted already? Nice eye as always.',
                vi: 'Ôi chao, lộ mất rồi à? Đúng là giỏi thật đấy.',
                expr: 'surprised'
              }
            },
            {
              label: 'Để xem ai gài bẫy ai trước.',
              jp: 'どっちが先に罠をかけるか見ものだな。',
              en: 'Let us see who traps whom first.',
              delta: 2,
              mood: 'cheer',
              reply: {
                id: 'b2_r2',
                jp: 'おー、強気だねぇ。ドキドキしてきたかも。',
                en: 'Ooh, confident! Now my heart is racing a little.',
                vi: 'Ồ, tự tin ghê nha. Chị hơi hồi hộp rồi đấy.',
                expr: 'tease'
              }
            },
            {
              label: 'Đừng dọa suông nữa, đánh đi chị cả.',
              jp: '脅すのはいいから、早く打ってくれ。',
              en: 'Enough bluffing, just make your move.',
              delta: -1,
              mood: 'focus',
              reply: {
                id: 'b2_r3',
                jp: 'むー、素っ気ないなぁ。じゃあ本物、見せてあげよっか。',
                en: 'Hmph, so cold. Alright, I will show you the real move.',
                vi: 'Ưm, lạnh lùng thế. Vậy chị cho xem đòn thật luôn nhé.',
                expr: 'pout'
              }
            }
          ]
        },
        {
          id: 'b3',
          kind: 'Cổ vũ',
          jp: 'なかなか手強いね。お姉さん、そろそろ本気出さないと危ないかも。',
          en: 'Pretty tough! I might be in trouble if I do not get serious soon.',
          vi: 'Khá khó nhằn đấy nhé. Chắc chị sắp phải đánh nghiêm túc thật rồi.',
          expr: 'thinking',
          choices: [
            {
              label: 'Rất mong được thấy thực lực thật của Ichika.',
              jp: '一花の本気、楽しみにしてるよ。',
              en: 'I am looking forward to seeing your real strength, Ichika.',
              delta: 4,
              mood: 'cheer',
              reply: {
                id: 'b3_r1',
                jp: 'ふふ、そう言われると嬉しいな。じゃあ、全力でいくよ？',
                en: 'Fufu, hearing that makes me happy. Here comes my full power!',
                vi: 'Fufu, nghe cậu nói vậy vui lắm đấy. Vậy chị đánh hết sức nha?',
                expr: 'happy'
              }
            },
            {
              label: 'Vậy là tôi đang dẫn trước rồi à?',
              jp: 'ってことは、俺が優勢ってことか？',
              en: 'So does that mean I am actually in the lead?',
              delta: 1,
              mood: 'tease',
              reply: {
                id: 'b3_r2',
                jp: 'さあ、どうかなー？最後まで油断しないほうがいいよ。',
                en: 'Who knows? Better not relax until the very last move.',
                vi: 'Ai biết được nào~? Đừng chủ quan cho đến phút cuối nhé.',
                expr: 'tease'
              }
            },
            {
              label: 'Thắng xong chị đừng trốn khao cà phê đấy.',
              jp: '勝ったらコーヒーおごる約束、忘れるなよ。',
              en: 'Do not forget you owe me coffee if I win this.',
              delta: 3,
              mood: 'cheer',
              reply: {
                id: 'b3_r3',
                jp: 'あはは、いいよ。負けた方がおごり、ね？',
                en: 'Ahaha, deal. Loser buys coffee, okay?',
                vi: 'Ahaha, chốt luôn. Ai thua người đó khao, nhé?',
                expr: 'laugh'
              }
            }
          ]
        }
      ]
    }
  ];

  const FIVE_SISTERS_ID = 'five_sisters';
  const FIVE_STRATEGIES = [
    { id: 'balanced', label: 'Công thủ toàn diện', desc: 'Cân bằng tấn công, phòng thủ & giăng bẫy nước đôi.' },
    { id: 'super_defense', label: 'Siêu phòng thủ', desc: 'Ưu tiên khóa chặt mọi đường thắng & phá fork của bạn.' },
    { id: 'strong_attack', label: 'Tấn công mạnh', desc: 'Dồn ép liên hoàn, ưu tiên tạo chuỗi và nước đôi.' }
  ];
  const FIVE_SISTERS_OPPONENT = {
    id: FIVE_SISTERS_ID,
    name: '5 chị em Nakano',
    jpName: '中野家の五つ子',
    difficulty: 'Hội đồng Tinh ranh',
    tagline: 'Cả 5 chị em đều đạt trình độ Tinh ranh, bí mật bàn bạc nước thắng nhanh nhất và thay phiên làm phiền bạn!',
    colors: {
      accent: '#B0747D',
      accentSoft: '#F4E8EA',
      accentDark: '#7F4D55',
      stone: '#9C5C68'
    }
  };

  const api = { EXPRESSIONS, MODES, VOICE_LANGS, PLAYER_VOICE_PROFILES, SISTERS, FIVE_SISTERS_ID, FIVE_STRATEGIES, FIVE_SISTERS_OPPONENT };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.NAKANO_DATA = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
